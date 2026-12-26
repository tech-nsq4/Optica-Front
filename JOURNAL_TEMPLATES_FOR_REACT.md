# قوالب القيود الجاهزة — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`  
شاشة التصميم: **المحاسبة ← قيود اليومية ← قيد يدوي ← «من قالب»**

> المبالغ كلها **هللة**.

---

## 1) الفكرة

- القالب = قيد جاهز محفوظ: حسابات، وجهة كل حساب (مدين أو دائن)، ومبلغ **اختياري** لكل سطر.
  - مبلغ ثابت، زي الإيجار الشهري 5,000 ر.س.
  - أو فاضي (`null`)، زي «مصروف بنكي» اللي مبلغه بيتغير كل مرة.
- **الاستخدام:** المحاسب يختار قالب، الفرونت **يملا فورم القيد اليدوي** بسطوره، المحاسب يكمّل المبالغ الفاضية ويعدّل لو عايز، وبعدين يبعت `POST /journal/entries` العادي.
  - مفيش endpoint «استخدام قالب». كل قواعد القيد (الاتزان، والقفل، والسنة المالية) بتتطبق في مكان واحد.

---

## 2) الـ Endpoints

| العملية | Endpoint | الصلاحية |
|---|---|---|
| القوالب | `GET /journal/templates` | `journal.view` |
| إنشاء | `POST /journal/templates` | `journal.manage` |
| تعديل | `PUT /journal/templates/{id}` | `journal.manage` |
| حذف | `DELETE /journal/templates/{id}` | `journal.manage` |

### إنشاء — `POST /journal/templates`

```json
{
  "name": "إيجار شهري",
  "notes": "إيجار المعرض",
  "lines": [
    { "account_id": 41, "side": "debit", "amount": 500000, "description": "إيجار" },
    { "account_id": 5, "side": "credit", "amount": null }
  ]
}
```

| القاعدة | الخطأ (422) |
|---|---|
| الاسم مش متكرر في الشركة | `name`: `A template with this name already exists.` |
| من 2 لـ 50 سطر | رسالة validation العادية |
| سطر مدين واحد وسطر دائن واحد على الأقل | `lines`: `A template needs at least one debit line and one credit line.` |
| حسابات فرعية نشطة | `lines.N.account_id`: `Journal lines must use active leaf accounts.` |
| الحساب تبع الشركة | `lines.N.account_id`: `The selected account is invalid.` |
| لو **كل** السطور ليها مبالغ، لازم تتزن | `lines`: `When every line has an amount, debits and credits must balance.` |

- `side`: `debit` أو `credit`.
- `amount`: `null` أو عدد صحيح ≥ 1.

### الرد (نفس الشكل في القائمة والإنشاء والتعديل)

```json
{
  "data": {
    "template": {
      "id": 2,
      "name": "إيجار شهري",
      "notes": "إيجار المعرض",
      "lines": [
        { "account_id": 41, "code": "5120", "name": "الإيجار", "is_active": true, "side": "debit", "amount": 500000, "description": "إيجار" },
        { "account_id": 5, "code": "1120204", "name": "مصرف الراجحي", "is_active": true, "side": "credit", "amount": null, "description": null }
      ],
      "has_fixed_amounts": false,
      "created_by": { "id": 1, "name": "المالك" },
      "created_at": "2026-12-21T20:00:00+00:00",
      "updated_at": "2026-12-21T20:00:00+00:00"
    }
  }
}
```

- `GET /journal/templates` بيرجع `data.templates` مترتبة بالاسم.
- `is_active = false` معناه إن الحساب اتقفل أو بقى رئيسي بعد حفظ القالب. نبّه المستخدم يعدّل القالب، لأن القيد هيترفض.
- `PUT` بيقبل أي جزء: `name` أو `notes` أو `lines` (لو بعت `lines` بتتبدل كلها).

---

## 3) ملء فورم القيد من القالب

```ts
const toEntryLines = (template) =>
  template.lines.map((line) => ({
    account_id: line.account_id,
    debit: line.side === 'debit' ? line.amount ?? 0 : 0,
    credit: line.side === 'credit' ? line.amount ?? 0 : 0,
    description: line.description,
  }));
```

- `notes` بتاع القالب = ملاحظات القيد المقترحة.
- لو `has_fixed_amounts = false`، ركّز الـ cursor على أول مبلغ فاضي.
- لو القالب فيه سطر مدين واحد وسطر دائن واحد ومبلغين فاضيين، ممكن تخلي المستخدم يكتب مبلغ واحد ويتملي في الاتنين.
- **«حفظ كقالب»** من شاشة القيد: حوّل السطور للعكس (`side` من `debit`/`credit`، و `amount` من القيمة) وابعت `POST /journal/templates`.
