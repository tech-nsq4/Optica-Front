# Checklist تنفيذ ربط APIs المالية
## OpticFlow Frontend - Finance Modules

**📅 تاريخ البدء:** ___________  
**👤 المطور:** ___________  
**⏰ الوقت المتوقع:** 10-14 يوم عمل

---

## 🎯 المرحلة 1: الأساسيات المالية (5 أيام)

### 📦 يوم 1-2: Purchases Module

#### ✅ Service Layer
- [ ] إنشاء `src/admin/services/purchases.service.ts`
  - [ ] تعريف Types:
    - [ ] `PurchaseInvoice`
    - [ ] `PurchaseInvoiceResponse`
    - [ ] `PurchasesListResponse`
    - [ ] `CreatePurchasePayload`
    - [ ] `UpdatePurchasePayload`
    - [ ] `PaymentPayload`
  - [ ] تنفيذ Methods:
    - [ ] `list(params)` → GET `/purchases`
    - [ ] `get(id)` → GET `/purchases/{id}`
    - [ ] `create(payload)` → POST `/purchases`
    - [ ] `update(id, payload)` → PUT `/purchases/{id}`
    - [ ] `delete(id)` → DELETE `/purchases/{id}`
    - [ ] `post(id)` → POST `/purchases/{id}/post`
    - [ ] `addPayment(id, payload)` → POST `/purchases/{id}/payments`

#### ✅ Hooks Layer
- [ ] إنشاء `src/admin/hooks/usePurchases.ts`
  - [ ] `usePurchases(params)` - قائمة المشتريات
  - [ ] `usePurchase(id)` - تفاصيل فاتورة
  - [ ] `useCreatePurchase()` - إنشاء فاتورة
  - [ ] `useUpdatePurchase()` - تعديل فاتورة
  - [ ] `useDeletePurchase()` - حذف فاتورة
  - [ ] `usePostPurchase()` - ترحيل
  - [ ] `useAddPayment()` - إضافة دفعة

#### ✅ Pages Layer
- [ ] إنشاء مجلد `src/admin/pages/purchases/`

**PurchasesPage.tsx**
- [ ] إنشاء الملف
- [ ] استدعاء `usePurchases()`
- [ ] عرض KPIs (month_subtotal, month_vat, due_to_suppliers, unpaid_count)
- [ ] فلترة حسب Status (draft, unpaid, partial, paid, posted, void)
- [ ] فلترة حسب Branch
- [ ] بحث (q)
- [ ] Pagination

**PurchaseNewPage.tsx**
- [ ] إنشاء الملف
- [ ] Form لإنشاء فاتورة
- [ ] اختيار Supplier (ربط مع `useSuppliers()`)
- [ ] اختيار Branch
- [ ] إضافة أسطر المنتجات (Product Selection)
- [ ] حساب الإجمالي والضريبة
- [ ] خيار Draft/Posted
- [ ] خيار إضافة دفعة مباشرة
- [ ] Validation
- [ ] Submit → `useCreatePurchase()`

**PurchaseDetailPage.tsx**
- [ ] إنشاء الملف
- [ ] استدعاء `usePurchase(id)`
- [ ] عرض معلومات الفاتورة
- [ ] عرض Lines
- [ ] عرض Payments
- [ ] زر Post (إن كانت Draft)
- [ ] زر Add Payment
- [ ] زر Edit/Delete

**PurchaseEditPage.tsx**
- [ ] إنشاء الملف
- [ ] Form لتعديل فاتورة
- [ ] نفس حقول New
- [ ] Submit → `useUpdatePurchase()`

#### ✅ Components
- [ ] إنشاء مجلد `src/admin/pages/purchases/components/`
  - [ ] `PurchasesList.tsx` - جدول المشتريات
  - [ ] `PurchaseKPIs.tsx` - عرض المؤشرات
  - [ ] `PurchaseForm.tsx` - نموذج الفاتورة
  - [ ] `PurchaseLines.tsx` - أسطر المنتجات
  - [ ] `ProductLineItem.tsx` - سطر منتج واحد
  - [ ] `PaymentModal.tsx` - modal لإضافة دفعة
  - [ ] `SupplierSelect.tsx` - اختيار مورد
  - [ ] `ProductSelect.tsx` - اختيار منتج
  - [ ] `StatusBadge.tsx` - عرض الحالة
  - [ ] `PurchaseFilters.tsx` - فلاتر

#### ✅ Routes
- [ ] تعديل `src/admin/routes/index.tsx`
  - [ ] استيراد الصفحات
  - [ ] تغيير `/admin/purchases` من `ComingSoonPage` إلى `PurchasesPage`
  - [ ] إضافة `/admin/purchases/new` → `PurchaseNewPage`
  - [ ] إضافة `/admin/purchases/:id` → `PurchaseDetailPage`
  - [ ] إضافة `/admin/purchases/:id/edit` → `PurchaseEditPage`

#### ✅ Testing
- [ ] اختبار قائمة المشتريات
- [ ] اختبار الفلاتر
- [ ] اختبار إنشاء فاتورة Draft
- [ ] اختبار إنشاء فاتورة Posted
- [ ] اختبار Post للمخزون
- [ ] اختبار إضافة دفعة
- [ ] اختبار تعديل فاتورة
- [ ] اختبار حذف فاتورة

---

### 💰 يوم 3: Expenses Module

#### ✅ Service Layer
- [ ] إنشاء `src/admin/services/expenses.service.ts`
  - [ ] تعريف Types:
    - [ ] `Expense`
    - [ ] `ExpenseCategory`
    - [ ] `ExpensesListResponse`
    - [ ] `ExpenseResponse`
    - [ ] `CreateExpensePayload`
    - [ ] `UpdateExpensePayload`
  - [ ] تنفيذ Methods:
    - [ ] `getCategories()` → GET `/expenses/categories`
    - [ ] `list(params)` → GET `/expenses`
    - [ ] `get(id)` → GET `/expenses/{id}`
    - [ ] `create(payload)` → POST `/expenses`
    - [ ] `update(id, payload)` → PUT `/expenses/{id}`
    - [ ] `delete(id)` → DELETE `/expenses/{id}`

#### ✅ Hooks Layer
- [ ] إنشاء `src/admin/hooks/useExpenses.ts`
  - [ ] `useExpenseCategories()` - قائمة الفئات
  - [ ] `useExpenses(params)` - قائمة المصاريف
  - [ ] `useExpense(id)` - تفاصيل مصروف
  - [ ] `useCreateExpense()` - إنشاء مصروف
  - [ ] `useUpdateExpense()` - تعديل مصروف
  - [ ] `useDeleteExpense()` - حذف مصروف

#### ✅ Pages Layer
- [ ] إنشاء مجلد `src/admin/pages/expenses/`

**ExpensesPage.tsx**
- [ ] إنشاء الملف
- [ ] استدعاء `useExpenses()`
- [ ] عرض الإحصائيات (total_net, total_tax, total_gross)
- [ ] عرض by_category[]
- [ ] فلترة حسب Category
- [ ] فلترة حسب Branch
- [ ] فلترة حسب Date Range
- [ ] جدول المصاريف
- [ ] زر Add Expense
- [ ] Edit/Delete Actions
- [ ] عرض `locked_until` warning

#### ✅ Components
- [ ] إنشاء مجلد `src/admin/pages/expenses/components/`
  - [ ] `ExpensesHeader.tsx` - العنوان والإحصائيات
  - [ ] `ExpensesList.tsx` - جدول المصاريف
  - [ ] `ExpensesStats.tsx` - المؤشرات
  - [ ] `ExpenseModal.tsx` - modal للإضافة/التعديل
  - [ ] `ExpenseForm.tsx` - نموذج المصروف
  - [ ] `CategoryFilter.tsx` - فلتر الفئات
  - [ ] `DateRangeFilter.tsx` - فلتر التاريخ
  - [ ] `ByCategoryChart.tsx` - رسم بياني (optional)

#### ✅ Routes
- [ ] تعديل `src/admin/routes/index.tsx`
  - [ ] استيراد `ExpensesPage`
  - [ ] تغيير `/admin/expenses` من `ComingSoonPage` إلى `ExpensesPage`

#### ✅ Testing
- [ ] اختبار قائمة المصاريف
- [ ] اختبار الفلاتر (Category, Branch, Date)
- [ ] اختبار إنشاء مصروف
- [ ] اختبار تعديل مصروف
- [ ] اختبار حذف مصروف
- [ ] اختبار Validation للحقول
- [ ] اختبار locked_until error

---

### 📊 يوم 4: Profits Report Tab

#### ✅ Service Layer
- [ ] تعديل `src/admin/services/reports.service.ts`
  - [ ] إضافة Type:
    - [ ] `ProfitsReportResponse`
    - [ ] `ProfitByCategory`
    - [ ] `ProfitTopProduct`
  - [ ] إضافة Methods:
    - [ ] `profits(params)` → GET `/reports/profits`
    - [ ] `costs(params)` → نفس profits

#### ✅ Hooks Layer
- [ ] تعديل `src/admin/hooks/useReports.ts`
  - [ ] إضافة `useProfitsReport(params)`

#### ✅ Tab Component
- [ ] إنشاء `src/admin/pages/reports/components/tabs/ProfitsTab.tsx`
  - [ ] استدعاء `useProfitsReport()`
  - [ ] عرض KPIs الرئيسية:
    - [ ] Sales (المبيعات)
    - [ ] Cost (التكلفة)
    - [ ] Profit (إجمالي الربح)
    - [ ] Operating Expenses (المصاريف التشغيلية)
    - [ ] Net Profit (صافي الربح)
  - [ ] عرض by_category[] (ربح حسب الفئة)
  - [ ] عرض top_products[] (أعلى منتجات ربحية)
  - [ ] عرض Warnings:
    - [ ] `complete_profit === false`
    - [ ] `unknown_lines > 0`
    - [ ] `unknown_stock > 0`
  - [ ] تسجيل CSV Exporter

#### ✅ CSV Export
- [ ] تعديل `src/admin/pages/reports/helpers/csvExport.ts`
  - [ ] إضافة `profitsCsv()` function

#### ✅ Types Update
- [ ] تعديل `src/admin/pages/reports/types/report.types.ts`
  - [ ] إضافة `"profits"` للـ Tab type
  - [ ] إضافة profits في TABS array

#### ✅ UI Integration
- [ ] تعديل `src/admin/pages/reports/ReportsPage.tsx`
  - [ ] إضافة `{activeTab === "profits" && <ProfitsTab />}`
- [ ] تعديل `src/admin/pages/reports/components/ReportsTabs.tsx`
  - [ ] التأكد من إضافة profits في TABS

#### ✅ Testing
- [ ] اختبار عرض البيانات
- [ ] اختبار KPIs
- [ ] اختبار by_category
- [ ] اختبار top_products
- [ ] اختبار CSV Export
- [ ] اختبار Warnings
- [ ] اختبار Date Filters

---

### 🏦 يوم 5: Treasury Module

#### ✅ Service Layer
- [ ] إنشاء `src/admin/services/treasury.service.ts`
  - [ ] تعريف Types:
    - [ ] `TreasurySummary`
    - [ ] `TreasuryEntry`
    - [ ] `ProviderSettlement`
    - [ ] `CreateEntryPayload`
    - [ ] `CreateSettlementPayload`
  - [ ] تنفيذ Methods:
    - [ ] `getSummary(params)` → GET `/treasury`
    - [ ] `createEntry(payload)` → POST `/treasury/entries`
    - [ ] `updateEntry(id, payload)` → PUT `/treasury/entries/{id}`
    - [ ] `deleteEntry(id)` → DELETE `/treasury/entries/{id}`
    - [ ] `createSettlement(payload)` → POST `/treasury/provider-settlements`
    - [ ] `voidSettlement(id, reason)` → POST `/treasury/provider-settlements/{id}/void`
    - [ ] `lockPeriod(date)` → POST `/treasury/period-lock`

#### ✅ Hooks Layer
- [ ] إنشاء `src/admin/hooks/useTreasury.ts`
  - [ ] `useTreasury(params)` - الملخص
  - [ ] `useCreateEntry()` - سند جديد
  - [ ] `useUpdateEntry()` - تعديل سند
  - [ ] `useDeleteEntry()` - حذف سند
  - [ ] `useCreateSettlement()` - تسوية جديدة
  - [ ] `useVoidSettlement()` - إلغاء تسوية
  - [ ] `useLockPeriod()` - قفل الفترة

#### ✅ Pages Layer
- [ ] إنشاء مجلد `src/admin/pages/treasury/`

**TreasuryPage.tsx**
- [ ] إنشاء الملف
- [ ] استدعاء `useTreasury()`
- [ ] عرض الملخص:
  - [ ] Cash (in, out, net, opening, closing)
  - [ ] Bank (in, out, net, opening, closing)
  - [ ] Cards (in, out, net)
  - [ ] Providers (in, out, net)
  - [ ] Total (opening_total, closing_total, total_net)
- [ ] عرض entries[]
- [ ] عرض provider_settlements[]
- [ ] فلترة حسب Branch
- [ ] فلترة حسب Date Range
- [ ] زر Add Entry
- [ ] زر Add Settlement
- [ ] زر Lock Period
- [ ] عرض `locked_until`

#### ✅ Components
- [ ] إنشاء مجلد `src/admin/pages/treasury/components/`
  - [ ] `TreasuryHeader.tsx` - العنوان والأزرار
  - [ ] `TreasurySummary.tsx` - ملخص الحركة
  - [ ] `CashCard.tsx` - بطاقة الصندوق
  - [ ] `BankCard.tsx` - بطاقة البنك
  - [ ] `CardsCard.tsx` - بطاقة المدى/الفيزا
  - [ ] `ProvidersCard.tsx` - بطاقة تمارا/تابي
  - [ ] `EntriesList.tsx` - قائمة السندات
  - [ ] `EntryModal.tsx` - modal للسند
  - [ ] `EntryForm.tsx` - نموذج السند
  - [ ] `SettlementModal.tsx` - modal للتسوية
  - [ ] `SettlementForm.tsx` - نموذج التسوية
  - [ ] `PeriodLockModal.tsx` - modal قفل الفترة
  - [ ] `TransferModal.tsx` - modal للتحويل

#### ✅ Routes
- [ ] تعديل `src/admin/routes/index.tsx`
  - [ ] استيراد `TreasuryPage`
  - [ ] إضافة `/admin/treasury` → `TreasuryPage`

#### ✅ Testing
- [ ] اختبار عرض الملخص
- [ ] اختبار فلاتر Date/Branch
- [ ] اختبار إضافة سند قبض
- [ ] اختبار إضافة سند صرف
- [ ] اختبار تحويل بين صندوق وبنك
- [ ] اختبار تسوية تمارا/تابي
- [ ] اختبار إلغاء تسوية
- [ ] اختبار قفل الفترة
- [ ] اختبار Validation للحقول

---

## 📈 المرحلة 2: التقارير المتقدمة (4 أيام)

### 📊 يوم 6-7: Reports Missing Tabs (أعلى أولوية)

#### ✅ Branches Tab (مقارنة الفروع)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `BranchesReportResponse` type
  - [ ] إضافة `branches(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useBranchesReport(params)`
- [ ] إنشاء `components/tabs/BranchesTab.tsx`
  - [ ] عرض مقارنة الفروع
  - [ ] جدول الفروع
  - [ ] رسم بياني (optional)
- [ ] إضافة `branchesCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار CSV Export

---

#### ✅ Payments Tab (طرق الدفع)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `PaymentsReportResponse` type
  - [ ] إضافة `payments(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `usePaymentsReport(params)`
- [ ] إنشاء `components/tabs/PaymentsTab.tsx`
  - [ ] عرض توزيع طرق الدفع
  - [ ] رسم بياني (Pie/Donut)
  - [ ] جدول التفاصيل
- [ ] إضافة `paymentsCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار CSV Export

---

#### ✅ Products Tab (مبيعات الأصناف)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `ProductsReportResponse` type
  - [ ] إضافة `products(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useProductsReport(params)`
- [ ] إنشاء `components/tabs/ProductsTab.tsx`
  - [ ] جدول المنتجات
  - [ ] Top Movers
  - [ ] فلترة وترتيب
- [ ] إضافة `productsCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار الفلاتر
- [ ] اختبار CSV Export

---

#### ✅ Categories Tab (مبيعات الفئات)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `CategoriesReportResponse` type
  - [ ] إضافة `categories(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useCategoriesReport(params)`
- [ ] إنشاء `components/tabs/CategoriesTab.tsx`
  - [ ] عرض الفئات
  - [ ] رسم بياني
  - [ ] جدول التفاصيل
- [ ] إضافة `categoriesCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار CSV Export

---

### 📊 يوم 8-9: Reports Missing Tabs (أولوية متوسطة)

#### ✅ Insurance Tab (التأمين)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `InsuranceReportResponse` type
  - [ ] إضافة `insurance(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useInsuranceReport(params)`
- [ ] إنشاء `components/tabs/InsuranceTab.tsx`
  - [ ] عرض المطالبات
  - [ ] by_insurer[]
  - [ ] جدول Claims
- [ ] إضافة `insuranceCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار CSV Export

---

#### ✅ Movements Tab (حركة المخزون)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `MovementsReportResponse` type
  - [ ] إضافة `movements(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useMovementsReport(params)`
- [ ] إنشاء `components/tabs/MovementsTab.tsx`
  - [ ] جدول الحركات
  - [ ] الملخص
  - [ ] فلترة حسب النوع
- [ ] إضافة `movementsCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار الفلاتر
- [ ] اختبار CSV Export

---

#### ✅ Orders Tab (طلبات النظارات)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `OrdersReportResponse` type
  - [ ] إضافة `orders(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useOrdersReport(params)`
- [ ] إنشاء `components/tabs/OrdersTab.tsx`
  - [ ] عرض الطلبات
  - [ ] KPIs
  - [ ] جدول التفاصيل
- [ ] إضافة `ordersCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار CSV Export

---

#### ✅ AsOf Tab (جرد بتاريخ)
- [ ] تعديل `reports.service.ts`
  - [ ] إضافة `AsOfReportResponse` type
  - [ ] إضافة `asOf(params)` method
- [ ] تعديل `useReports.ts`
  - [ ] إضافة `useAsOfReport(params)`
- [ ] إنشاء `components/tabs/AsOfTab.tsx`
  - [ ] Date Picker
  - [ ] جدول المنتجات
  - [ ] Valuation
- [ ] إضافة `asOfCsv()` في csvExport.ts
- [ ] تحديث Types

**Testing:**
- [ ] اختبار عرض البيانات
- [ ] اختبار Date Selection
- [ ] اختبار CSV Export

---

## 🧾 المرحلة 3: المحاسبة المتقدمة (3-4 أيام) - اختياري

### 📒 يوم 10-13: Journal Module

#### ✅ Service Layer
- [ ] إنشاء `src/admin/services/journal.service.ts`
  - [ ] تعريف Types:
    - [ ] `JournalEntry`
    - [ ] `Account`
    - [ ] `LedgerLine`
    - [ ] `CreateEntryPayload`
    - [ ] `CreateAccountPayload`
  - [ ] تنفيذ Methods:
    - [ ] `listEntries(params)` → GET `/journal`
    - [ ] `getAccounts()` → GET `/journal/accounts`
    - [ ] `createAccount(payload)` → POST `/journal/accounts`
    - [ ] `updateAccount(id, payload)` → PUT `/journal/accounts/{id}`
    - [ ] `getLedger(params)` → GET `/journal/ledger`
    - [ ] `createEntry(payload)` → POST `/journal/entries`
    - [ ] `getEntry(id)` → GET `/journal/entries/{id}`
    - [ ] `voidEntry(id, reason)` → POST `/journal/entries/{id}/void`

#### ✅ Hooks Layer
- [ ] إنشاء `src/admin/hooks/useJournal.ts`
  - [ ] `useJournalEntries(params)`
  - [ ] `useAccounts()`
  - [ ] `useCreateAccount()`
  - [ ] `useUpdateAccount()`
  - [ ] `useLedger(accountId, params)`
  - [ ] `useCreateEntry()`
  - [ ] `useEntry(id)`
  - [ ] `useVoidEntry()`

#### ✅ Pages Layer
- [ ] إنشاء مجلد `src/admin/pages/journal/`

**JournalPage.tsx**
- [ ] قائمة القيود
- [ ] فلاتر Date/Branch
- [ ] زر New Entry
- [ ] Edit/Void Actions

**JournalNewPage.tsx**
- [ ] Form للقيد
- [ ] إضافة أسطر (Lines)
- [ ] حساب التوازن (مدين = دائن)
- [ ] Validation

**JournalDetailPage.tsx**
- [ ] عرض القيد
- [ ] Lines
- [ ] زر Void

**AccountsPage.tsx**
- [ ] دليل الحسابات (شجري)
- [ ] Add/Edit Account
- [ ] عرض Balances

**LedgerPage.tsx**
- [ ] كشف حساب
- [ ] اختيار Account
- [ ] فلاتر Date
- [ ] Opening/Closing

#### ✅ Components
- [ ] `EntriesList.tsx`
- [ ] `EntryForm.tsx`
- [ ] `EntryLines.tsx`
- [ ] `AccountsTree.tsx`
- [ ] `AccountModal.tsx`
- [ ] `LedgerTable.tsx`
- [ ] `BalanceChecker.tsx`
- [ ] `AccountSelect.tsx`

#### ✅ Routes
- [ ] تعديل `src/admin/routes/index.tsx`
  - [ ] `/admin/journal` → `JournalPage`
  - [ ] `/admin/journal/new` → `JournalNewPage`
  - [ ] `/admin/journal/:id` → `JournalDetailPage`
  - [ ] `/admin/journal/accounts` → `AccountsPage`
  - [ ] `/admin/journal/ledger` → `LedgerPage`

#### ✅ Testing
- [ ] اختبار قائمة القيود
- [ ] اختبار إنشاء قيد
- [ ] اختبار Balance Validation
- [ ] اختبار Void
- [ ] اختبار دليل الحسابات
- [ ] اختبار كشف الحساب

---

## 🔧 المرحلة 4: التحسينات والتفاصيل (1 يوم)

### ✅ Branch Filter في Reports
- [ ] تعديل `src/admin/pages/reports/components/ReportsHeader.tsx`
  - [ ] إضافة Branch Multi-Select
  - [ ] ربط مع `useBranches()`
  - [ ] تمرير `branch_ids[]` للـ params

### ✅ Permissions
- [ ] تعديل `src/admin/permissions/permissionKeys.ts`
  - [ ] إضافة في LEGACY_TO_CANONICAL:
    ```typescript
    "purchases.view": "inventory.purchases",
    "purchases.manage": "inventory.purchases",
    "purchases.pay": "inventory.purchases",
    "expenses.view": "finance.expenses",
    "expenses.manage": "finance.expenses",
    "treasury.view": "finance.treasury",
    "treasury.manage": "finance.treasury",
    "journal.view": "finance.journal",
    "journal.manage": "finance.journal",
    ```
  - [ ] إضافة في CANONICAL_TO_LEGACY
  - [ ] تحديث expandPermissions()

### ✅ Period Lock Handling
- [ ] إضافة Check في جميع Forms:
  - [ ] Purchases Form
  - [ ] Expenses Form
  - [ ] Treasury Entry Form
  - [ ] Journal Entry Form
- [ ] عرض رسالة Error من API
- [ ] منع Submit إذا `locked_until` يمنع التاريخ

### ✅ Error Handling
- [ ] مراجعة Error Handling في جميع الصفحات
- [ ] عرض Validation Errors من API
- [ ] عرض Network Errors
- [ ] Retry Buttons

### ✅ مراجعة عامة
- [ ] مراجعة تحويل الهللات للريال
- [ ] مراجعة Date Formatting
- [ ] مراجعة RTL/LTR
- [ ] مراجعة Loading States
- [ ] مراجعة Empty States
- [ ] مراجعة استجابة الشاشة (Responsive)

---

## 📝 Final Testing

### ✅ Integration Testing
- [ ] اختبار تكامل Purchases مع Inventory
- [ ] اختبار تكامل Expenses مع Treasury
- [ ] اختبار تكامل Treasury مع Journal
- [ ] اختبار Profits Report مع جميع البيانات

### ✅ User Flows
- [ ] تدفق شراء منتجات (Purchase → Post → Inventory)
- [ ] تدفق تسجيل مصروف (Expense → Treasury)
- [ ] تدفق تقرير الأرباح (Sales - Cost - Expenses)
- [ ] تدفق قفل الفترة (Treasury Lock → منع التعديلات)

### ✅ Performance
- [ ] اختبار أداء التحميل
- [ ] اختبار Pagination
- [ ] اختبار Caching (React Query)

---

## ✅ Documentation

- [ ] تحديث README.md
- [ ] كتابة تعليقات في الكود
- [ ] توثيق Types الجديدة
- [ ] توثيق Components الجديدة
- [ ] كتابة ملف CHANGELOG

---

## 📊 Progress Tracking

### Overall Progress
- [ ] المرحلة 1: الأساسيات المالية (0/5 أيام)
- [ ] المرحلة 2: التقارير المتقدمة (0/4 أيام)
- [ ] المرحلة 3: المحاسبة المتقدمة (0/4 أيام) - اختياري
- [ ] المرحلة 4: التحسينات (0/1 يوم)

### Modules Progress
- [ ] Purchases (0%)
- [ ] Expenses (0%)
- [ ] Profits (0%)
- [ ] Treasury (0%)
- [ ] Reports Tabs (0/9)
- [ ] Journal (0%) - اختياري

---

**🎉 عند الانتهاء:**
- [ ] مراجعة شاملة
- [ ] تسليم التقرير النهائي
- [ ] Demo للعميل

---

**📧 للأسئلة والاستفسارات:**  
راجع الملفات:
- `API_INTEGRATION_AUDIT.md`
- `API_ENDPOINTS_COMPARISON.md`
- `SUBSCRIBER_API_PURCHASES_REPORTS_FINANCE.md`

---

**انتهت Checklist التنفيذ**
