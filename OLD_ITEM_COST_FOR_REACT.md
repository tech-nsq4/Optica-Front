# تكلفة الأصناف القديمة — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`

> المبالغ كلها **هللة** (100 هللة = 1 ر.س).

---

## 1) الفكرة

ملف حازم:
- «تحديد تكلفة صنف لم تكن له تكلفة، يُسجل مقابل رأس المال».
- «الشراء والتحويل والتوريد السريع تطلب تحديد التكلفة أولًا».

- الصنف اللي اتضاف بمخزون **من غير تكلفة** (مخزون افتتاحي من غير `cost`، أو استيراد بتكلفة صفر) بيبقى رصيده بمتوسط تكلفة = صفر.
  - مبيعاته بتطلع من غير تكلفة.
  - ولو اتشترى عليه، المتوسط الجديد بيتحسب مع الصفر ده فبيبوظ.
- الحل: شاشة «أصناف بدون تكلفة». المستخدم يحدد تكلفة القطعة، والسيستم:
  1. يقيّم مخزون الصنف ده **في كل الفروع** بالتكلفة دي.
  2. يحط التكلفة في كارت الصنف لو كانت فاضية.
  3. يعمل قيد لكل فرع: **مدين 1160 المخزون / دائن 3100 رأس المال** (لو القيود التلقائية بدأت).

### المنع الجديد

طول ما الصنف عنده مخزون من غير تكلفة في الفرع، العمليات دي بترجع **422**:

| العملية | الحقل |
|---|---|
| ترحيل فاتورة شراء (`POST /purchases/{id}/post`) | `lines` |
| استلام بضاعة (`POST /stock/receipts`) | `items` |
| تحويل بين فرعين، سواء في الفرع المرسل أو المستلم (`POST /transfers`) | `items.N.product_id` |
| التوريد السريع (`POST /products/{id}/stock`) | `unit_cost` |
| تأكيد استيراد Excel بتكلفة لصنف موجود | `import` |

الرسالة: `Set the cost of the old stock of FR-RB5154 first.` (فيها الـ SKU).

> **اقتراح UX:** لما الرسالة دي تظهر، اعرض زرار «حدد التكلفة» يفتح الـ modal بتاع القسم 3 على الصنف ده.

---

## 2) الصلاحيات

- `inventory.manage` + `inventory.view_cost`، والاتنين لازم.
- وكمان **كل الفروع** (المالك أو موظف "كل الفروع")، وإلا **403**، لأن التكلفة بتتطبق على مخزون كل الفروع مرة واحدة.

---

## 3) الـ Endpoints

| العملية | Endpoint |
|---|---|
| أصناف بدون تكلفة | `GET /products/unknown-cost` |
| سجل التحديدات | `GET /products/cost-assignments?product_id=` |
| تحديد التكلفة | `POST /products/{product}/cost-assignments` |
| إلغاء التحديد | `POST /products/cost-assignments/{id}/cancel` |

### أ) `GET /products/unknown-cost`

```json
{
  "data": {
    "products": [
      {
        "product_id": 12, "sku": "OLD-1", "name": "نظارة قديمة", "catalog_cost": null, "qty": 8,
        "branches": [
          { "branch_id": 1, "branch_name": "فرع جدة", "qty": 5 },
          { "branch_id": 2, "branch_name": "فرع الرياض", "qty": 3 }
        ]
      }
    ],
    "total_qty": 8
  }
}
```

- `catalog_cost`: التكلفة اللي في كارت الصنف لو موجودة، اعرضها كقيمة مقترحة في الـ input.
- القائمة فاضية = مفيش حاجة ناقصة. ممكن تعرض badge بعدد الأصناف في قائمة المخزون.

### ب) `POST /products/{product}/cost-assignments`

```json
{ "unit_cost": 5000, "notes": "من فاتورة 2024" }
```

- `unit_cost` إجباري، من 1 لحد 100,000,000.
- الرد **201**:

```json
{
  "data": {
    "assignment": {
      "id": 3,
      "product": { "id": 12, "sku": "OLD-1", "name": "نظارة قديمة" },
      "unit_cost": 5000, "previous_cost": null, "qty": 8, "value": 40000,
      "branches": [
        { "branch_id": 1, "qty": 5, "value": 25000 },
        { "branch_id": 2, "qty": 3, "value": 15000 }
      ],
      "notes": "من فاتورة 2024",
      "created_by": { "id": 1, "name": "المالك" }, "created_at": "2026-12-21T20:00:00+00:00",
      "cancelled_at": null, "cancelled_by": null, "cancel_reason": null
    }
  }
}
```

| الخطأ | الحقل |
|---|---|
| `This product has no stock without a cost.` | `product` |
| `This product does not track stock.` | `product` |
| `Accounting period is locked until ...` | `unit_cost` |

> في الـ modal اعرض: «هيتقيّم 8 قطع × 50.00 = 400.00 ر.س مقابل رأس المال».

### ج) `POST /products/cost-assignments/{id}/cancel`

```json
{ "reason": "السعر غلط" }
```

- بيرجّع المخزون لـ «بدون تكلفة»، وبيرجّع تكلفة الكارت القديمة، وبيعمل قيد عكسي.
- **مسموح بس لو مخزون الصنف متحركش بعد التحديد** (لا بيع ولا شراء ولا تحويل)، وإلا:
  `The stock of this product moved after the cost was set, so it cannot be cancelled.`
- إلغاء مرتين: `This cost assignment is already cancelled.`

---

## 4) تأثيره على باقي الشاشات

- **تقرير الأرباح:** عدّاد «مخزون غير معروف التكلفة» بينزل، وقيمة المخزون بتزيد.
- **القيود:** نوع القيد الجديد `source_type = cost_assignment`. ضيفه لجدول أنواع القيود: «تكلفة أصناف قديمة».
- **الكارت:** لو `cost` كان فاضي بيتملي بالتكلفة الجديدة.
