# إقفال ضريبة القيمة المضافة وسدادها — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: **المحاسبة ← قيود اليومية ← إجراءات محاسبية ← ضريبة القيمة المضافة**

> المبالغ كلها **هللة** (100 هللة = 1 ر.س).

---

## 1) الجديد باختصار

مع كل فترة إقرار ضريبي (شهر أو ربع سنة):

1. **أقفل الضريبة** بتاريخ آخر يوم في الفترة. ضريبة المخرجات (2130) وضريبة المدخلات (1150202) بيتقفلوا في رصيد واحد لكل فرع، في حساب جديد اسمه **ضريبة القيمة المضافة المستحقة (2135)**.
2. **سجّل السداد** من الصندوق أو البنك. السداد بيظهر في الخزينة وفي القيود.

- الفرع اللي مدخلاته أكبر من مخرجاته رصيده بيطلع **بالسالب** (رصيد دائن للضريبة)، وده بيتخصم من إجمالي اللي هيتدفع.
- أي قيد اتسجل متأخر بتاريخ في فترة مقفولة **مش بيضيع**، بيدخل في الإقفال اللي بعده.

---

## 2) الـ Endpoints

| العملية | Endpoint | الصلاحية |
|---|---|---|
| السجل | `GET /journal/vat-returns` | `purchases.pay` + `reports.profit` |
| معاينة | `GET /journal/vat-returns/preview?period_to=2026-12-31` | `purchases.pay` + `reports.profit` |
| إقفال | `POST /journal/vat-returns` | `settings.manage` + **كل الفروع** |
| سداد | `POST /journal/vat-returns/{id}/pay` | `settings.manage` + **كل الفروع** |
| إلغاء | `POST /journal/vat-returns/{id}/cancel` | `settings.manage` + **كل الفروع** |

---

## 3) شكل الإقفال (`vat_return`)

```json
{
  "id": 5,
  "period_from": "2026-10-01",
  "period_to": "2026-12-31",
  "status": "paid",
  "output_vat": 7500,
  "input_vat": 4500,
  "net_vat": 3000,
  "closed_at": "2027-01-10T08:00:00+00:00",
  "closed_by": { "id": 1, "name": "المالك" },
  "paid_at": "2027-01-15",
  "payment_account": "bank",
  "payment_reference": "SADAD-1001",
  "paid_by": { "id": 1, "name": "المالك" },
  "cancelled_at": null,
  "cancelled_by": null,
  "cancel_reason": null,
  "branches": [
    { "branch_id": 1, "code": "B1", "name": "الفرع الرئيسي", "output_vat": 7500, "input_vat": 1500, "net_vat": 6000 },
    { "branch_id": 2, "code": "B2", "name": "فرع جدة", "output_vat": 0, "input_vat": 3000, "net_vat": -3000 }
  ]
}
```

| `status` | المعنى | الأزرار |
|---|---|---|
| `closed` | اتقفل ولسه متدفعش | "تسجيل السداد" (لو `net_vat > 0`)، و"إلغاء" (لو هو الأحدث) |
| `paid` | اتقفل واتدفع | "إلغاء" (لو هو الأحدث) |
| `cancelled` | اتلغى | ولا حاجة. بيفضل في السجل للمراجعة |

- `net_vat` موجب = مستحق للهيئة.
- `net_vat` سالب أو صفر = رصيد دائن، ومفيش سداد. اعرض "لا يوجد مبلغ مستحق" بدل زرار السداد.

---

## 4) `GET /journal/vat-returns`

```json
{
  "data": {
    "closed_through": "2026-12-31",
    "next_period_from": "2027-01-01",
    "returns": [ { "...": "vat_return" } ]
  }
}
```

- `closed_through`: آخر تاريخ اتقفلت فيه الضريبة. `null` = مفيش إقفال.
- `next_period_from`: الفترة الجاية بتبدأ منين. اعرضه في فورم الإقفال: "من {next_period_from} إلى [date picker]".
- الأحدث فوق. "الأحدث" يعني أول صف حالته **مش** `cancelled`.

---

## 5) المعاينة والإقفال

### `GET /journal/vat-returns/preview?period_to=2026-12-31`

```json
{
  "data": {
    "period_from": "2026-10-01",
    "period_to": "2026-12-31",
    "branches": [ { "branch_id": 1, "code": "B1", "name": "الفرع الرئيسي", "output_vat": 7500, "input_vat": 1500, "net_vat": 6000 } ],
    "output_vat": 7500,
    "input_vat": 4500,
    "net_vat": 3000
  }
}
```

### الـ modal

- العنوان: "إقفال الضريبة من {period_from} إلى {period_to}".
- جدول الفروع: الفرع، المخرجات، المدخلات، الصافي. وتحته الإجمالي.
- جملة تحت الجدول:
  - لو الصافي موجب: "صافي المستحق للهيئة: **30.00 ر.س**".
  - لو سالب أو صفر: "رصيد دائن للضريبة: …".
- زرار **"إقفال"** ← `POST /journal/vat-returns`:

```json
{ "period_to": "2026-12-31" }
```

Response `201`: `{ "vat_return": { ... } }`

### أخطاء الإقفال

| الكود | الرسالة |
|---|---|
| 422 `errors.period_to` | `The VAT period has not ended yet.` (تاريخ في المستقبل) |
| 422 `errors.period_to` | `VAT is already closed through 2026-12-31.` |
| 422 `errors.period_to` | `There is no VAT balance to close.` |
| 422 `errors.period_to` | `Accounting period is locked until ...` أو `Fiscal year 2026 is closed.` |
| 403 | `VAT closing requires access to all branches.` |

> **الترتيب الصح:** أقفل الضريبة **قبل** ما تقفل الفترة المحاسبية (`/treasury/period-lock`). لو الفترة اتقفلت الأول، الإقفال بيترفض.

---

## 6) السداد — `POST /journal/vat-returns/{id}/pay`

```json
{
  "account": "bank",
  "paid_at": "2027-01-15",
  "reference": "SADAD-1001"
}
```

| الحقل | مطلوب | ملاحظات |
|---|---|---|
| `account` | ✓ | `cash` أو `bank` |
| `paid_at` | ✓ | لازم يكون **في نفس يوم** `period_to` أو بعده |
| `reference` | | رقم سداد أو مرجع، 120 حرف بالكتير |

- المبلغ مش بيتبعت: بيتدفع `net_vat` كله.
- السداد بيظهر في **الخزينة** (`GET /treasury`) كمصروف من البنك أو الصندوق بتاريخ `paid_at`.
- لو فلترت الخزينة بفرع رصيده سالب، هتلاقي حصته **داخلة** للفرع. ده عادي، لأن رصيده الدائن اتخصم من اللي اتدفع.
- بعد النجاح اعمل refetch للسجل والخزينة.

| الكود | الرسالة |
|---|---|
| 422 `errors.vat_return` | `Only a closed, unpaid VAT return can be paid.` |
| 422 `errors.vat_return` | `There is no VAT payable on this return.` |
| 422 `errors.paid_at` | `The payment date must be on or after the end of the VAT period.` أو تاريخ في فترة مقفولة |

---

## 7) الإلغاء — `POST /journal/vat-returns/{id}/cancel`

```json
{ "reason": "خطأ في الفترة" }
```

- لآخر إقفال بس.
- بيلغي قيود الإقفال **والسداد** مع بعض، والسداد بيختفي من الخزينة.
- بعد كده تقدر تقفل الفترة تاني.
- اعرض تأكيد: "هيتم إلغاء الإقفال {وسداده}. متأكد؟"

| الكود | الرسالة |
|---|---|
| 422 `errors.vat_return` | `Only the latest VAT return can be cancelled.` |
| 422 `errors.vat_return` | `This VAT return is already cancelled.` |
| 422 `errors.vat_return` | الفترة أو السنة اتقفلت بعد الإقفال (رسالة القفل) |

---

## 8) التأثير على باقي الشاشات

- **دليل الحسابات:** حساب جديد اتضاف لوحده تحت الخصوم: **2135 — ضريبة القيمة المضافة المستحقة** (`role = vat_payable`، `is_system = true`). بيتضاف أوتوماتيك للمشتركين القدام والجداد، من غير ما الفرونت يعمل حاجة.
- **القيود اليومية:** ضيف الـ labels دي لجدول `source_type`:

  | `source_type` | الاسم | `source_id` |
  |---|---|---|
  | `vat_closing` | إقفال ضريبة القيمة المضافة | رقم الإقفال |
  | `vat_payment` | سداد ضريبة القيمة المضافة | رقم الإقفال |

  الاتنين لينك لشاشة الضريبة، وزرار "إلغاء القيد" **يختفي** عليهم.
- **المركز المالي:** بعد الإقفال، المخرجات والمدخلات بيبقوا صفر، والمستحق بيظهر في 2135 تحت الخصوم لحد ما يتدفع.
- **تقرير الضريبة** (`/reports/vat`) متغيرش. ده بيحسب من الفواتير مش من القيود، فاستخدمه للإقرار والإقفال للحسابات.
