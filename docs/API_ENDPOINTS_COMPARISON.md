# جدول مقارنة شامل - API Endpoints vs التنفيذ الفعلي

## OpticFlow Frontend - Finance Modules

**تاريخ الفحص:** ${new Date().toLocaleDateString('ar-SA')}

---

## 📋 مفتاح الرموز

| الرمز | المعنى |
|-------|---------|
| ✅ | مربوط ويعمل بشكل صحيح |
| ⚠️ | موجود لكن ناقص أو جزئي |
| ❌ | غير مربوط بالكامل |
| 🔴 | أولوية حرجة |
| 🟡 | أولوية عالية |
| 🟢 | أولوية متوسطة |

---

## 1️⃣ Purchases APIs - المشتريات

### الجدول الشامل

| # | Method | Endpoint | الوصف | Query Params | Request Body | Response | الحالة | Service | Hook | UI Component | الأولوية |
|---|--------|----------|-------|-------------|-------------|----------|--------|---------|------|--------------|----------|
| 1 | GET | `/purchases` | قائمة المشتريات + KPIs | `status`, `branch_id`, `q`, `per_page` | - | `purchases[]`, `kpis`, `meta` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 2 | POST | `/purchases` | إنشاء فاتورة شراء | - | `status`, `supplier_id`, `branch_id`, `lines[]`, `payment?` | `purchase` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 3 | GET | `/purchases/{id}` | تفاصيل فاتورة | - | - | `purchase`, `lines[]`, `payments[]` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 4 | PUT | `/purchases/{id}` | تعديل فاتورة | - | نفس POST | `purchase` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 5 | DELETE | `/purchases/{id}` | حذف فاتورة | - | - | `message` | ❌ | ❌ | ❌ | ❌ | 🟢 |
| 6 | POST | `/purchases/{id}/post` | ترحيل للمخزون | - | - | `purchase`, `message` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 7 | POST | `/purchases/{id}/payments` | إضافة دفعة | - | `amount`, `method`, `reference?` | `payment`, `purchase` | ❌ | ❌ | ❌ | ❌ | 🔴 |

### التفاصيل الفنية

#### Request Body لـ POST/PUT
```typescript
{
  status: "draft" | "posted",
  supplier_id: number,
  branch_id: number,
  supplier_invoice_no: string,
  invoice_date: "YYYY-MM-DD",
  due_date: "YYYY-MM-DD",
  tax_rate: 15,
  price_mode: "exclusive" | "inclusive",
  discount: number, // هللات
  note: string | null,
  lines: [
    {
      product_id: number,
      qty: number,
      unit_cost: number // هللات
    }
  ],
  payment?: {
    amount: number, // هللات
    method: "cash" | "transfer",
    reference: string | null
  }
}
```

#### Response KPIs
```typescript
{
  month_subtotal: number,      // هللات
  month_vat: number,           // هللات
  due_to_suppliers: number,    // هللات
  unpaid_count: number,
  nearest_due: "YYYY-MM-DD" | null
}
```

### الملفات المطلوبة

```
Services:
❌ src/admin/services/purchases.service.ts

Hooks:
❌ src/admin/hooks/usePurchases.ts

Pages:
❌ src/admin/pages/purchases/PurchasesPage.tsx
❌ src/admin/pages/purchases/PurchaseNewPage.tsx
❌ src/admin/pages/purchases/PurchaseDetailPage.tsx
❌ src/admin/pages/purchases/PurchaseEditPage.tsx

Components:
❌ PurchasesList.tsx
❌ PurchaseKPIs.tsx
❌ PurchaseForm.tsx
❌ PurchaseLines.tsx
❌ PaymentModal.tsx
❌ SupplierSelect.tsx (ربط مع Suppliers API ✅)
❌ ProductSelect.tsx (ربط مع Inventory API ✅)
```

### Dependencies
```
✅ Suppliers API (موجود)
✅ Inventory/Products API (موجود)
✅ Branches API (موجود)
❌ Treasury API (للدفعات)
```

---

## 2️⃣ Reports APIs - التقارير

### الجدول الشامل

| # | Method | Endpoint | التبويب | Query Params | Response Keys | الحالة | Service | Hook | Tab Component | الأولوية |
|---|--------|----------|---------|-------------|--------------|--------|---------|------|---------------|----------|
| 1 | GET | `/reports/sales` | المبيعات | `preset`, `from`, `to`, `branch_id` | `kpis`, `by_category`, `top_products` | ✅ | ✅ | ✅ | ✅ SalesTab.tsx | 🔴 |
| 2 | GET | `/reports/vat` | الضريبة | `preset`, `from`, `to`, `branch_id` | `summary[]`, `note` | ✅ | ✅ | ✅ | ✅ VATTab.tsx | 🔴 |
| 3 | GET | `/reports/staff` | الموظفين | `preset`, `from`, `to`, `branch_id` | `staff[]` | ✅ | ✅ | ✅ | ✅ StaffTab.tsx | 🔴 |
| 4 | GET | `/reports/stock` | المخزون | `preset`, `from`, `to`, `branch_id` | `kpis`, `low_stock[]`, `dead_stock[]` | ✅ | ✅ | ✅ | ✅ StockTab.tsx | 🔴 |
| 5 | GET | `/reports/branches` | الفروع | `preset`, `from`, `to` | `branches[]`, `comparison` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 6 | GET | `/reports/payments` | طرق الدفع | `preset`, `from`, `to`, `branch_id` | `by_method[]`, `chart_data` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 7 | GET | `/reports/products` | الأصناف | `preset`, `from`, `to`, `branch_id` | `products[]`, `top_movers` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 8 | GET | `/reports/categories` | الفئات | `preset`, `from`, `to`, `branch_id` | `categories[]`, `chart_data` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 9 | GET | `/reports/insurance` | التأمين | `preset`, `from`, `to`, `branch_id` | `claims[]`, `by_insurer[]` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 10 | GET | `/reports/movements` | حركة المخزون | `preset`, `from`, `to`, `branch_id` | `movements[]`, `summary` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 11 | GET | `/reports/as_of` | جرد بتاريخ | `date`, `branch_id` | `products[]`, `valuation` | ❌ | ❌ | ❌ | ❌ | 🟢 |
| 12 | GET | `/reports/orders` | الطلبات | `preset`, `from`, `to`, `branch_id` | `orders[]`, `kpis` | ❌ | ❌ | ❌ | ❌ | 🟢 |
| 13 | GET | `/reports/profits` | 🔴 الأرباح | `preset`, `from`, `to`, `branch_id` | `sales`, `cost`, `profit`, `net_profit`, `by_category[]` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 14 | GET | `/reports/costs` | التكلفة | `preset`, `from`, `to`, `branch_id` | نفس `/reports/profits` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 15 | POST | `/reports/export` | تصدير | - | `type`, `preset`, `from`, `to`, `branch_id` | ⚠️ | ⚠️ | ⚠️ | ⚠️ | 🟡 |

### Query Parameters المشتركة

```typescript
preset?: "today" | "yesterday" | "7d" | "week" | "month" 
       | "lastMonth" | "quarter" | "lastQuarter" | "year" | "custom"
from?: "YYYY-MM-DD"  // مع preset=custom
to?: "YYYY-MM-DD"    // مع preset=custom
branch_id?: number   // اختياري
```

### Response المشترك

```typescript
{
  data: {
    tab: string,
    period: {
      preset: string,
      from: string,
      to: string,
      label: string,
      previous_from: string,
      previous_to: string
    },
    branch_ids: number[] | null,
    currency: "SAR",
    amounts_unit: "halalas",
    // ... بيانات التبويب
  }
}
```

### Profits Report Response (المفقود 🔴)

```typescript
{
  data: {
    // المؤشرات الرئيسية
    sales: number,                    // هللات
    cost: number,                     // هللات
    damaged_cost: number,             // هللات
    profit: number,                   // هللات
    operating_expenses: number,       // هللات
    expenses_tax: number,             // هللات
    insurer_writeoffs: number,        // هللات
    inventory_adjustments: number,    // هللات
    journal_expenses: number,         // هللات
    journal_income: number,           // هللات
    net_profit: number,               // هللات
    
    // الحالة
    complete_profit: boolean,
    unknown_lines: number,
    unknown_stock: number,
    inventory_value: number,
    
    // التفاصيل
    kpis: {...},
    breakdown: {...},
    by_category: [
      {
        category_id: number,
        category_name: string,
        sales: number,
        cost: number,
        profit: number,
        margin_pct: number
      }
    ],
    top_products: [
      {
        sku: string,
        name: string,
        qty: number,
        sales: number,
        cost: number,
        profit: number,
        margin_pct: number
      }
    ],
    lines: []
  }
}
```

### الملفات الموجودة

```typescript
Services:
✅ src/admin/services/reports.service.ts (جزئي - 4/15 methods)

Hooks:
✅ src/admin/hooks/useReports.ts (جزئي - 4/15 hooks)

Pages:
✅ src/admin/pages/reports/ReportsPage.tsx

Tabs (4/13):
✅ src/admin/pages/reports/components/tabs/SalesTab.tsx
✅ src/admin/pages/reports/components/tabs/VATTab.tsx
✅ src/admin/pages/reports/components/tabs/StaffTab.tsx
✅ src/admin/pages/reports/components/tabs/StockTab.tsx

Helpers:
✅ src/admin/pages/reports/helpers/csvExport.ts (جزئي)
✅ src/admin/pages/reports/helpers/formatters.ts
   - formatAmount() ✅ (هللات → ريال)
   - toRiyals() ✅

Components:
✅ Money.tsx (يستخدم formatAmount بشكل صحيح)
✅ KpiCard.tsx
✅ TableCard.tsx
```

### الملفات المطلوبة (9 تبويبات)

```
Tabs:
❌ ProfitsTab.tsx      🔴
❌ BranchesTab.tsx     🟡
❌ PaymentsTab.tsx     🟡
❌ ProductsTab.tsx     🟡
❌ CategoriesTab.tsx   🟡
❌ InsuranceTab.tsx    🟡
❌ MovementsTab.tsx    🟡
❌ AsOfTab.tsx         🟢
❌ OrdersTab.tsx       🟢

Updates Needed:
📝 reports.service.ts (إضافة 9 methods + types)
📝 useReports.ts (إضافة 9 hooks)
📝 report.types.ts (تحديث Tab type)
📝 csvExport.ts (إضافة 9 exporters)
📝 ReportsPage.tsx (إضافة 9 tabs في render)
📝 ReportsTabs.tsx (تحديث TABS array)
```

---

## 3️⃣ Expenses APIs - المصاريف

### الجدول الشامل

| # | Method | Endpoint | الوصف | Query Params | Request Body | Response | الحالة | Service | Hook | UI Component | الأولوية |
|---|--------|----------|-------|-------------|-------------|----------|--------|---------|------|--------------|----------|
| 1 | GET | `/expenses/categories` | قائمة الفئات | - | - | `categories[]` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 2 | GET | `/expenses` | قائمة المصاريف | `branch_id`, `category`, `from`, `to`, `per_page` | - | `expenses[]`, `locked_until`, `total_net`, `by_category[]` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 3 | GET | `/expenses/{id}` | تفاصيل مصروف | - | - | `expense` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 4 | POST | `/expenses` | مصروف جديد | - | `branch_id`, `expense_date`, `category`, `description`, `amount`, `tax`, `method`, `reference?` | `expense` | ❌ | ❌ | ❌ | 🔴 |
| 5 | PUT | `/expenses/{id}` | تعديل مصروف | - | نفس POST | `expense` | ❌ | ❌ | ❌ | 🟡 |
| 6 | DELETE | `/expenses/{id}` | حذف مصروف | - | - | `message` | ❌ | ❌ | ❌ | 🟡 |

### الفئات المتاحة

```typescript
const CATEGORIES = {
  rent: "إيجار",
  salaries: "رواتب",
  utilities: "كهرباء ومياه",
  maintenance: "صيانة",
  marketing: "تسويق",
  supplies: "مستلزمات",
  other: "أخرى"
};

const PAYMENT_METHODS = {
  cash: "نقداً",
  card: "بطاقة",
  transfer: "تحويل بنكي"
};
```

### Request Body

```typescript
{
  branch_id: number,
  expense_date: "YYYY-MM-DD",
  category: "rent" | "salaries" | "utilities" | "maintenance" 
           | "marketing" | "supplies" | "other",
  description: string,
  amount: number,      // هللات (صافي)
  tax: number,         // هللات (الضريبة)
  method: "cash" | "card" | "transfer",
  reference?: string
}
```

### Response - List

```typescript
{
  data: {
    expenses: Expense[],
    locked_until: "YYYY-MM-DD" | "",
    total_net: number,      // هللات
    total_tax: number,      // هللات
    total_gross: number,    // هللات
    by_category: [
      {
        category: string,
        category_key: string,
        count: number,
        net: number,
        tax: number,
        total: number
      }
    ]
  },
  meta: { current_page, per_page, total, last_page }
}
```

### Expense Object

```typescript
{
  id: number,
  branch_id: number,
  expense_date: "YYYY-MM-DD",
  category: string,
  category_label: string,
  description: string,
  amount: number,         // هللات
  tax: number,           // هللات
  total: number,         // هللات
  method: string,
  method_label: string,
  reference: string | null,
  branch: {
    id: number,
    code: string,
    name: string
  }
}
```

### الملفات المطلوبة

```
Services:
❌ src/admin/services/expenses.service.ts

Hooks:
❌ src/admin/hooks/useExpenses.ts

Pages:
❌ src/admin/pages/expenses/ExpensesPage.tsx

Components:
❌ ExpensesHeader.tsx
❌ ExpensesList.tsx
❌ ExpensesStats.tsx
❌ ExpenseModal.tsx
❌ ExpenseForm.tsx
❌ CategoryFilter.tsx
❌ DateRangeFilter.tsx
```

### Dependencies
```
✅ Branches API (موجود)
⚠️ locked_until (يحتاج Treasury API)
```

---

## 4️⃣ Treasury APIs - الخزينة

### الجدول الشامل

| # | Method | Endpoint | الوصف | Query/Body Params | Response | الحالة | Service | Hook | UI Component | الأولوية |
|---|--------|----------|-------|------------------|----------|--------|---------|------|--------------|----------|
| 1 | GET | `/treasury` | ملخص الحركة | `branch_id`, `from`, `to` | `cash`, `bank`, `cards`, `providers`, `entries[]` | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 2 | POST | `/treasury/entries` | سند جديد | - | `branch_id`, `entry_date`, `kind`, `account`, `amount`, ... | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 3 | PUT | `/treasury/entries/{id}` | تعديل سند | - | نفس POST | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 4 | DELETE | `/treasury/entries/{id}` | حذف سند | - | - | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 5 | POST | `/treasury/provider-settlements` | تسوية مزود | - | `branch_id`, `provider`, `settle_date`, `gross`, `fee`, ... | ❌ | ❌ | ❌ | ❌ | 🔴 |
| 6 | POST | `/treasury/provider-settlements/{id}/void` | إلغاء تسوية | - | `reason` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 7 | POST | `/treasury/period-lock` | قفل الفترة | - | `date` | ❌ | ❌ | ❌ | ❌ | 🔴 |

### Request Body - Entry

```typescript
{
  branch_id: number,
  entry_date: "YYYY-MM-DD",
  kind: "in" | "out" | "transfer",
  account: "cash" | "bank",
  target_account?: "cash" | "bank",  // مع transfer فقط
  amount: number,                     // هللات
  description: string,
  reference?: string
}
```

### Request Body - Settlement

```typescript
{
  branch_id: number,
  provider: "tamara" | "tabby" | "تمارا" | "تابي",
  settle_date: "YYYY-MM-DD",
  gross: number,      // هللات (المبلغ الإجمالي)
  fee: number,        // هللات (العمولة)
  fee_tax: number,    // هللات (ضريبة العمولة)
  reference?: string
}

// صافي للبنك = gross - fee - fee_tax
```

### Response - Summary

```typescript
{
  data: {
    cash: {
      in: number,
      out: number,
      net: number,
      opening: number,
      closing: number
    },
    bank: {
      in: number,
      out: number,
      net: number,
      opening: number,
      closing: number
    },
    cards: {
      in: number,
      out: number,
      net: number,
      opening: number,
      closing: number
    },
    providers: {
      in: number,
      out: number,
      net: number,
      opening: number,
      closing: number
    },
    insurer_receipts: number,
    total_net: number,          // صندوق + بنك فقط
    opening_total: number,      // صندوق + بنك فقط
    closing_total: number,      // صندوق + بنك فقط
    locked_until: "YYYY-MM-DD" | "",
    entries: TreasuryEntry[],
    provider_settlements: Settlement[]
  }
}
```

### ملاحظات مهمة

```
⚠️ opening_total / closing_total / total_net = صندوق + بنك فقط
⚠️ cards = مدى/بطاقات تحت التسوية
⚠️ providers = تمارا/تابي
⚠️ التحويل بين cash و bank لا يغيّر الإجمالي
⚠️ locked_until يؤثر على جميع الأقسام المالية
```

### الملفات المطلوبة

```
Services:
❌ src/admin/services/treasury.service.ts

Hooks:
❌ src/admin/hooks/useTreasury.ts

Pages:
❌ src/admin/pages/treasury/TreasuryPage.tsx

Components:
❌ TreasuryHeader.tsx
❌ TreasurySummary.tsx
❌ CashCard.tsx
❌ BankCard.tsx
❌ EntriesList.tsx
❌ EntryModal.tsx
❌ SettlementModal.tsx
❌ PeriodLockModal.tsx
❌ TransferModal.tsx
```

### Dependencies
```
✅ Branches API (موجود)
⚠️ Invoices API (للاستلامات)
⚠️ Expenses API (للمدفوعات)
⚠️ Purchases API (للمدفوعات)
⚠️ Settings (صلاحية settings.manage لقفل الفترة)
```

---

## 5️⃣ Journal APIs - قيود اليومية

### الجدول الشامل

| # | Method | Endpoint | الوصف | Query/Body Params | Response | الحالة | Service | Hook | UI Component | الأولوية |
|---|--------|----------|-------|------------------|----------|--------|---------|------|--------------|----------|
| 1 | GET | `/journal` | قائمة القيود | `branch_id`, `from`, `to` | `entries[]`, `accounts[]`, `locked_until` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 2 | GET | `/journal/accounts` | دليل الحسابات | - | `accounts[]` (~30 حساب) | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 3 | POST | `/journal/accounts` | حساب جديد | - | `code`, `name`, `type`, `parent_code`, ... | ❌ | ❌ | ❌ | ❌ | 🟢 |
| 4 | PUT | `/journal/accounts/{id}` | تعديل حساب | - | نفس POST | ❌ | ❌ | ❌ | ❌ | 🟢 |
| 5 | GET | `/journal/ledger` | كشف حساب | `account_id`, `from?`, `to?`, `branch_id?` | `account`, `opening`, `closing`, `lines[]` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 6 | POST | `/journal/entries` | قيد جديد | - | `branch_id`, `entry_date`, `notes`, `lines[]` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 7 | GET | `/journal/entries/{id}` | تفاصيل قيد | - | `entry`, `lines[]` | ❌ | ❌ | ❌ | ❌ | 🟡 |
| 8 | POST | `/journal/entries/{id}/void` | إلغاء قيد | - | `reason` | ❌ | ❌ | ❌ | ❌ | 🟡 |

### Request Body - New Entry

```typescript
{
  branch_id: number,
  entry_date: "YYYY-MM-DD",
  notes: string,
  lines: [
    {
      account_id: number,
      debit: number,          // هللات
      credit: number,         // هللات
      description?: string,
      employee?: string,
      branch_id?: number
    }
  ]
}

// Validation:
// - مجموع المدين = مجموع الدائن
// - حد أدنى سطرين
// - حسابات leaf نشطة فقط
```

### Account Object

```typescript
{
  id: number,
  code: string,              // "1110", "5160", ...
  name: string,
  type: "asset" | "liability" | "equity" | "revenue" | "expense",
  parent_code: string | null,
  treasury: "cash" | "bank" | null,
  role: "card_mada" | "card_visa" | "custody" | "vat_input" 
      | "vat_output" | "salaries_payable" | null,
  active: boolean,
  group: boolean,           // true = تجميعي (لا يقبل قيود)
  journal_balance: number,
  operational: number,
  balance: number
}
```

### Account Types

```typescript
const ACCOUNT_TYPES = {
  asset: "أصول",
  liability: "خصوم",
  equity: "ملكية",
  revenue: "إيرادات",
  expense: "مصروفات"
};

const TREASURY_ROLES = {
  cash: "الصندوق",
  bank: "البنك"
};

const SPECIAL_ROLES = {
  card_mada: "مدى",
  card_visa: "فيزا/ماستر",
  custody: "عهد الموظفين",
  vat_input: "ضريبة المدخلات",
  vat_output: "ضريبة المخرجات",
  salaries_payable: "رواتب مستحقة"
};
```

### Response - Ledger

```typescript
{
  data: {
    account: Account,
    opening: number,
    closing: number,
    lines: [
      {
        entry_id: number,
        number: string,         // "JE-0001"
        entry_date: "YYYY-MM-DD",
        notes: string,
        description: string,
        debit: number,
        credit: number,
        balance: number         // رصيد تراكمي
      }
    ],
    accounts: Account[]
  }
}
```

### الملفات المطلوبة

```
Services:
❌ src/admin/services/journal.service.ts

Hooks:
❌ src/admin/hooks/useJournal.ts

Pages:
❌ src/admin/pages/journal/JournalPage.tsx
❌ src/admin/pages/journal/JournalNewPage.tsx
❌ src/admin/pages/journal/JournalDetailPage.tsx
❌ src/admin/pages/journal/AccountsPage.tsx
❌ src/admin/pages/journal/LedgerPage.tsx

Components:
❌ EntriesList.tsx
❌ EntryForm.tsx
❌ EntryLines.tsx
❌ AccountsTree.tsx
❌ AccountModal.tsx
❌ LedgerTable.tsx
❌ BalanceChecker.tsx
```

### Dependencies
```
✅ Branches API (موجود)
⚠️ locked_until (يحتاج Treasury API)
⚠️ القيود التلقائية من Invoices, Purchases, Expenses, Treasury
```

### ملاحظات مهمة

```
⚠️ دليل الحسابات يُزرع تلقائياً (~30 حساب) أول استخدام
⚠️ الحسابات التجميعية (group: true) لا تقبل قيود مباشرة
⚠️ يحتاج validation قوي للتوازن (مدين = دائن)
🟢 أولوية متوسطة - محاسبة متقدمة (ليس ضرورياً للتشغيل الأساسي)
```

---

## 📊 ملخص إجمالي

### حسب القسم

| القسم | Total APIs | مربوطة | غير مربوطة | نسبة الاكتمال |
|-------|-----------|---------|------------|---------------|
| **Purchases** | 7 | 0 | 7 | 0% |
| **Reports** | 15 | 4 | 11 | 26.7% |
| **Expenses** | 6 | 0 | 6 | 0% |
| **Treasury** | 7 | 0 | 7 | 0% |
| **Journal** | 8 | 0 | 8 | 0% |
| **المجموع** | **43** | **4** | **39** | **9.3%** |

### حسب الأولوية

| الأولوية | عدد APIs | مربوطة | غير مربوطة |
|---------|---------|---------|------------|
| 🔴 Critical | 20 | 4 | 16 |
| 🟡 High | 13 | 0 | 13 |
| 🟢 Medium | 10 | 0 | 10 |
| **المجموع** | **43** | **4** | **39** |

### حسب نوع الملف

| النوع | مطلوب | موجود | ناقص |
|-------|-------|-------|------|
| **Services** | 6 | 1 (جزئي) | 5 |
| **Hooks** | 6 | 1 (جزئي) | 5 |
| **Pages** | 15 | 1 | 14 |
| **Components** | 60-80 | 10 | 50-70 |
| **المجموع** | **~90** | **~13** | **~77** |

---

## ✅ الخطوات التالية

### المرحلة 1 (أسبوع واحد)
1. ✨ Purchases Module (يومان)
2. ✨ Expenses Module (يوم)
3. ✨ Profits Report Tab (يوم)
4. ✨ Treasury Module (يومان)

### المرحلة 2 (3-4 أيام)
5. ✨ Reports - 8 تبويبات مفقودة

### المرحلة 3 (اختياري)
6. ✨ Journal Module (3-4 أيام)

---

**انتهى جدول المقارنة الشامل**
