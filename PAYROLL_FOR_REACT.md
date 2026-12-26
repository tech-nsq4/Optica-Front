# الرواتب والعمولات والسلف — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: **المحاسبة ← قيود اليومية ← إجراءات محاسبية ← الرواتب والعمولات**

> المبالغ كلها **هللة** (100 هللة = 1 ر.س). الشهر بصيغة `YYYY-MM`.

---

## 1) الجديد باختصار

| الحاجة | بتتعمل فين | القيد التلقائي |
|---|---|---|
| **الراتب الشهري** | حقل `salary` في بيانات الموظف (`/team`) | — |
| **السلفة** | `POST /payroll/advances`، بتتصرف من الصندوق أو البنك | مدين 1140 سلف الموظفين / دائن الصندوق أو البنك |
| **كشف الشهر لكل فرع** | `POST /payroll` | مدين 5110 الرواتب + مدين 5112 عمولات المبيعات / دائن 1140 (خصم السلف) + دائن 2120 رواتب مستحقة (الصافي) |
| **الصرف** | `POST /payroll/{id}/pay` | مدين 2120 / دائن الصندوق أو البنك |

### الكشف بيتحسب إزاي

- **الراتب:** لكل موظف **نشط** فرعه الافتراضي (`default_branch_id`) هو الفرع ده، وراتبه أكبر من صفر.
- **العمولة:** من فواتير **الفرع ده** في الشهر، بالنسبة اللي اتثبتت على كل فاتورة وقت البيع.
  - المرتجع بيتخصم بنفس النسبة، والإشعار المدين بيتضاف.
  - البائع اللي باع في فرع تاني بيظهر في كشف الفرع ده بعمولته بس، من غير راتب.
- **خصم السلفة:** الافتراضي هو **رصيد سلف الموظف في الفرع ده كله**، بحد أقصى اللي استحقه (الراتب + العمولة). تقدر تقلله.
- **الصافي:** الراتب + العمولة − الخصم.

### القواعد

- **الشهر مبيتكررش** للفرع، إلا لو الكشف اتلغى.
- الشهر اللي خلص يتسجل في أي وقت.
- **الشهر الحالي** يتسجل **من يوم 25**، للمحلات اللي بتقبض يوم 27 مثلًا. قبل كده هيرجع `Payroll for the current month can be recorded from day 25.`
  - العمولة بتتحسب **لحد لحظة التسجيل**. الكشف بيرجع `commission_through` بوقت القطع (و `null` لو الشهر اتسجل بعد ما خلص).
  - مبيعات باقي الشهر (من 28 لـ 31 مثلًا) **بتتنقل لوحدها لكشف الشهر الجاي**، ومبتضيعش.
- أي شهر بعد الشهر الحالي: `The payroll month has not ended yet.`
- القيد بيتسجل بتاريخ **آخر يوم في الشهر**، حتى لو الكشف اتسجل بدري.

> متسجلش الرواتب كمان كـ "مصروف" من شاشة المصروفات، وإلا هتتحسب مرتين.

---

## 2) الـ Endpoints

| العملية | Endpoint | الصلاحية |
|---|---|---|
| سجل الكشوف | `GET /payroll?branch_id=&year=` | `purchases.pay` + `reports.profit` |
| معاينة كشف | `GET /payroll/preview?branch_id=1&month=2026-11` | `purchases.pay` + `reports.profit` |
| تسجيل الكشف (استحقاق) | `POST /payroll` | `purchases.pay` + `reports.profit` |
| الصرف | `POST /payroll/{id}/pay` | `purchases.pay` + `reports.profit` |
| الإلغاء | `POST /payroll/{id}/cancel` | `purchases.pay` + `reports.profit` |
| السلف وأرصدتها | `GET /payroll/advances?branch_id=&user_id=` | `purchases.pay` + `reports.profit` |
| تسجيل سلفة | `POST /payroll/advances` | `purchases.pay` + `reports.profit` |
| إلغاء سلفة | `POST /payroll/advances/{id}/void` | `purchases.pay` + `reports.profit` |

> **الصلاحيات (زي ملف حازم):** تبويب «إجراءات محاسبية» بيظهر لصاحب `purchases.pay`، وعرض بياناته محتاج `reports.profit`، فكل endpoint هنا محتاج **الاتنين**. اللي ناقصه واحدة منهم بياخد 403.

- الموظف المقيد بفرع بيشوف ويشتغل على فرع النهارده بس.
- لو بعت `branch_id` لفرع تاني بياخد **403**، ولو فتح كشف أو سلفة تبع فرع تاني بياخد **404**.

---

## 3) معاينة الكشف — `GET /payroll/preview`

```json
{
  "data": {
    "branch_id": 1,
    "month": "2026-11",
    "period_from": "2026-11-01",
    "period_to": "2026-11-30",
    "lines": [
      {
        "user_id": 7,
        "name": "علي البائع",
        "employee_no": "E-07",
        "commission_rate": 2,
        "salary": 500000,
        "commission": 1000,
        "advance_balance": 100000,
        "advance_deduction": 100000,
        "net": 401000
      }
    ],
    "totals": { "salary": 500000, "commission": 1000, "advance_deduction": 100000, "net": 401000 }
  }
}
```

### الشاشة

- فلتر فوق: الفرع + الشهر (month picker). الافتراضي الشهر اللي فات.
- جدول الكشف:

  | الموظف | الراتب ✏️ | العمولة | رصيد السلفة | خصم السلفة ✏️ | الصافي |
  |---|---|---|---|---|---|

- الحاجات اللي تتعدل في الجدول: **الراتب** (لو فيه غياب مثلًا) و**خصم السلفة** (من 0 لحد `advance_balance`).
- العمولة **متتعدلش**. لو فيها مشكلة اتعامل معاها من الفواتير والمرتجعات.
- احسب الصافي في الفرونت على طول: `salary + commission − advance_deduction`.
- العمولة ممكن تطلع **بالسالب** لو المرتجعات أكبر من المبيعات في الشهر. اعرضها بالأحمر.
- زرار **"تسجيل الاستحقاق"** بيبعت الكشف.

---

## 4) تسجيل الكشف — `POST /payroll`

```json
{
  "branch_id": 1,
  "month": "2026-11",
  "lines": [
    { "user_id": 7, "advance_deduction": 60000 },
    { "user_id": 9, "salary": 350000 }
  ]
}
```

- `lines` **اختياري**. ابعت فيه بس الموظفين اللي عدّلت لهم حاجة، والباقي بياخد قيم المعاينة.
- لو موظف راتبه وعمولته وخصمه كلهم صفر، مبيدخلش الكشف. تقدر تشيل موظف من الكشف بإنك تبعته بـ `salary: 0` لو معندوش عمولة.

Response `201`:

```json
{
  "data": {
    "payroll": {
      "id": 3,
      "branch_id": 1,
      "branch": { "id": 1, "code": "B1", "name": "الفرع الرئيسي" },
      "month": "2026-11",
      "period_from": "2026-11-01",
      "period_to": "2026-11-30",
      "commission_through": null,
      "status": "accrued",
      "total_salary": 500000,
      "total_commission": 1000,
      "total_deduction": 60000,
      "total_net": 441000,
      "created_by": { "id": 1, "name": "المالك" },
      "created_at": "2026-12-01T08:00:00+00:00",
      "paid_at": null,
      "payment_account": null,
      "payment_reference": null,
      "paid_by": null,
      "cancelled_at": null,
      "cancelled_by": null,
      "cancel_reason": null,
      "lines": [
        { "user_id": 7, "name": "علي البائع", "employee_no": "E-07", "salary": 500000, "commission": 1000, "advance_deduction": 60000, "net": 441000 }
      ]
    }
  }
}
```

| `status` | المعنى | الأزرار |
|---|---|---|
| `accrued` | اتسجل الاستحقاق ولسه متصرفش | "صرف" (لو `total_net > 0`)، "إلغاء"، "طباعة" |
| `paid` | اتصرف | "إلغاء"، "طباعة" |
| `cancelled` | اتلغى | ولا حاجة، بيفضل في السجل |

### أخطاء التسجيل والمعاينة

| الكود | الرسالة |
|---|---|
| 422 `errors.month` | `The payroll month has not ended yet.` |
| 422 `errors.month` | `Payroll for 2026-11 is already recorded for this branch.` |
| 422 `errors.month` | `There are no salaries or commissions to record for this month.` |
| 422 `errors.month` | `Accounting period is locked until ...` أو `Fiscal year 2026 is closed.` |
| 422 `errors["lines.0.user_id"]` | `The employee is not part of this payroll.` |
| 422 `errors["lines.0.advance_deduction"]` | `The deduction exceeds the advance balance of {الاسم}.` أو `The deduction exceeds the earnings of {الاسم}.` |
| 422 `errors.lines` | `The net pay of {الاسم} cannot be negative.` (عمولة سالبة أكبر من الراتب) |

> الطباعة من الفرونت بـ `window.print()` زي باقي القوايم، لأن الـ PDF من السيرفر بيبوّظ الحروف العربي.

---

## 5) الصرف — `POST /payroll/{id}/pay`

```json
{ "account": "bank", "paid_at": "2026-12-01", "reference": "WPS-12" }
```

| الحقل | مطلوب | ملاحظات |
|---|---|---|
| `account` | ✓ | `cash` أو `bank` |
| `paid_at` | ✓ | من آخر يوم في الشهر لحد النهارده |
| `reference` | | رقم التحويل أو ملف حماية الأجور، 120 حرف بالكتير |

- بيصرف `total_net` كله مرة واحدة.
- بيظهر في **الخزينة** (`GET /treasury`) كمصروف من الصندوق أو البنك بتاريخ `paid_at`.

| الكود | الرسالة |
|---|---|
| 422 `errors.payroll` | `Only an accrued, unpaid payroll can be paid.` |
| 422 `errors.payroll` | `There is nothing to pay on this payroll.` |
| 422 `errors.paid_at` | `The payment date cannot be before day 25 of the payroll month.` (الصرف مسموح من يوم 25 في شهر الكشف) |
| 422 `errors.paid_at` | `The date cannot be in the future.` أو رسالة القفل |

---

## 6) الإلغاء — `POST /payroll/{id}/cancel`

```json
{ "reason": "خطأ في العمولة" }
```

- `reason` اختياري.
- بيعمل قيد عكسي للاستحقاق **وللصرف** لو كان اتصرف، والصرف بيختفي من الخزينة.
- السلف اللي اتخصمت **بترجع** لرصيد الموظف.
- بعد الإلغاء تقدر تسجل كشف الشهر ده تاني.
- مينفعش لو آخر الشهر أو تاريخ الصرف في فترة مقفولة.

| الكود | الرسالة |
|---|---|
| 422 `errors.payroll` | `This payroll is already cancelled.` |
| 422 `errors.payroll` | `Accounting period is locked until ...` |

---

## 7) السلف

### `GET /payroll/advances`

```json
{
  "data": {
    "balances": [
      {
        "user_id": 7,
        "name": "علي البائع",
        "branch_id": 1,
        "branch": { "id": 1, "code": "B1", "name": "الفرع الرئيسي" },
        "advanced": 100000,
        "deducted": 60000,
        "balance": 40000
      }
    ],
    "advances": [
      {
        "id": 9,
        "branch_id": 1,
        "branch": { "id": 1, "code": "B1", "name": "الفرع الرئيسي" },
        "user_id": 7,
        "employee": { "id": 7, "name": "علي البائع" },
        "advance_date": "2026-11-15",
        "amount": 100000,
        "account": "cash",
        "notes": "سلفة شخصية",
        "voided": false,
        "void_reason": null,
        "voided_at": null,
        "voided_by": null,
        "created_by": { "id": 1, "name": "المالك" },
        "created_at": "2026-11-15T09:00:00+00:00"
      }
    ]
  }
}
```

- `balances`: رصيد كل موظف **في كل فرع**، يعني السلف ناقص اللي اتخصم في كشوف متلغتش. الأرصدة اللي خلصت مش بتظهر.
- السلفة بتتخصم من كشف **نفس الفرع** اللي اتصرفت منه.

### تسجيل سلفة — `POST /payroll/advances`

```json
{
  "branch_id": 1,
  "user_id": 7,
  "advance_date": "2026-11-15",
  "amount": 100000,
  "account": "cash",
  "notes": "سلفة شخصية"
}
```

- `user_id` لازم يكون موظف **نشط**. اختاره من `GET /team`.
- `advance_date` مينفعش يكون في المستقبل.
- السلفة بتظهر في الخزينة كمصروف من `account`.

| الكود | الرسالة |
|---|---|
| 422 `errors.user_id` | `The selected employee is invalid.` |
| 422 `errors.advance_date` | `The date cannot be in the future.` أو رسالة القفل |

### إلغاء سلفة — `POST /payroll/advances/{id}/void`

```json
{ "reason": "اترجعت" }
```

| الكود | الرسالة |
|---|---|
| 422 `errors.advance` | `This advance has already been deducted in a payroll.` (الغي الكشف الأول) |
| 422 `errors.advance` | `This advance is already voided.` |

---

## 8) التأثير على باقي الشاشات

- **الموظفين** (`/team`): حقل `salary` جديد في الإضافة والتعديل والرد.
- **دليل الحسابات:**
  - حساب جديد **5112 — عمولات المبيعات** (مصروف).
  - حساب **1140 سلف الموظفين** بقى عليه `role = employee_advances`، والقيود التلقائية بتستخدمه.
  - الاتنين بيتظبطوا أوتوماتيك للمشتركين القدام.
- **قائمة الدخل:** الرواتب تحت 5110، والعمولات تحت 5112.
- **المركز المالي:** 2120 رواتب مستحقة لحد الصرف، و1140 سلف الموظفين لحد الخصم.
- **القيود اليومية:** ضيف الـ labels دي لجدول `source_type`، وزرار "إلغاء القيد" **يختفي** عليهم:

  | `source_type` | الاسم | `source_id` |
  |---|---|---|
  | `employee_advance` | سلفة موظف | رقم السلفة |
  | `payroll` | استحقاق رواتب | رقم الكشف |
  | `payroll_payment` | صرف رواتب | رقم الكشف |

- **تقرير العمولات** (`/reports` ← تبويب العمولات): نفس أرقام عمود العمولة في الكشف لو اخترت نفس الفرع والشهر.
