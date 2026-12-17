# OpticFlow Subscriber API — Purchases · Reports · Finance

دليل مختصر لفريق React (Frontend).  
Base URL: `{base_url}api/v1/subscriber`  
مثال محلي: `http://optic-app.test/api/v1/subscriber`

---

## Auth

- Header: `Authorization: Bearer {token}`
- Header: `Accept: application/json`
- Sanctum scope: `subscriber`

### شكل الرد العام

```json
{
  "message": "...",
  "data": { },
  "meta": { }
}
```

- المبالغ بالـ **هللات** (1 ر.س = 100 هللة) إلا لو مذكور غير كده.
- التواريخ: `YYYY-MM-DD` (توقيت `Asia/Riyadh` للفترات الافتراضية).

### صلاحيات مستخدمة هنا

| Key | استخدام |
|-----|---------|
| `purchases.view` / `purchases.manage` / `purchases.pay` | المشتريات |
| `reports.sales` / `reports.vat` / `reports.staff` / `reports.profit` | التقارير |
| `expenses.view` / `expenses.manage` | المصاريف |
| `treasury.view` / `treasury.manage` | الخزينة |
| `settings.manage` | قفل الفترة المحاسبية |
| `journal.view` / `journal.manage` | قيود اليومية |

---

## 1) Purchases — فواتير الشراء

### `GET /purchases`

Query: `status` · `branch_id` · `q` · `per_page`

`status`: `draft` | `unpaid` | `partial` | `paid` | `posted` | `void`

```json
{
  "data": {
    "purchases": [ /* PurchaseInvoice */ ],
    "kpis": {
      "month_subtotal": 0,
      "month_vat": 0,
      "due_to_suppliers": 0,
      "unpaid_count": 0,
      "nearest_due": null
    }
  },
  "meta": { "current_page": 1, "per_page": 25, "total": 0, "last_page": 1 }
}
```

### `POST /purchases`

```json
{
  "status": "draft",
  "supplier_id": 1,
  "branch_id": 1,
  "supplier_invoice_no": "LX-55120",
  "invoice_date": "2026-12-16",
  "due_date": "2027-01-15",
  "tax_rate": 15,
  "price_mode": "exclusive",
  "discount": 0,
  "note": null,
  "lines": [
    { "product_id": 1, "qty": 6, "unit_cost": 38000 }
  ],
  "payment": {
    "amount": 10000,
    "method": "transfer",
    "reference": "TRX-1"
  }
}
```

- `status`: `draft` | `posted` (افتراضي draft)
- `price_mode`: `exclusive` | `inclusive`
- `payment` اختياري (مع `posted`)
- `method`: `cash` | `transfer`

### `GET /purchases/{id}`

يرجع فاتورة كاملة مع `lines` و `payments`.

### `POST /purchases/{id}/post`

ترحيل للمخزون وتحديث متوسط التكلفة.

### `POST /purchases/{id}/payments`

```json
{ "amount": 11500, "method": "cash", "reference": null }
```

---

## 2) Reports — التقارير

### `GET /reports/{tab}`

Query:

| Param | قيم |
|-------|-----|
| `preset` | `today` `yesterday` `7d` `week` `month` `lastMonth` `quarter` `lastQuarter` `year` `custom` |
| `from` / `to` | مع `custom` |
| `branch_id` | اختياري |

### التبويبات

| Tab | وصف مختصر |
|-----|-----------|
| `sales` | ملخص مبيعات + يومي + فئات + أعلى منتجات |
| `branches` | مقارنة الفروع |
| `payments` | توزيع طرق الدفع |
| `staff` | أداء الموظفين |
| `products` | مبيعات الأصناف |
| `categories` | مبيعات حسب الفئة |
| `vat` | إقرار ضريبي (مخرجات + مدخلات) |
| `insurance` | التأمين / المطالبات |
| `stock` | أرصدة المخزون |
| `movements` | حركة المخزون |
| `as_of` | جرد تكلفة بتاريخ |
| `orders` | طلبات النظارات |
| `profits` | أرباح وتكلفة (`costs` و `profit` نفس الناتج) |

كل رد فيه تقريباً:

```json
{
  "data": {
    "tab": "sales",
    "period": {
      "preset": "month",
      "from": "2026-12-01",
      "to": "2026-12-16",
      "label": "...",
      "previous_from": "...",
      "previous_to": "..."
    },
    "branch_ids": null,
    "currency": "SAR",
    "amounts_unit": "halalas",
    "can_costs": true,
    "can_insurance": true
  }
}
```

### `GET /reports/profits` — أهم الحقول

```json
{
  "data": {
    "tab": "profits",
    "sales": 0,
    "cost": 0,
    "damaged_cost": 0,
    "profit": 0,
    "operating_expenses": 0,
    "expenses_tax": 0,
    "insurer_writeoffs": 0,
    "inventory_adjustments": 0,
    "journal_expenses": 0,
    "journal_income": 0,
    "net_profit": 0,
    "complete_profit": true,
    "unknown_lines": 0,
    "unknown_stock": 0,
    "inventory_value": 0,
    "kpis": {},
    "breakdown": {},
    "by_category": [],
    "top_products": [],
    "lines": []
  }
}
```

### `POST /reports/export`

Body:

```json
{
  "type": "accountant",
  "preset": "month",
  "from": null,
  "to": null,
  "branch_id": null
}
```

- `type`: `accountant` | `profits` | `costs`
- الرد: ملف CSV (`text/csv`)

---

## 3) Expenses — المصاريف التشغيلية

### Categories

`rent` إيجار · `salaries` رواتب · `utilities` كهرباء ومياه · `maintenance` صيانة · `marketing` تسويق · `supplies` مستلزمات · `other` أخرى

(يقبل المفتاح الإنجليزي أو الاسم العربي)

### Methods

`cash` | `card` | `transfer`

### `GET /expenses/categories`

```json
{ "data": { "categories": [{ "key": "rent", "label": "إيجار" }] } }
```

### `GET /expenses`

Query: `branch_id` · `category` · `from` · `to` · `per_page`  
(افتراضي الفترة: من أول الشهر لليوم)

```json
{
  "data": {
    "expenses": [ /* Expense */ ],
    "locked_until": "",
    "total_net": 0,
    "total_tax": 0,
    "total_gross": 0,
    "by_category": [
      {
        "category": "إيجار",
        "category_key": "rent",
        "count": 1,
        "net": 100000,
        "tax": 15000,
        "total": 115000
      }
    ]
  },
  "meta": { "current_page": 1, "per_page": 50, "total": 1, "last_page": 1 }
}
```

### Expense object

```json
{
  "id": 1,
  "branch_id": 1,
  "expense_date": "2026-12-16",
  "category": "rent",
  "category_label": "إيجار",
  "description": "إيجار شهر ديسمبر",
  "amount": 100000,
  "tax": 15000,
  "total": 115000,
  "method": "transfer",
  "method_label": "تحويل بنكي",
  "reference": "RENT-12",
  "branch": { "id": 1, "code": "B1", "name": "العليا" }
}
```

### `POST /expenses`

```json
{
  "branch_id": 1,
  "expense_date": "2026-12-16",
  "category": "إيجار",
  "description": "إيجار شهر ديسمبر",
  "amount": 100000,
  "tax": 15000,
  "method": "transfer",
  "reference": "RENT-12"
}
```

### `PUT /expenses/{id}` · `DELETE /expenses/{id}` · `GET /expenses/{id}`

---

## 4) Treasury — الخزينة والبنك

### `GET /treasury`

Query: `branch_id` · `from` · `to`

```json
{
  "data": {
    "cash": { "in": 0, "out": 0, "net": 0, "opening": 0, "closing": 0 },
    "bank": { "in": 0, "out": 0, "net": 0, "opening": 0, "closing": 0 },
    "cards": { "in": 0, "out": 0, "net": 0, "opening": 0, "closing": 0 },
    "providers": { "in": 0, "out": 0, "net": 0, "opening": 0, "closing": 0 },
    "insurer_receipts": 0,
    "total_net": 0,
    "opening_total": 0,
    "closing_total": 0,
    "locked_until": "",
    "entries": [],
    "provider_settlements": []
  }
}
```

ملاحظات للـ UI:

- `opening_total` / `closing_total` / `total_net` = **صندوق + بنك فقط** (التحويل بينهم لا يغيّر الإجمالي).
- `cards` = مدى/بطاقات تحت التسوية.
- `providers` = تمارا/تابي.

### سند يدوي — `POST /treasury/entries`

```json
{
  "branch_id": 1,
  "entry_date": "2026-12-16",
  "kind": "in",
  "account": "cash",
  "target_account": null,
  "amount": 50000,
  "description": "عهدة افتتاح",
  "reference": null
}
```

| Field | قيم |
|-------|-----|
| `kind` | `in` قبض · `out` صرف · `transfer` تحويل |
| `account` | `cash` · `bank` |
| `target_account` | مطلوب مع `transfer` فقط (`cash` أو `bank` ومختلف عن `account`) |

- `PUT /treasury/entries/{id}`
- `DELETE /treasury/entries/{id}`

### تسوية تمارا/تابي — `POST /treasury/provider-settlements`

```json
{
  "branch_id": 1,
  "provider": "تمارا",
  "settle_date": "2026-12-16",
  "gross": 100000,
  "fee": 5000,
  "fee_tax": 750,
  "reference": "TAM-1"
}
```

- `provider`: `tamara` | `tabby` أو `تمارا` | `تابي`
- صافي للبنك = `gross - fee - fee_tax`

### إلغاء تسوية — `POST /treasury/provider-settlements/{id}/void`

```json
{ "reason": "خطأ في المبلغ" }
```

### قفل الفترة — `POST /treasury/period-lock`

صلاحية: `settings.manage`

```json
{ "date": "2026-12-16" }
```

بعد القفل: أي سند/مصروف/قيد بتاريخ ≤ `locked_until` يترفض بـ 422.

---

## 5) Journal — قيود اليومية

### `GET /journal`

Query: `branch_id` · `from` · `to`

```json
{
  "data": {
    "entries": [ /* JournalEntry */ ],
    "accounts": [ /* LedgerAccount with balances */ ],
    "locked_until": ""
  }
}
```

### دليل الحسابات — `GET /journal/accounts`

يُزرع تلقائياً (~30 حساب) أول استخدام: أصول، خصوم، ملكية، إيرادات، مصروفات + صندوق/مدى/بنك/عهد/ضريبة…

```json
{
  "id": 1,
  "code": "1110",
  "name": "الصندوق النقدي",
  "type": "asset",
  "parent_code": "11",
  "treasury": "cash",
  "role": null,
  "active": true,
  "group": false,
  "journal_balance": 0,
  "operational": 0,
  "balance": 0
}
```

- `type`: `asset` | `liability` | `equity` | `revenue` | `expense`
- `treasury`: `cash` | `bank` | null
- `role`: `card_mada` | `card_visa` | `custody` | `vat_input` | `vat_output` | `salaries_payable` | null
- `group: true` = حساب تجميعي (مش للقيود مباشرة)

### `POST /journal/accounts`

```json
{
  "code": "5160",
  "name": "مصروف تسويق",
  "type": "expense",
  "parent_code": "5",
  "treasury": null,
  "role": null,
  "active": "1"
}
```

### `PUT /journal/accounts/{id}`

### كشف حساب — `GET /journal/ledger`

Query مطلوب: `account_id`  
اختياري: `from` · `to` · `branch_id`

```json
{
  "data": {
    "account": { },
    "opening": 0,
    "closing": 15000,
    "lines": [
      {
        "entry_id": 1,
        "number": "JE-0001",
        "entry_date": "2026-12-16",
        "notes": "مصروف نثري",
        "description": "قرطاسية",
        "debit": 15000,
        "credit": 0,
        "balance": 15000
      }
    ],
    "accounts": []
  }
}
```

### قيد جديد — `POST /journal/entries`

لازم مجموع المدين = مجموع الدائن، وحدّ أدنى سطرين، على حسابات leaf نشطة.

```json
{
  "branch_id": 1,
  "entry_date": "2026-12-16",
  "notes": "مصروف نثري",
  "lines": [
    {
      "account_id": 25,
      "debit": 15000,
      "credit": 0,
      "description": "قرطاسية",
      "employee": null,
      "branch_id": null
    },
    {
      "account_id": 3,
      "debit": 0,
      "credit": 15000
    }
  ]
}
```

الرد: رقم مثل `JE-0001`، حالة مرحّل (`voided: false`).

### `GET /journal/entries/{id}`

### إلغاء قيد — `POST /journal/entries/{id}/void`

```json
{ "reason": "قيد خاطئ" }
```

---

## ربط الشاشات ↔ الـ API (React)

| شاشة Live / Route | API |
|-------------------|-----|
| `/purchases` | Purchases |
| `/reports` (+ tabs) | `GET /reports/{tab}` |
| `/profits` | `GET /reports/profits` |
| `/expenses` | Expenses |
| `/treasury` | Treasury |
| `/journal` (قيود / كشف / دليل) | Journal |

---

## أخطاء شائعة

| Status | معنى |
|--------|------|
| `401` | توكن ناقص/منتهي |
| `403` | مفيش صلاحية |
| `404` | مورد مش تبع المشترك |
| `422` | validation (فرع غلط، قيد غير متوازن، فترة مقفولة، …) |

حقل الأخطاء غالباً:

```json
{
  "message": "...",
  "errors": {
    "lines": ["Journal entry debits and credits must balance."]
  }
}
```

---

## Postman

مجموعة جاهزة: `postman/collections/project-api-v1.postman_collection.json`  
Environment محلي: `postman/environments/local.postman_environment.json`
