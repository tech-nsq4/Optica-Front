# ميزان المراجعة وقائمة الدخل والمركز المالي — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: **المحاسبة ← القوائم المالية** (3 تبويبات)

> المبالغ في الـ JSON كلها **هللة** (100 هللة = 1 ر.س). ملف الـ CSV بس اللي بالريال.

---

## 1) الجديد باختصار

| التبويب | Endpoint | الفلاتر |
|---|---|---|
| ميزان المراجعة | `GET /journal/statements/trial-balance` | `from`، `to`، `branch_id`، `include_zero` |
| قائمة الدخل | `GET /journal/statements/income-statement` | `from`، `to`، `branch_id` |
| المركز المالي | `GET /journal/statements/balance-sheet` | `as_of`، `branch_id` |
| تصدير CSV | `GET /journal/statements/{statement}/export` | نفس فلاتر القائمة |

- الصلاحية: `journal.view` للكل.
- القوائم بتتحسب من **القيود بس** (اليدوية + التلقائية + الافتتاحي). القيود الملغية مش بتدخل.
- **الطباعة** من الفرونت: اعرض القائمة واعمل `window.print()` بـ CSS للطباعة. مفيش PDF من السيرفر، لأن مكتبة الـ PDF بتكسر الحروف العربي.

---

## 2) الفلاتر

| Param | الافتراضي | ملاحظات |
|---|---|---|
| `from` | أول يوم في السنة الحالية | ميزان المراجعة وقائمة الدخل |
| `to` | النهارده (بتوقيت الرياض) | ميزان المراجعة وقائمة الدخل |
| `as_of` | النهارده | المركز المالي بس. "الأرصدة في تاريخ كذا" |
| `branch_id` | فاضي = كل الفروع اللي المستخدم يشوفها | فرع مش بتاع المحل أو المستخدم ممنوع منه ← `422` على `errors.branch_id` |
| `include_zero` | `0` | ميزان المراجعة بس. `1` = اعرض الحسابات اللي ملهاش رصيد ولا حركة |

`from` بعد `to` ← `422` على `errors.from`.

### الواجهة

- Date range picker، وفيه اختصارات: الشهر ده، الشهر اللي فات، الربع، السنة.
- Select للفرع: "كل الفروع" + الفروع المسموحة للمستخدم.
- في ميزان المراجعة: checkbox اسمه "إظهار الحسابات الصفرية".

---

## 3) حقول مشتركة في كل response

```json
{
  "statement": "trial-balance",
  "from": "2026-12-01",
  "to": "2026-12-21",
  "branch_ids": null,
  "auto_journal_started": true,
  "auto_journal_started_at": "2026-12-18T09:00:00+00:00",
  "currency": "SAR",
  "amounts_unit": "halalas"
}
```

- المركز المالي بيرجع `as_of` بدل `from` و`to`.
- `branch_ids`: `null` = كل الفروع، أو `[id]` لو اخترت فرع.

### تنبيه لازم يظهر

لو `auto_journal_started = false`، اعرض banner فوق القائمة:

> القيود التلقائية لم تبدأ بعد، فالقوائم دي فيها القيود اليدوية بس. ابدأ القيود التلقائية من صفحة القيود اليومية.

ولو `from` قبل `auto_journal_started_at`:

> العمليات قبل {auto_journal_started_at} داخلة في القيد الافتتاحي بس، مش بالتفصيل.

---

## 4) ميزان المراجعة — `trial-balance`

```json
{
  "rows": [
    { "id": 1, "code": "1", "name": "الأصول", "type": "asset", "parent_id": null, "group": true, "depth": 0,
      "opening_debit": 300000, "opening_credit": 0, "period_debit": 57500, "period_credit": 30000,
      "closing_debit": 327500, "closing_credit": 0 },
    { "id": 3, "code": "1110", "name": "الصندوق النقدي", "type": "asset", "parent_id": 2, "group": false, "depth": 2,
      "opening_debit": 100000, "opening_credit": 0, "period_debit": 57500, "period_credit": 10000,
      "closing_debit": 147500, "closing_credit": 0 }
  ],
  "totals": {
    "opening_debit": 300000, "opening_credit": 300000,
    "period_debit": 87500, "period_credit": 87500,
    "closing_debit": 357500, "closing_credit": 357500
  },
  "balanced": true
}
```

### الجدول

| الكود | الحساب | أول الفترة | | الحركة | | آخر الفترة | |
|---|---|---|---|---|---|---|---|
| | | مدين | دائن | مدين | دائن | مدين | دائن |

- **أول الفترة** = الرصيد قبل `from`، **صافي**: يا مدين يا دائن، مش الاتنين.
- **الحركة** = مجموع المدين ومجموع الدائن جوه الفترة (إجمالي، مش صافي).
- **آخر الفترة** = أول الفترة + الحركة، صافي.
- الصفوف **مترتبة جاهزة** بترتيب الدليل. اعرضها زي ما هي.
- `depth`: المسافة من اليمين = `depth × 16px`.
- `group = true`: صف **bold**، وأرقامه مجموع الحسابات اللي تحته.
- **صف الإجمالي** تحت من `totals`. ده مجموع الحسابات الفرعية بس، فمتجمعش الصفوف بنفسك وإلا الحسابات الرئيسية هتتحسب مرتين.
- `balanced = false` ← علامة تحذير حمرا جنب الإجمالي: "الميزان غير متوازن".
- الضغط على حساب فرعي يفتح **كشف الحساب**: `GET /journal/ledger?account_id={id}&from=&to=&branch_id=`.

---

## 5) قائمة الدخل — `income-statement`

```json
{
  "revenue": {
    "lines": [
      { "account_id": 31, "code": "4100", "name": "المبيعات", "parent_code": "4", "parent_name": "الإيرادات", "amount": 50000 },
      { "account_id": 32, "code": "4110", "name": "مرتجعات المبيعات", "parent_code": "4", "parent_name": "الإيرادات", "amount": -5000 }
    ],
    "total": 45000
  },
  "cost_of_sales": {
    "lines": [{ "account_id": 35, "code": "5010", "name": "تكلفة المبيعات", "amount": 20000 }],
    "total": 20000
  },
  "gross_profit": 25000,
  "expenses": {
    "lines": [{ "account_id": 39, "code": "5120", "name": "الإيجار", "amount": 10000 }],
    "total": 10000
  },
  "net_profit": 15000
}
```

### الشكل

```
الإيرادات
  4100  المبيعات                 500.00
  4110  مرتجعات المبيعات         (50.00)
  إجمالي الإيرادات               450.00
تكلفة المبيعات
  5010  تكلفة المبيعات            200.00
  إجمالي تكلفة المبيعات          200.00
مجمل الربح                       250.00
المصروفات
  5120  الإيجار                   100.00
  إجمالي المصروفات               100.00
صافي الربح                       150.00
```

- المبلغ السالب اعرضه بين قوسين: `(50.00)`. مرتجعات المبيعات بتيجي سالبة دايمًا.
- `net_profit` سالب = **صافي خسارة**. غيّر العنوان واللون للأحمر.
- الحسابات اللي مبلغها صفر مش بترجع.
- تكلفة المبيعات = حسابي **تكلفة المبيعات (5010)** و**عجز وتسويات المخزون (5020)**. أي مصروف تاني بيظهر تحت "المصروفات".

---

## 6) المركز المالي — `balance-sheet`

```json
{
  "as_of": "2026-12-21",
  "assets": {
    "lines": [
      { "account_id": 3, "code": "1110", "name": "الصندوق النقدي", "parent_code": "11", "parent_name": "الأصول المتداولة", "amount": 147500 },
      { "account_id": 14, "code": "1160", "name": "المخزون", "parent_code": "11", "parent_name": "الأصول المتداولة", "amount": 180000 }
    ],
    "total": 327500
  },
  "liabilities": {
    "lines": [{ "account_id": 25, "code": "2130", "name": "ضريبة القيمة المضافة - مخرجات", "parent_code": "2", "parent_name": "الخصوم", "amount": 7500 }],
    "total": 7500
  },
  "equity": {
    "lines": [{ "account_id": 28, "code": "3100", "name": "رأس المال", "parent_code": "3", "parent_name": "حقوق الملكية", "amount": 300000 }],
    "unclosed_earnings": 20000,
    "total": 320000
  },
  "total_liabilities_and_equity": 327500,
  "difference": 0,
  "balanced": true
}
```

### الشكل

- عمودين، أو قسمين تحت بعض على الموبايل:
  - **الأصول**.
  - **الخصوم وحقوق الملكية**.
- جمّع السطور تحت عناوين بـ `parent_code` و`parent_name`، زي "الأصول المتداولة".
- في حقوق الملكية، بعد السطور، ضيف سطر **"أرباح (خسائر) لم تُقفل"** = `equity.unclosed_earnings`. ده صافي الأرباح من أول التشغيل لحد `as_of`، لحد ما ميزة إقفال السنة تتعمل.
- `equity.total` **فيه** `unclosed_earnings` أصلًا. متجمعهوش تاني.
- تحت: "إجمالي الأصول" = `assets.total`، و"إجمالي الخصوم وحقوق الملكية" = `total_liabilities_and_equity`.
- `balanced = false` ← تحذير أحمر: "المركز المالي غير متوازن — الفرق {difference}".
- لو سطر أصل رصيده سالب (زي مخزون بالسالب)، اعرضه بين قوسين.

---

## 7) التصدير — CSV

```
GET /journal/statements/trial-balance/export?from=2026-12-01&to=2026-12-21&branch_id=
GET /journal/statements/income-statement/export?from=...&to=...
GET /journal/statements/balance-sheet/export?as_of=...
```

- بيرجع **ملف** (`text/csv; charset=UTF-8`، بـ BOM، بيفتح عربي صح في Excel)، مش JSON.
- العناوين عربي والمبالغ **بالريال** بخانتين عشريتين (`1475.00`).
- اسم الملف: `opticflow-trial-balance-2026-12-01-2026-12-21.csv`، و`opticflow-balance-sheet-2026-12-21.csv` للمركز المالي.

### التحميل من React (لازم الـ token)

```ts
const res = await api.get(`/journal/statements/${statement}/export`, {
  params: filters,
  responseType: 'blob',
});
const url = URL.createObjectURL(res.data);
const a = document.createElement('a');
a.href = url;
a.download = `opticflow-${statement}.csv`;
a.click();
URL.revokeObjectURL(url);
```

---

## 8) الطباعة

- زرار **"طباعة"** في كل تبويب ← `window.print()`.
- CSS للطباعة:
  - اخفي السايدبار والفلاتر والأزرار.
  - اعرض فوق: اسم المحل، اسم القائمة، الفترة أو التاريخ، والفرع ("كل الفروع" أو اسم الفرع).
  - `@page { size: A4; margin: 12mm; }`.
  - ميزان المراجعة عريض: `size: A4 landscape`.
- المبالغ: `(amount / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })`، أو نفس formatter العملة اللي في باقي الشاشات.

---

## 9) الأخطاء

| الكود | السبب |
|---|---|
| 403 | المستخدم معندوش `journal.view` |
| 404 | اسم قائمة غلط في الـ path (المسموح: `trial-balance`، `income-statement`، `balance-sheet`) |
| 422 `errors.branch_id` | `The selected branch is invalid.` أو `You do not have access to this branch.` |
| 422 `errors.from` | `from` بعد `to` |
