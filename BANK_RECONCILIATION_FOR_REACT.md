# التسوية البنكية — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: **المحاسبة ← قيود اليومية ← التسوية البنكية**

> المبالغ كلها **هللة** (100 هللة = 1 ر.س) وبإشارة: **موجب = إيداع** في البنك، **سالب = سحب** من البنك. الشهر بصيغة `YYYY-MM`.

---

## 1) الفكرة باختصار

ملف حازم: «رفع كشف البنك، ومطابقة تلقائية أو يدوية، ثم إقفال الشهر».

1. المحاسب **يرفع كشف الشهر**، إما ملف CSV من البنك أو سطور JSON من شاشة إدخال يدوي، ومعاه رصيد أول الكشف وآخره.
2. السيستم **يطابق تلقائي** كل سطر في الكشف مع سطر في حساب البنك في القيود.
3. اللي فضل يتطابق **يدوي**، أو يتعلّم عليه "مُسوّى" لو ملوش سطر مقابل واحد لواحد.
4. لما **الفرق = صفر** والشهر يكون خلص، المحاسب **يقفل الشهر**.

### المعادلة المعروضة في الشاشة

```
الرصيد المعدّل للبنك = رصيد آخر الكشف + إيداعات في الدفاتر لسه منزلتش البنك − مسحوبات في الدفاتر لسه مخرجتش من البنك
الفرق = الرصيد المعدّل للبنك − رصيد الدفاتر (حساب البنك في القيود لحد آخر يوم في الشهر)
```

- **الفرق السالب** معناه إن في حاجة خرجت من البنك ومتسجلتش في الدفاتر، زي عمولة بنكية.
  - الحل: المحاسب يعمل قيد بيها من «قيود اليومية»، وبعدين يطابقه مع سطر الكشف.
- **الفرق الموجب** معناه إن في حاجة دخلت البنك ومتسجلتش في الدفاتر.

### شروط عامة

- لازم تكون **القيود التلقائية بدأت** (`POST /journal/auto/start`)، وإلا الرفع بيرجع 422 بالرسالة `Start automatic journal entries before reconciling the bank.`.
- التسوية على مستوى الشركة كلها، فمحتاجة **المالك أو موظف "كل الفروع"**. أي حد تاني بياخد **403**.
- الصلاحيات: `journal.view` للعرض، و `journal.manage` لأي تعديل.
- الحساب: أي حساب **فرعي** في الدليل `treasury = bank`. الافتراضي هو 1120204 «مصرف الراجحي». لو عندهم أكتر من بنك، كل بنك ليه تسوياته وشهوره لوحده.

---

## 2) الـ Endpoints

| العملية | Endpoint | الصلاحية |
|---|---|---|
| قائمة التسويات | `GET /journal/bank-reconciliations` | `journal.view` |
| رفع كشف (JSON أو CSV) | `POST /journal/bank-reconciliations` | `journal.manage` |
| تفاصيل التسوية | `GET /journal/bank-reconciliations/{id}` | `journal.view` |
| مطابقة تلقائية تاني | `POST /journal/bank-reconciliations/{id}/auto-match` | `journal.manage` |
| مطابقة يدوية | `POST /journal/bank-reconciliations/{id}/match` | `journal.manage` |
| فك مطابقة | `POST /journal/bank-reconciliations/{id}/unmatch` | `journal.manage` |
| تعليم قيد "مُسوّى" | `POST /journal/bank-reconciliations/{id}/clear` | `journal.manage` |
| إلغاء التعليم | `POST /journal/bank-reconciliations/{id}/unclear` | `journal.manage` |
| إقفال الشهر | `POST /journal/bank-reconciliations/{id}/close` | `journal.manage` |
| إعادة فتح | `POST /journal/bank-reconciliations/{id}/reopen` | `journal.manage` |
| حذف | `DELETE /journal/bank-reconciliations/{id}` | `journal.manage` |

> كل الـ endpoints، ما عدا القائمة والحذف، بترجع **نفس شكل التفاصيل** (القسم 4)، عشان تحدّث الشاشة من الرد على طول من غير ما تعمل GET تاني.

---

## 3) رفع الكشف — `POST /journal/bank-reconciliations`

### أ) سطور JSON

```json
{
  "month": "2026-11",
  "account_id": null,
  "statement_opening": 0,
  "statement_closing": 478500,
  "lines": [
    { "date": "2026-11-04", "amount": 500000, "description": "إيداع رأس المال", "reference": "DEP-1" },
    { "date": "2026-11-11", "amount": -20000, "description": "تحويل إيجار" },
    { "date": "2026-11-15", "amount": -1500, "description": "عمولة بنكية" }
  ]
}
```

### ب) ملف CSV (`multipart/form-data`)

| الحقل | القيمة |
|---|---|
| `month` | `2026-11` |
| `statement_opening` | `0` |
| `statement_closing` | `478500` |
| `account_id` | اختياري |
| `file` | ملف `.csv` أو `.txt`، أقصى حجم 5MB |

شكل الملف:
- **أول سطر عناوين.** السيستم بيتعرف على العناوين دي، عربي أو إنجليزي، وترتيب الأعمدة مش فارق:
  - التاريخ: `التاريخ` / `تاريخ` / `تاريخ العملية` / `date` / `transaction date` / `value date` / `posting date`
  - البيان: `البيان` / `الوصف` / `التفاصيل` / `description` / `details` / `narrative`
  - المرجع: `المرجع` / `رقم المرجع` / `reference` / `ref`
  - المبلغ: إما عمود واحد `المبلغ` / `amount` بإشارة، أو عمودين `إيداع` / `ايداع` / `دائن` / `deposit` / `credit` و `سحب` / `مدين` / `withdrawal` / `debit`
- **المبالغ في الملف بالريال** (مش هللة)، زي `1,000.00`. القوسين معناهم سالب: `(25.50)`.
- **صيغ التاريخ المقبولة:** `2026-11-04` و `04/11/2026` و `4/11/2026` و `04-11-2026` و `2026/11/04` و `04.11.2026`.
- السطور الفاضية بتتجاهل، والسطور اللي مبلغها صفر كمان.
- **أقصى عدد 2000 سطر.**

مثال:

```csv
التاريخ,البيان,المرجع,إيداع,سحب
04/11/2026,إيداع نقدي,DEP-9,"1,000.00",
21/11/2026,تحويل مورد,TR-1,,40.00
30/11/2026,عمولة شهرية,,,(25.50)
```

### القواعد والأخطاء (422)

| الحالة | الحقل | الرسالة |
|---|---|---|
| مفيش ملف ولا سطور | `file` و `lines` | رسالة required العادية |
| شهر في المستقبل | `month` | `The statement month cannot be in the future.` |
| تاريخ سطر JSON برا الشهر | `lines.N.date` | `The date is outside the statement month.` |
| أخطاء في الـ CSV | `file` | لستة لحد 20 خطأ: `Row 3: invalid date.` / `Row 4: invalid amount.` / `Row 5: the date is outside the statement month.` |
| ملف من غير عمود تاريخ أو مبلغ | `file` | `The file needs a date column and an amount column (or deposit / withdrawal columns).` |
| الكشف مش متزن | `statement_closing` | `The statement does not add up: opening X + lines Y is not the closing Z SAR.` |
| الشهر متسجل قبل كده للبنك ده | `month` | `A reconciliation for 2026-11 already exists for this account.` |
| فيه شهر بعده متسجل | `month` | `Reconciliations follow the months in order; 2026-12 is already reconciled.` |
| فيه شهر قبله لسه مفتوح | `month` | `Close the reconciliation of 2026-10 first.` |
| أول الكشف ≠ آخر الكشف اللي قبله | `statement_opening` | `The opening balance must equal the previous statement closing balance of 4785.00 SAR.` |
| حساب مش بنك | `account_id` | `The selected bank account is invalid.` |

> **مهم للفرونت:** قبل ما تبعت، اعرض للمستخدم «رصيد أول + مجموع السطور = رصيد آخر»، ولوّن الفرق بالأحمر لو مش متساوي. وفي شهر تاني وما بعده، املأ `statement_opening` تلقائي بـ `statement_closing` بتاع آخر تسوية في القائمة.

الرد: **201** بنفس شكل التفاصيل، والمطابقة التلقائية بتكون اتعملت خلاص.

---

## 4) التفاصيل — `GET /journal/bank-reconciliations/{id}`

```json
{
  "message": "Bank reconciliation retrieved successfully.",
  "data": {
    "reconciliation": {
      "id": 1,
      "account": { "id": 5, "code": "1120204", "name": "مصرف الراجحي" },
      "month": "2026-11",
      "period_from": "2026-11-01",
      "period_to": "2026-11-30",
      "statement_opening": 0,
      "statement_closing": 478500,
      "original_filename": null,
      "status": "open",
      "book_balance": null,
      "outstanding_deposits": null,
      "outstanding_withdrawals": null,
      "created_by": { "id": 1, "name": "المالك" },
      "created_at": "2026-12-02T08:00:00+00:00",
      "closed_at": null,
      "closed_by": null
    },
    "summary": {
      "statement_opening": 0,
      "statement_closing": 478500,
      "outstanding_deposits": 0,
      "outstanding_withdrawals": 30000,
      "adjusted_bank_balance": 448500,
      "book_balance": 450000,
      "difference": -1500,
      "statement_lines": 3,
      "matched_lines": 2,
      "unmatched_lines": 1,
      "unmatched_statement_total": -1500
    },
    "statement_lines": [
      {
        "id": 1, "line_date": "2026-11-04", "description": "إيداع رأس المال", "reference": "DEP-1", "amount": 500000,
        "match_type": "auto",
        "book_line": { "id": 41, "entry_id": 12, "entry_number": "JE-0012", "entry_date": "2026-11-03", "description": "حركة بنكية", "source_type": null, "branch_id": 1, "amount": 500000 }
      },
      { "id": 3, "line_date": "2026-11-15", "description": "عمولة بنكية", "reference": null, "amount": -1500, "match_type": null, "book_line": null }
    ],
    "outstanding_book_lines": [
      { "id": 46, "entry_id": 14, "entry_number": "JE-0014", "entry_date": "2026-11-27", "description": "شيك 1022", "source_type": null, "branch_id": 1, "amount": -30000 }
    ],
    "cleared_book_lines": []
  }
}
```

### تصميم الشاشة المقترح

- **فوق: كروت الملخص من `summary`:**
  - رصيد أول الكشف ورصيد آخره
  - إيداعات معلّقة ومسحوبات معلّقة
  - الرصيد المعدّل ورصيد الدفاتر
  - **الفرق**: أخضر لو صفر، أحمر لو مش صفر
- **عمودين جنب بعض:**
  - **يمين — سطور الكشف (`statement_lines`):**
    - المتطابق عليه علامة ✓، وجنبه رقم القيد (`book_line.entry_number`).
    - `match_type = auto` → شارة «تلقائي»، و `manual` → شارة «يدوي».
    - غير المتطابق (`book_line = null`) يتلوّن.
  - **شمال — قيود البنك المعلّقة (`outstanding_book_lines`):** سطور في حساب البنك في الدفاتر لسه ملهاش مقابل في الكشف.
- **المطابقة اليدوية:** المستخدم يختار سطر من اليمين وسطر من الشمال **بنفس المبلغ بالظبط**، ويبعت `match`.
- **تحت: «قيود مُسوّاة» (`cleared_book_lines`)** مع السبب، وجنب كل واحد زرار «إلغاء».
- `source_type` بيوضح مصدر القيد: `null` يعني قيد يدوي، وغير كده قيد تلقائي، زي `card_settlement` أو `supplier_payment` أو `expense`... إلخ. ممكن تعرضه كشارة.
- `entry_id` يفتح القيد: `GET /journal/entries/{entry_id}`.

### معنى الحقول المهمة

- `outstanding_book_lines`: كل سطر في حساب البنك من **أول شهر اتسوّى للبنك ده** لحد آخر الشهر الحالي، ومش متطابق ولا مُسوّى.
  - يعني شيك اتكتب في أكتوبر ومنزلش البنك غير في نوفمبر هيفضل يظهر معلّق في نوفمبر، لحد ما يتطابق مع سطر كشف نوفمبر.
  - **القيد الافتتاحي** بتاع القيود التلقائية مش بيظهر هنا، لأنه رصيد مش حركة بنك. رصيده المفروض يساوي `statement_opening` بتاع أول كشف.
- `book_balance`: رصيد حساب البنك في كل القيود غير الملغية لحد `period_to`.
- لما التسوية تكون `closed`:
  - `outstanding_book_lines` بترجع فاضية.
  - أرقام الملخص بتيجي من اللقطة اللي اتحفظت وقت الإقفال: `reconciliation.book_balance` و `outstanding_deposits` و `outstanding_withdrawals`.

---

## 5) المطابقة

### التلقائية — بتحصل مع الرفع، أو بالزرار `POST /{id}/auto-match`

- نفس المبلغ بالظبط وبنفس الإشارة.
- تاريخ القيد من **7 أيام قبل** تاريخ سطر الكشف لحد **3 أيام بعده**، لأن البنك غالبًا بيسجل بعد الدفاتر.
- لو فيه أكتر من قيد ينفع، بيختار **الأقرب في التاريخ**.
- كل قيد بيتطابق مرة واحدة بس.
- الرد فيه `"matched": 2` (عدد اللي اتطابق في المرة دي) + التفاصيل.

### اليدوية — `POST /{id}/match`

```json
{ "statement_line_id": 3, "journal_line_id": 47 }
```

> `journal_line_id` هو `id` اللي في `outstanding_book_lines`، **مش** `entry_id`.

| الخطأ | الحقل | الرسالة |
|---|---|---|
| سطر الكشف متطابق قبل كده | `statement_line_id` | `The statement line is already matched.` |
| القيد مش في المعلّق | `journal_line_id` | `The selected book entry is not available for matching.` |
| المبلغين مختلفين | `journal_line_id` | `The amounts do not match.` |

### فك المطابقة — `POST /{id}/unmatch`

```json
{ "statement_line_id": 3 }
```

### «مُسوّى» — `POST /{id}/clear` و `POST /{id}/unclear`

```json
{ "journal_line_id": 46, "reason": "البنك نفّذ التحويل على دفعتين" }
```

- يُستخدم لما القيد **وصل البنك فعلًا** بس ملوش سطر واحد مقابله. مثال: تحويل 70 ر.س في الدفاتر، والبنك نزّله سطرين 40 + 30.
  - القيد بيخرج من المعلّق، وسطور الكشف بتفضل غير متطابقة.
  - ده مش بيأثر على الفرق، لأن الفرق بيتحسب من المعلّق في الدفاتر بس.
- `reason` اختياري (أقصى 255 حرف).
- `unclear` بياخد `journal_line_id` بس، وبيرجّع القيد للمعلّق.
- **لو القيد غلط من الأساس** (مش حركة بنك حقيقية): الصح إنه **يتلغي** من «قيود اليومية»، مش يتعلّم مُسوّى.

---

## 6) الإقفال وإعادة الفتح والحذف

### إقفال — `POST /{id}/close`

| الخطأ (`reconciliation`) | متى |
|---|---|
| `The statement month has not ended yet.` | الشهر لسه مخلصش (توقيت الرياض) |
| `Close the reconciliation of 2026-10 first.` | فيه شهر قبله مفتوح |
| `The reconciliation has a difference of -15.00 SAR.` | الفرق ≠ 0 |
| `This reconciliation is closed.` | مقفولة أصلًا |

- بعد الإقفال، `status = closed` والأرقام بتتحفظ كلقطة، وأي تعديل (match/unmatch/clear/auto-match/delete) بيرجع 422.
- **اقفل زرار «إقفال الشهر»** طول ما `summary.difference !== 0`، أو لو `period_to` لسه مجاش.

### إعادة فتح — `POST /{id}/reopen`

- لآخر شهر بس للبنك ده. لو فيه شهر بعده: `Delete or reopen the reconciliation of 2026-12 first.`

### حذف — `DELETE /{id}`

- للمفتوحة بس، ولآخر شهر بس. الحذف بيمسح سطور الكشف والمطابقات والتعليمات، والقيود نفسها مش بتتأثر.

---

## 7) أثرها على قيود اليومية

- **إلغاء قيد يدوي** فيه سطر بنك متطابق أو مُسوّى بيترفض:

```json
{ "errors": { "entry": ["This entry is matched in a bank reconciliation; unmatch it first."] } }
```

  - الحل: فك المطابقة (أو إلغاء التعليم) الأول، ولو التسوية مقفولة لازم تتفتح الأول.
- القيود التلقائية بتتلغي من مصدرها زي ما هي. لو إلغاء العملية عمل قيد عكسي، القيد العكسي هيظهر في المعلّق ويتسوّى عادي.

---

## 8) القائمة — `GET /journal/bank-reconciliations`

```json
{
  "message": "Bank reconciliations retrieved successfully.",
  "data": {
    "reconciliations": [
      {
        "id": 2, "account": { "id": 5, "code": "1120204", "name": "مصرف الراجحي" }, "month": "2026-12",
        "period_from": "2026-12-01", "period_to": "2026-12-31",
        "statement_opening": 478500, "statement_closing": 448500, "original_filename": "alrajhi-dec.csv",
        "status": "open", "lines_count": 1, "matched_lines_count": 1,
        "book_balance": null, "outstanding_deposits": null, "outstanding_withdrawals": null,
        "created_by": { "id": 1, "name": "المالك" }, "created_at": "2027-01-03T08:00:00+00:00", "closed_at": null, "closed_by": null
      }
    ]
  }
}
```

- مترتبة **الأحدث أولًا**.
- اعرض شارة «مقفول» أو «مفتوح»، ونسبة المطابقة `matched_lines_count / lines_count`.
- زرار «رفع كشف جديد»:
  - الشهر المقترح = الشهر اللي بعد آخر تسوية.
  - `statement_opening` = `statement_closing` بتاع آخر تسوية.
