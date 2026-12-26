# مرتجع المشتريات للمورد — دليل الفرونت (React)

تاريخ: 2026-12-22  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`

> المبالغ كلها **هللة** (100 هللة = 1 ر.س). التواريخ `Y-m-d` بتوقيت الرياض.

---

## 1) الفكرة

ملف حازم: «مرتجع المشتريات: إرجاع البضاعة للمورد»، و«المرتجع يحافظ على متوسط تكلفة الصنف».

- المرتجع بيتعمل **على فاتورة شراء مرحّلة**، من نفس فرع الفاتورة.
- لكل سطر تقدر ترجّع لحد `returnable_qty` (الكمية المشتراة ناقص اللي رجع قبل كده).
- **المخزون:**
  - الكمية بتقل في فرع الفاتورة (حركة نوعها `supplier_return`).
  - القطع بتخرج **بمتوسط التكلفة الحالي**، فمتوسط تكلفة الصنف **مش بيتغير**.
- **حساب المورد:**
  - مبلغ المرتجع (صافي + ضريبة بنفس نسبة السطر) بيتخصم من الفاتورة: `returned` يزيد و`remaining` يقل.
- **لو الفاتورة كانت مدفوعة:**
  - المورد بيبقى مديون لينا بالفرق، وده بيظهر في `supplier_credit`.
  - تقدر تسجّل **استرداد** (كاش أو تحويل أو شيك) مع المرتجع نفسه.
- **الضريبة:** ضريبة المرتجع بتتخصم من ضريبة المدخلات في تقرير الضريبة (`purchase_returns_vat`).
- **مفيش إلغاء للمرتجع.** لو اتعمل غلط، اعمل فاتورة شراء جديدة بالكمية.

### القيد التلقائي (`source_type = purchase_return`)

| الحساب | مدين | دائن |
|---|---|---|
| 2110 الموردون | إجمالي المرتجع | |
| 1150202 ضريبة المدخلات | | ضريبة المرتجع |
| 1160 المخزون | | الكمية × متوسط التكلفة |
| 5010 تكلفة المبيعات | | الفرق بين سعر الشراء والمتوسط (لو المتوسط أعلى بيبقى مدين) |
| الصندوق أو البنك (لو فيه استرداد) | مبلغ الاسترداد | |
| 2110 الموردون (لو فيه استرداد) | | مبلغ الاسترداد |

> مثال: 10 قطع في المخزن بـ 200، واشترينا 5 بـ 260 فالمتوسط بقى 220. رجّعنا 2:
> - المورد بيتخصم منه 520 + 78 ضريبة.
> - المخزون بيقل 440 (2 × 220).
> - الفرق 80 بيقلل تكلفة المبيعات.
> - المتوسط بيفضل 220.

---

## 2) الصلاحيات

| العملية | الصلاحية |
|---|---|
| تسجيل مرتجع | `purchases.manage` |
| عرض المرتجعات | `purchases.view` |

- المبالغ (`subtotal`, `vat`, `total`, `stock_cost`, `refund_amount`, `net`, `avg_cost`) بترجع `null` للي معندوش `inventory.view_cost`، زي فاتورة الشراء.
- الموظف المقيد بفرع بيشوف ويرجّع من فواتير فرعه بس. غير كده بيرجع 404.

---

## 3) الـ Endpoints

| العملية | Endpoint |
|---|---|
| تسجيل مرتجع | `POST /purchases/{purchase}/returns` |
| قائمة المرتجعات | `GET /purchase-returns?supplier_id=&branch_id=&purchase_invoice_id=&from=&to=&per_page=` |
| تفاصيل مرتجع | `GET /purchase-returns/{id}` |

### أ) تعديلات على `GET /purchases/{id}`

الحقول الجديدة:

```json
{
  "returned": 59800,
  "remaining": 0,
  "supplier_credit": 0,
  "lines": [
    { "id": 31, "product_id": 12, "product_name": "Ray-Ban", "sku": "FR-PR-1", "qty": 5, "returned_qty": 2, "returnable_qty": 3, "unit_cost": 26000, "...": "..." }
  ],
  "returns": [
    { "id": 4, "number": "PR-0001", "return_date": "2026-06-15", "pieces_count": 2, "total": 59800, "refund_amount": 59800 }
  ]
}
```

- `supplier_credit`: المبلغ اللي المورد لسه مديون بيه لينا (دفعنا أكتر من صافي الفاتورة بعد المرتجع). اعرضه كـ badge «رصيد لنا عند المورد».
- زرار «مرتجع للمورد» يظهر لو الفاتورة `posted` وفيه سطر `returnable_qty > 0`.

### ب) `POST /purchases/{purchase}/returns`

```json
{
  "return_date": "2026-06-15",
  "reason": "كسر في الشحنة",
  "lines": [
    { "purchase_line_id": 31, "qty": 2 }
  ],
  "refund": { "amount": 59800, "method": "cash", "reference": "RF-1" }
}
```

| الحقل | القاعدة |
|---|---|
| `return_date` | اختياري، الافتراضي النهارده. لازم يكون بعد تاريخ الفاتورة أو في نفس يومها، وخارج الفترة المقفولة والسنة المقفولة |
| `lines` | من 1 لـ 200 سطر، و`purchase_line_id` مايتكررش |
| `lines.*.qty` | من 1 لحد `returnable_qty`، ومايعديش المخزون الحالي في الفرع |
| `refund` | اختياري. `amount` مايعديش اللي المورد هيبقى مديون بيه بعد المرتجع. `method`: `cash` / `transfer` / `cheque` |

**الرد 201:**

```json
{
  "data": {
    "return": {
      "id": 4, "number": "PR-0001", "return_date": "2026-06-15",
      "purchase": { "id": 9, "number": "PO-0003", "supplier_invoice_no": "LX-900" },
      "supplier": { "id": 2, "name": "Luxottica", "vat_number": null },
      "branch": { "id": 1, "code": "B1", "name": "فرع جدة" },
      "pieces_count": 2,
      "subtotal": 52000, "vat": 7800, "total": 59800, "stock_cost": 44000,
      "refund_amount": 59800, "refund_method": "cash", "refund_reference": "RF-1",
      "reason": "كسر في الشحنة",
      "lines": [
        { "id": 7, "purchase_line_id": 31, "product_id": 12, "product_name": "Ray-Ban", "sku": "FR-PR-1", "qty": 2, "net": 52000, "vat": 7800, "avg_cost": 22000 }
      ],
      "created_by": { "id": 1, "name": "المالك" },
      "created_at": "2026-06-15T06:00:00+00:00"
    },
    "purchase": { "...": "نفس رد GET /purchases/{id} بعد المرتجع" }
  }
}
```

بعد النجاح حدّث شاشة الفاتورة من `data.purchase` على طول.

**الأخطاء (422):**

| الحقل | الرسالة |
|---|---|
| `purchase` | `Only posted purchase invoices can be returned.` |
| `lines.N.purchase_line_id` | `This line is not on the purchase invoice.` |
| `lines.N.qty` | `This line was already returned in full.` |
| `lines.N.qty` | `Return qty must be between 1 and 3.` |
| `lines.N.qty` | `Only 1 pieces of FR-PR-1 are in stock at this branch.` |
| `lines.N.purchase_line_id` | `Set the cost of the old stock of FR-PR-1 first.` (راجع `OLD_ITEM_COST_FOR_REACT.md`) |
| `refund.amount` | `The supplier can refund at most 29900 halalas on this return.` |
| `return_date` | `The return date cannot be before the purchase invoice date.` |
| `return_date` | `Accounting period is locked until 2026-06-15.` |

### ج) `GET /purchase-returns`

- بيرجع `data.returns` (نفس شكل `return` فوق) و`meta` للـ pagination.
- الترتيب: الأحدث أولًا.

---

## 4) الشاشة المقترحة

1. **من صفحة فاتورة الشراء:** زرار «مرتجع للمورد» يفتح modal فيه جدول السطور.
   - الأعمدة: الصنف، والمشترى، واللي رجع، والمتاح، وinput للكمية.
   - تحت الجدول: سبب المرتجع، والتاريخ.
   - checkbox «المورد رجّع فلوس» يظهر بس لو `paid > 0`. لما يتعلّم يظهر المبلغ وطريقة الاسترداد والمرجع.
2. **ملخص قبل الحفظ (تقديري):** الصافي = `line_total × qty ÷ line.qty`، والضريبة بنفس النسبة. الرقم النهائي هو اللي بيرجع من السيرفر.
3. **صفحة «مرتجعات المشتريات»:** جدول بالفلاتر (المورد، الفرع، التاريخ). الضغط على صف يفتح التفاصيل للطباعة.

---

## 5) تأثيره على باقي الشاشات

- **المخزون:** حركة جديدة نوعها `supplier_return` (كمية بالسالب). اعرضها «مرتجع لمورد» في كارت الصنف.
- **قائمة المشتريات:** `remaining` و`due_to_suppliers` بيقلّوا بقيمة المرتجع.
- **الخزينة:** الاسترداد بيظهر داخل للصندوق (`cash`) أو للبنك (`transfer`). الاسترداد بشيك مش بيظهر في الخزينة، زي سداد المورد بشيك.
- **تقرير الضريبة:** `totals.input.purchase_returns_taxable` و`purchase_returns_vat` بقوا بأرقام حقيقية، و`totals.input.total` = ضريبة المشتريات − ضريبة المرتجعات + ضريبة المصروفات.
- **القيود:** نوع قيد جديد `purchase_return`.
