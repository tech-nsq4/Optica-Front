# إقفال الفترة المحاسبية — إعادة الفتح للمالك بس — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: **الخزينة**، قسم **إقفال الفترة**

---

## 1) الجديد باختصار

| الحالة | قبل | دلوقتي |
|---|---|---|
| تقديم تاريخ الإقفال لقدام (إقفال فترة جديدة) | أي حد عنده `settings.manage` | **زي ما هو**: أي حد عنده `settings.manage` |
| نفس تاريخ الإقفال الحالي | أي حد عنده `settings.manage` | **زي ما هو** |
| رجوع تاريخ الإقفال لورا (**إعادة فتح** فترة مقفولة) | أي حد عنده `settings.manage` | **المالك بس** |

الـ endpoint نفسه متغيرش. اللي اتغير قاعدة جديدة بس على رجوع التاريخ لورا.

---

## 2) الـ Endpoint

| العملية | Endpoint | الصلاحية |
|---|---|---|
| تاريخ الإقفال الحالي | `GET /treasury` → `data.locked_until` | `treasury.view` |
| إقفال / تغيير التاريخ | `POST /treasury/period-lock` | `settings.manage` |

### `POST /treasury/period-lock`

```json
{
  "date": "2026-11-30"
}
```

معناها: كل العمليات اللي تاريخها **لحد 2026-11-30 (والتاريخ ده نفسه)** بتتقفل.

Response `200`:

```json
{
  "message": "Accounting period locked successfully.",
  "data": {
    "locked_until": "2026-11-30"
  }
}
```

### الأخطاء

| الكود | السبب | الرسالة |
|---|---|---|
| 403 | المستخدم معندوش `settings.manage` | رسالة الصلاحيات العادية |
| 422 `errors.date` | التاريخ فاضي أو مش تاريخ | validation عادي |
| 422 `errors.date` | **مش المالك** وبيحاول يرجّع التاريخ لورا | `Only the account owner can reopen a locked period.` |

مثال على الخطأ الجديد:

```json
{
  "message": "Only the account owner can reopen a locked period.",
  "errors": {
    "date": ["Only the account owner can reopen a locked period."]
  }
}
```

---

## 3) إزاي تعرف إن المستخدم مالك

من `GET /auth/me`:

```json
{
  "data": {
    "role": {
      "key": "owner",
      "is_owner": true
    }
  }
}
```

استخدم `data.role.is_owner`.

---

## 4) الواجهة

### الـ date picker

- `locked_until` الحالي من `GET /treasury`.
- **لو المستخدم مالك:** أي تاريخ مسموح.
- **لو مش مالك:** اقفل التواريخ اللي **قبل** `locked_until` في الـ picker (`minDate = locked_until`). ومع ذلك اعرض رسالة الـ 422 لو رجعت من السيرفر.

### رسالة التأكيد

| الحالة | الرسالة |
|---|---|
| التاريخ الجديد **بعد** الحالي | "هيتم إقفال كل العمليات لحد {date}. مش هينفع تضيف أو تعدل أو تحذف أي حاجة بتاريخ قبله. متأكد؟" |
| التاريخ الجديد **قبل** الحالي (المالك بس) | "هيتم **إعادة فتح** الفترة من {date + يوم} لحد {locked_until}، والعمليات فيها هتبقى قابلة للتعديل تاني. متأكد؟" |

### تحت الحقل

نص صغير لغير المالك:

> إعادة فتح فترة مقفولة متاحة لمالك الحساب بس.

---

## 5) تذكير: الإقفال بيقفل إيه (متغيرش)

لو تاريخ العملية **أقل من أو يساوي** `locked_until`، الطلب بيرجع `422` على `errors.date` بالرسالة دي:

```
Accounting period is locked until 2026-11-30.
```

وده بيحصل في:

| العملية | Endpoint |
|---|---|
| إضافة / تعديل / حذف سند خزينة | `POST` / `PUT` / `DELETE /treasury/entries` |
| تسوية تمارا وتابي وإلغاؤها | `POST /treasury/provider-settlements`، `POST .../void` |
| إضافة قيد يومية يدوي | `POST /journal/entries` |
| إلغاء قيد يومية | `POST /journal/entries/{id}/void` |

في الشاشات دي، لو التاريخ اللي المستخدم اختاره `<= locked_until`، اعرض تحذير قبل الإرسال.
