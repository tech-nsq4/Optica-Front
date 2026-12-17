# تقرير Audit شامل - ربط APIs المالية
## OpticFlow Frontend - Finance Modules Integration

**تاريخ الفحص:** ${new Date().toLocaleDateString('ar-SA')}  
**الأقسام المشمولة:** Purchases, Reports, Profits, Expenses, Treasury, Journal

---

## 📋 الفهرس

1. [ملخص تنفيذي](#executive-summary)
2. [حالة كل قسم](#section-status)
3. [جداول مقارنة Endpoints](#endpoint-comparison)
4. [قائمة المشاكل والنواقص](#issues-list)
5. [ترتيب التنفيذ المقترح](#implementation-order)
6. [الملفات المتوقع تعديلها](#files-to-modify)

---

## 🎯 ملخص تنفيذي {#executive-summary}

### الوضع الحالي

| القسم | الصفحة | Service | Hook | Route | نسبة الاكتمال |
|-------|--------|---------|------|-------|---------------|
| **Purchases** | ❌ | ❌ | ❌ | ⚠️ ComingSoon | **0%** |
| **Reports** | ✅ | ⚠️ جزئي | ⚠️ جزئي | ✅ | **33%** (4/12 tabs) |
| **Profits** | ❌ | ❌ | ❌ | ❌ | **0%** |
| **Expenses** | ❌ | ❌ | ❌ | ⚠️ ComingSoon | **0%** |
| **Treasury** | ❌ | ❌ | ❌ | ❌ | **0%** |
| **Journal** | ❌ | ❌ | ❌ | ❌ | **0%** |

### الإحصائيات

- **إجمالي Endpoints في التوثيق:** 48 endpoint
- **Endpoints المربوطة:** 7 endpoints (14.5%)
- **Endpoints غير المربوطة:** 41 endpoints (85.5%)
- **الصفحات المطلوبة:** 6 صفحات رئيسية
- **الصفحات الموجودة:** 1 صفحة (Reports فقط)
- **Services المطلوبة:** 6 services
- **Services الموجودة:** 1 service (reports - جزئي)

### الأولويات

🔴 **حرجة (Critical):**
- Purchases Module (للمخزون والمشتريات)
- Expenses Module (للمصاريف التشغيلية)
- Profits Report Tab (لحساب الربحية)

🟡 **عالية (High):**
- Treasury Module (لإدارة السيولة)
- باقي تبويبات Reports (8 تبويبات)

🟢 **متوسطة (Medium):**
- Journal Module (للمحاسبة المتقدمة)

---

## 📊 حالة كل قسم {#section-status}

### 1. Purchases - المشتريات

#### الوضع الحالي
```
❌ غير موجودة بالكامل
⚠️  Route موجه لـ ComingSoonPage
📍 المسار: /admin/purchases
```

#### المكونات المطلوبة

**أ) Service File: `purchases.service.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/services/purchases.service.ts

// الوظائف المطلوبة:
- list()           → GET /purchases
- get(id)          → GET /purchases/{id}
- create()         → POST /purchases
- update(id)       → PUT /purchases/{id}
- delete(id)       → DELETE /purchases/{id}
- post(id)         → POST /purchases/{id}/post
- addPayment(id)   → POST /purchases/{id}/payments
```

**ب) Hook File: `usePurchases.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/hooks/usePurchases.ts

// الوظائف المطلوبة:
- usePurchases()
- usePurchase(id)
- useCreatePurchase()
- useUpdatePurchase()
- useDeletePurchase()
- usePostPurchase()
- useAddPayment()
```

**ج) Page Files**
```
المطلوب إنشاؤها في:
src/admin/pages/purchases/
├── PurchasesPage.tsx          (قائمة المشتريات + KPIs)
├── PurchaseDetailPage.tsx     (تفاصيل فاتورة)
├── PurchaseNewPage.tsx        (فاتورة جديدة)
├── PurchaseEditPage.tsx       (تعديل فاتورة)
└── components/
    ├── PurchasesList.tsx
    ├── PurchaseKPIs.tsx
    ├── PurchaseForm.tsx
    ├── PaymentModal.tsx
    └── PurchaseLines.tsx
```

**د) Route Updates**
```typescript
// في: src/admin/routes/index.tsx
// تغيير:
{ path: "/admin/purchases", element: <ComingSoonPage /> }
// إلى:
{ path: "/admin/purchases", element: <PurchasesPage /> }
{ path: "/admin/purchases/new", element: <PurchaseNewPage /> }
{ path: "/admin/purchases/:id", element: <PurchaseDetailPage /> }
{ path: "/admin/purchases/:id/edit", element: <PurchaseEditPage /> }
```

#### API Endpoints المطلوبة

| Method | Endpoint | الوصف | الحالة |
|--------|----------|-------|--------|
| GET | `/purchases` | قائمة المشتريات + KPIs | ❌ غير مربوط |
| GET | `/purchases/{id}` | تفاصيل فاتورة | ❌ غير مربوط |
| POST | `/purchases` | إنشاء فاتورة | ❌ غير مربوط |
| PUT | `/purchases/{id}` | تعديل فاتورة | ❌ غير مربوط |
| DELETE | `/purchases/{id}` | حذف فاتورة | ❌ غير مربوط |
| POST | `/purchases/{id}/post` | ترحيل للمخزون | ❌ غير مربوط |
| POST | `/purchases/{id}/payments` | دفعة جديدة | ❌ غير مربوط |

#### المشاكل والملاحظات

1. ❌ **لا يوجد أي ملف متعلق بالمشتريات**
2. ⚠️ **Route موجود لكن موجّه لـ ComingSoonPage**
3. ⚠️ **علاقة قوية مع Suppliers (موجود) و Inventory (موجود)**
4. ⚠️ **يحتاج Product Selection Component من Inventory**
5. ⚠️ **يحتاج Supplier Selection من Suppliers**
6. ✅ **Suppliers API متوفر ويعمل**
7. ⚠️ **يحتاج متوسط التكلفة لحساب المخزون**

#### البيانات الحالية
```
🔴 جميع البيانات ستكون من API
✅ لا توجد Mock Data للمشتريات
```

#### التكامل مع أقسام أخرى

```
Purchases → Inventory (تحديث المخزون)
Purchases → Suppliers (قائمة الموردين)
Purchases → Products (قائمة المنتجات)
Purchases → Treasury (الدفعات)
Purchases → Journal (القيود التلقائية)
```

---

### 2. Reports - التقارير

#### الوضع الحالي
```
✅ الصفحة موجودة
⚠️  Service جزئي (4 من 12 endpoint)
⚠️  Hook جزئي (4 من 12 hook)
📍 المسار: /admin/reports
```

#### المكونات الموجودة

**أ) Service File: `reports.service.ts`**
```typescript
✅ الملف موجود في: src/admin/services/reports.service.ts

// الموجود:
✅ sales()      → GET /reports/sales
✅ vat()        → GET /reports/vat
✅ staff()      → GET /reports/staff
✅ stock()      → GET /reports/stock
✅ exportCSV()  → GET /reports/export (جزئي)

// المفقود:
❌ branches()   → GET /reports/branches
❌ payments()   → GET /reports/payments
❌ products()   → GET /reports/products
❌ categories() → GET /reports/categories
❌ insurance()  → GET /reports/insurance
❌ movements()  → GET /reports/movements
❌ asOf()       → GET /reports/as_of
❌ orders()     → GET /reports/orders
❌ profits()    → GET /reports/profits 🔴 مهم جداً
❌ costs()      → GET /reports/costs (نفس profits)
```

**ب) Hook File: `useReports.ts`**
```typescript
✅ الملف موجود في: src/admin/hooks/useReports.ts

// الموجود:
✅ useSalesReport()
✅ useVATReport()
✅ useStaffReport()
✅ useStockReport()

// المفقود:
❌ useBranchesReport()
❌ usePaymentsReport()
❌ useProductsReport()
❌ useCategoriesReport()
❌ useInsuranceReport()
❌ useMovementsReport()
❌ useAsOfReport()
❌ useOrdersReport()
❌ useProfitsReport() 🔴 مهم جداً
```

**ج) Page Files**
```typescript
✅ الصفحة الرئيسية: src/admin/pages/reports/ReportsPage.tsx

// التبويبات الموجودة:
✅ SalesTab.tsx     (المبيعات)
✅ VATTab.tsx       (ضريبة القيمة المضافة)
✅ StaffTab.tsx     (أداء الموظفين)
✅ StockTab.tsx     (المخزون)

// التبويبات المفقودة:
❌ BranchesTab.tsx  (مقارنة الفروع)
❌ PaymentsTab.tsx  (طرق الدفع)
❌ ProductsTab.tsx  (مبيعات الأصناف)
❌ CategoriesTab.tsx (مبيعات الفئات)
❌ InsuranceTab.tsx (التأمين)
❌ MovementsTab.tsx (حركة المخزون)
❌ AsOfTab.tsx      (جرد بتاريخ)
❌ OrdersTab.tsx    (طلبات النظارات)
❌ ProfitsTab.tsx   (الأرباح) 🔴 مهم جداً
```

**د) Types**
```typescript
// في: src/admin/pages/reports/types/report.types.ts
// الموجود:
export type Tab = "sales" | "vat" | "staff" | "stock";

// المطلوب:
export type Tab = "sales" | "vat" | "staff" | "stock" 
  | "branches" | "payments" | "products" | "categories"
  | "insurance" | "movements" | "as_of" | "orders" | "profits";
```

#### API Endpoints

| Method | Endpoint | التبويب | الحالة |
|--------|----------|---------|--------|
| GET | `/reports/sales` | المبيعات | ✅ مربوط |
| GET | `/reports/vat` | ضريبة القيمة المضافة | ✅ مربوط |
| GET | `/reports/staff` | أداء الموظفين | ✅ مربوط |
| GET | `/reports/stock` | المخزون | ✅ مربوط |
| GET | `/reports/branches` | مقارنة الفروع | ❌ غير مربوط |
| GET | `/reports/payments` | طرق الدفع | ❌ غير مربوط |
| GET | `/reports/products` | مبيعات الأصناف | ❌ غير مربوط |
| GET | `/reports/categories` | مبيعات الفئات | ❌ غير مربوط |
| GET | `/reports/insurance` | التأمين | ❌ غير مربوط |
| GET | `/reports/movements` | حركة المخزون | ❌ غير مربوط |
| GET | `/reports/as_of` | جرد بتاريخ | ❌ غير مربوط |
| GET | `/reports/orders` | طلبات النظارات | ❌ غير مربوط |
| GET | `/reports/profits` | الأرباح 🔴 | ❌ غير مربوط |
| GET | `/reports/costs` | التكلفة (= profits) | ❌ غير مربوط |
| POST | `/reports/export` | تصدير | ⚠️ جزئي |

#### المشاكل والملاحظات

1. ✅ **المكونات الأساسية موجودة (Page, Service, Hook)**
2. ⚠️ **نسبة التغطية: 33% فقط (4 من 12 تبويب)**
3. 🔴 **تبويب Profits مفقود تماماً - أهم تقرير مالي**
4. ⚠️ **Export CSV جزئي - يحتاج تحديث لباقي التبويبات**
5. ✅ **تحويل الهللات إلى ريال موجود في `formatAmount()`**
6. ✅ **Money Component يتعامل مع الهللات بشكل صحيح**
7. ⚠️ **لا توجد فلترة حسب Branch في UI (موجودة في API)**

#### البيانات الحالية
```
✅ جميع التبويبات الموجودة تستخدم API حقيقي
✅ لا توجد Mock Data في Reports
✅ تحويل العملة صحيح (halalas → riyals)
```

#### التكامل مع أقسام أخرى

```
Reports → Invoices (بيانات المبيعات)
Reports → Inventory (بيانات المخزون)
Reports → Insurance (بيانات التأمين)
Reports → Orders (بيانات الطلبات)
Reports → Expenses (للأرباح الصافية)
Reports → Purchases (للتكاليف)
```

---

### 3. Profits - الأرباح

#### الوضع الحالي
```
❌ غير موجود بالكامل
❌ لا يوجد Route
❌ لا يوجد Tab في Reports
🔴 أهم تقرير مالي في النظام
```

#### المكونات المطلوبة

**أ) إضافة للـ Service: `reports.service.ts`**
```typescript
// إضافة في: src/admin/services/reports.service.ts

export interface ProfitsReportResponse {
  message: string;
  data: {
    tab: "profits";
    period: ReportPeriod;
    branch_ids: number[] | null;
    currency: string;
    amounts_unit: "halalas" | "riyals";
    
    // المؤشرات الرئيسية
    sales: number;
    cost: number;
    damaged_cost: number;
    profit: number;
    operating_expenses: number;
    expenses_tax: number;
    insurer_writeoffs: number;
    inventory_adjustments: number;
    journal_expenses: number;
    journal_income: number;
    net_profit: number;
    
    // الحالة
    complete_profit: boolean;
    unknown_lines: number;
    unknown_stock: number;
    inventory_value: number;
    
    // التفاصيل
    kpis: Record<string, any>;
    breakdown: Record<string, any>;
    by_category: Array<{
      category_id: number;
      category_name: string;
      sales: number;
      cost: number;
      profit: number;
      margin_pct: number;
    }>;
    top_products: Array<{
      sku: string;
      name: string;
      qty: number;
      sales: number;
      cost: number;
      profit: number;
      margin_pct: number;
    }>;
    lines: any[];
  };
}

export const reportsService = {
  // ... الموجود
  
  profits: (params?: ReportParams) => {
    const qs = new URLSearchParams();
    if (params?.preset) qs.set("preset", params.preset);
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    if (params?.branch_ids?.length) {
      params.branch_ids.forEach(id => qs.append("branch_ids[]", String(id)));
    }
    return api.get<ProfitsReportResponse>(`subscriber/reports/profits?${qs}`);
  },
  
  costs: (params?: ReportParams) => {
    // costs و profits نفس الناتج
    return reportsService.profits(params);
  },
};
```

**ب) إضافة للـ Hook: `useReports.ts`**
```typescript
// إضافة في: src/admin/hooks/useReports.ts

export function useProfitsReport(params?: ReportParams) {
  return useQuery({
    queryKey: [...KEY, "profits", params],
    queryFn:  () => reportsService.profits(params),
    staleTime: 1000 * 30,
  });
}
```

**ج) إنشاء التبويب: `ProfitsTab.tsx`**
```typescript
// إنشاء في: src/admin/pages/reports/components/tabs/ProfitsTab.tsx

import { useEffect } from "react";
import { cn } from "@/shared/lib/utils";
import { TrendingUp, DollarSign, AlertCircle } from "lucide-react";
import { useProfitsReport } from "@/admin/hooks/useReports";
import type { ReportParams } from "@/admin/services/reports.service";
import type { ExportRegistrar } from "../../types";
import { profitsCsv } from "../../helpers";
import {
  Loading,
  ErrorBox,
  EmptyBox,
  Money,
  KpiCard,
  TableCard,
  Head,
  TD,
  TR,
} from "../shared";

interface ProfitsTabProps {
  params: ReportParams;
  onExport: ExportRegistrar;
}

export function ProfitsTab({ params, onExport }: ProfitsTabProps) {
  const { data, isLoading, isError, isFetching, refetch } = useProfitsReport(params);
  const report = data?.data;

  useEffect(() => {
    if (!report) return;
    onExport(() => profitsCsv(report, String(params.preset)));
    return () => onExport(null);
  }, [report, params.preset, onExport]);

  if (isLoading) return <Loading />;
  if (isError || !report) return <ErrorBox onRetry={() => void refetch()} />;

  // ... باقي التنفيذ
}
```

**د) تحديث Types**
```typescript
// في: src/admin/pages/reports/types/report.types.ts
export type Tab = "sales" | "vat" | "staff" | "stock" | "profits";

export const TABS = [
  // ... الموجود
  { key: "profits", label: "الأرباح", icon: TrendingUp },
];
```

**ه) إضافة CSV Export**
```typescript
// في: src/admin/pages/reports/helpers/csvExport.ts

export function profitsCsv(r: ProfitsReport, preset: string): CsvFile {
  return {
    name: `profits-${preset}`,
    rows: [
      ["المؤشر", "القيمة (ر.س)"],
      ["إجمالي المبيعات", toRiyals(r.sales)],
      ["التكلفة", toRiyals(r.cost)],
      ["إجمالي الربح", toRiyals(r.profit)],
      ["المصاريف التشغيلية", toRiyals(r.operating_expenses)],
      ["صافي الربح", toRiyals(r.net_profit)],
      [],
      ["الربح حسب الفئة"],
      ["الفئة", "المبيعات (ر.س)", "التكلفة (ر.س)", "الربح (ر.س)", "الهامش %"],
      ...r.by_category.map(c => [
        c.category_name,
        toRiyals(c.sales),
        toRiyals(c.cost),
        toRiyals(c.profit),
        c.margin_pct
      ]),
    ],
  };
}
```

#### API Endpoints المطلوبة

| Method | Endpoint | الوصف | الحالة |
|--------|----------|-------|--------|
| GET | `/reports/profits` | تقرير الأرباح الشامل | ❌ غير مربوط |
| GET | `/reports/costs` | تقرير التكلفة (= profits) | ❌ غير مربوط |
| POST | `/reports/export` | تصدير محاسبي | ⚠️ يحتاج تحديث |

#### المشاكل والملاحظات

1. 🔴 **التقرير الأهم في النظام - مفقود تماماً**
2. ⚠️ **يحتاج بيانات من Expenses (غير موجود)**
3. ⚠️ **يحتاج بيانات من Purchases (غير موجود)**
4. ⚠️ **يحتاج بيانات من Journal (غير موجود)**
5. ✅ **بيانات المبيعات متوفرة من Invoices**
6. ⚠️ **يحتاج بيانات المخزون من Inventory**
7. ⚠️ **حقل `complete_profit` يشير لاكتمال البيانات**
8. ⚠️ **حقول `unknown_lines` و `unknown_stock` للمنتجات بدون تكلفة**

#### البيانات المطلوبة من أقسام أخرى

```
Invoices        → sales (موجود ✅)
Purchases       → cost (غير موجود ❌)
Expenses        → operating_expenses (غير موجود ❌)
Inventory       → inventory_value, damaged_cost (جزئي ⚠️)
Insurance       → insurer_writeoffs (موجود ✅)
Journal         → journal_expenses, journal_income (غير موجود ❌)
Stock Movements → inventory_adjustments (جزئي ⚠️)
```

---

### 4. Expenses - المصاريف

#### الوضع الحالي
```
❌ غير موجودة بالكامل
⚠️  Route موجه لـ ComingSoonPage
📍 المسار: /admin/expenses
```

#### المكونات المطلوبة

**أ) Service File: `expenses.service.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/services/expenses.service.ts

// الوظائف المطلوبة:
- getCategories()  → GET /expenses/categories
- list()           → GET /expenses
- get(id)          → GET /expenses/{id}
- create()         → POST /expenses
- update(id)       → PUT /expenses/{id}
- delete(id)       → DELETE /expenses/{id}
```

**ب) Hook File: `useExpenses.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/hooks/useExpenses.ts

// الوظائف المطلوبة:
- useExpenseCategories()
- useExpenses()
- useExpense(id)
- useCreateExpense()
- useUpdateExpense()
- useDeleteExpense()
```

**ج) Page Files**
```
المطلوب إنشاؤها في:
src/admin/pages/expenses/
├── ExpensesPage.tsx           (قائمة المصاريف + إحصائيات)
└── components/
    ├── ExpensesHeader.tsx
    ├── ExpensesList.tsx
    ├── ExpensesStats.tsx
    ├── ExpenseModal.tsx
    ├── ExpenseForm.tsx
    ├── CategoryFilter.tsx
    └── DateRangeFilter.tsx
```

**د) Route Updates**
```typescript
// في: src/admin/routes/index.tsx
// تغيير:
{ path: "/admin/expenses", element: <ComingSoonPage /> }
// إلى:
{ path: "/admin/expenses", element: <ExpensesPage /> }
```

#### API Endpoints المطلوبة

| Method | Endpoint | الوصف | الحالة |
|--------|----------|-------|--------|
| GET | `/expenses/categories` | قائمة الفئات | ❌ غير مربوط |
| GET | `/expenses` | قائمة المصاريف + إحصائيات | ❌ غير مربوط |
| GET | `/expenses/{id}` | تفاصيل مصروف | ❌ غير مربوط |
| POST | `/expenses` | مصروف جديد | ❌ غير مربوط |
| PUT | `/expenses/{id}` | تعديل مصروف | ❌ غير مربوط |
| DELETE | `/expenses/{id}` | حذف مصروف | ❌ غير مربوط |

#### الفئات المتوفرة

```typescript
const EXPENSE_CATEGORIES = {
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

#### المشاكل والملاحظات

1. ❌ **لا يوجد أي ملف متعلق بالمصاريف**
2. ⚠️ **Route موجود لكن موجّه لـ ComingSoonPage**
3. ⚠️ **يحتاج Branch Selection**
4. ⚠️ **يحتاج Date Range Filter**
5. ⚠️ **يتأثر بـ locked_until (قفل الفترة)**
6. ⚠️ **يحتاج إحصائيات حسب الفئة**
7. ⚠️ **الضريبة منفصلة عن المبلغ**

#### البيانات الحالية
```
🔴 جميع البيانات ستكون من API
✅ لا توجد Mock Data للمصاريف
```

#### التكامل مع أقسام أخرى

```
Expenses → Treasury (التأثير على السيولة)
Expenses → Journal (القيود التلقائية)
Expenses → Reports/Profits (للربح الصافي)
Expenses → Branches (تخصيص حسب الفرع)
```

---

### 5. Treasury - الخزينة

#### الوضع الحالي
```
❌ غير موجودة بالكامل
❌ لا يوجد Route
❌ لا توجد صفحة
```

#### المكونات المطلوبة

**أ) Service File: `treasury.service.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/services/treasury.service.ts

// الوظائف المطلوبة:
- getSummary()           → GET /treasury
- createEntry()          → POST /treasury/entries
- updateEntry(id)        → PUT /treasury/entries/{id}
- deleteEntry(id)        → DELETE /treasury/entries/{id}
- createSettlement()     → POST /treasury/provider-settlements
- voidSettlement(id)     → POST /treasury/provider-settlements/{id}/void
- lockPeriod()           → POST /treasury/period-lock
```

**ب) Hook File: `useTreasury.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/hooks/useTreasury.ts

// الوظائف المطلوبة:
- useTreasury()
- useCreateEntry()
- useUpdateEntry()
- useDeleteEntry()
- useCreateSettlement()
- useVoidSettlement()
- useLockPeriod()
```

**ج) Page Files**
```
المطلوب إنشاؤها في:
src/admin/pages/treasury/
├── TreasuryPage.tsx           (ملخص الحركة + السندات)
└── components/
    ├── TreasuryHeader.tsx
    ├── TreasurySummary.tsx
    ├── CashCard.tsx
    ├── BankCard.tsx
    ├── EntriesList.tsx
    ├── EntryModal.tsx
    ├── SettlementModal.tsx
    ├── PeriodLockModal.tsx
    └── TransferModal.tsx
```

**د) Route Updates**
```typescript
// في: src/admin/routes/index.tsx
// إضافة:
{ path: "/admin/treasury", element: <TreasuryPage /> }
```

#### API Endpoints المطلوبة

| Method | Endpoint | الوصف | الحالة |
|--------|----------|-------|--------|
| GET | `/treasury` | ملخص الحركة | ❌ غير مربوط |
| POST | `/treasury/entries` | سند جديد | ❌ غير مربوط |
| PUT | `/treasury/entries/{id}` | تعديل سند | ❌ غير مربوط |
| DELETE | `/treasury/entries/{id}` | حذف سند | ❌ غير مربوط |
| POST | `/treasury/provider-settlements` | تسوية تمارا/تابي | ❌ غير مربوط |
| POST | `/treasury/provider-settlements/{id}/void` | إلغاء تسوية | ❌ غير مربوط |
| POST | `/treasury/period-lock` | قفل الفترة | ❌ غير مربوط |

#### أنواع السندات

```typescript
const ENTRY_KINDS = {
  in: "قبض",
  out: "صرف",
  transfer: "تحويل"
};

const ACCOUNTS = {
  cash: "الصندوق",
  bank: "البنك"
};

const PROVIDERS = {
  tamara: "تمارا",
  tabby: "تابي"
};
```

#### المشاكل والملاحظات

1. ❌ **لا يوجد أي ملف متعلق بالخزينة**
2. ❌ **لا يوجد Route للخزينة**
3. ⚠️ **يحتاج Branch Selection**
4. ⚠️ **يحتاج Date Range Filter**
5. ⚠️ **يتأثر بـ locked_until (قفل الفترة)**
6. ⚠️ **Opening/Closing Balance يحتاج حسابات دقيقة**
7. ⚠️ **Cards و Providers تحت التسوية منفصلة**
8. 🔴 **قفل الفترة يؤثر على جميع الأقسام المالية**

#### البيانات الحالية
```
🔴 جميع البيانات ستكون من API
✅ لا توجد Mock Data للخزينة
⚠️  بيانات مرتبطة بـ Invoices (Cash/Bank)
⚠️  بيانات مرتبطة بـ Expenses (Payments)
⚠️  بيانات مرتبطة بـ Purchases (Payments)
```

#### التكامل مع أقسام أخرى

```
Treasury → Invoices (استلامات العملاء)
Treasury → Expenses (مدفوعات المصاريف)
Treasury → Purchases (مدفوعات الموردين)
Treasury → Journal (القيود التلقائية)
Treasury → Settings (قفل الفترة)
```

---

### 6. Journal - قيود اليومية

#### الوضع الحالي
```
❌ غير موجودة بالكامل
❌ لا يوجد Route
❌ لا توجد صفحة
🟢 أولوية متوسطة (محاسبة متقدمة)
```

#### المكونات المطلوبة

**أ) Service File: `journal.service.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/services/journal.service.ts

// الوظائف المطلوبة:
- listEntries()      → GET /journal
- getAccounts()      → GET /journal/accounts
- createAccount()    → POST /journal/accounts
- updateAccount(id)  → PUT /journal/accounts/{id}
- getLedger()        → GET /journal/ledger
- createEntry()      → POST /journal/entries
- getEntry(id)       → GET /journal/entries/{id}
- voidEntry(id)      → POST /journal/entries/{id}/void
```

**ب) Hook File: `useJournal.ts`**
```typescript
// المطلوب إنشاؤه في:
src/admin/hooks/useJournal.ts

// الوظائف المطلوبة:
- useJournalEntries()
- useAccounts()
- useCreateAccount()
- useUpdateAccount()
- useLedger()
- useCreateEntry()
- useEntry(id)
- useVoidEntry()
```

**ج) Page Files**
```
المطلوب إنشاؤها في:
src/admin/pages/journal/
├── JournalPage.tsx            (قائمة القيود)
├── JournalNewPage.tsx         (قيد جديد)
├── JournalDetailPage.tsx      (تفاصيل قيد)
├── AccountsPage.tsx           (دليل الحسابات)
├── LedgerPage.tsx             (كشف حساب)
└── components/
    ├── EntriesList.tsx
    ├── EntryForm.tsx
    ├── EntryLines.tsx
    ├── AccountsTree.tsx
    ├── AccountModal.tsx
    ├── LedgerTable.tsx
    └── BalanceChecker.tsx
```

**د) Route Updates**
```typescript
// في: src/admin/routes/index.tsx
// إضافة:
{ path: "/admin/journal", element: <JournalPage /> }
{ path: "/admin/journal/new", element: <JournalNewPage /> }
{ path: "/admin/journal/:id", element: <JournalDetailPage /> }
{ path: "/admin/journal/accounts", element: <AccountsPage /> }
{ path: "/admin/journal/ledger", element: <LedgerPage /> }
```

#### API Endpoints المطلوبة

| Method | Endpoint | الوصف | الحالة |
|--------|----------|-------|--------|
| GET | `/journal` | قائمة القيود | ❌ غير مربوط |
| GET | `/journal/accounts` | دليل الحسابات | ❌ غير مربوط |
| POST | `/journal/accounts` | حساب جديد | ❌ غير مربوط |
| PUT | `/journal/accounts/{id}` | تعديل حساب | ❌ غير مربوط |
| GET | `/journal/ledger` | كشف حساب | ❌ غير مربوط |
| POST | `/journal/entries` | قيد جديد | ❌ غير مربوط |
| GET | `/journal/entries/{id}` | تفاصيل قيد | ❌ غير مربوط |
| POST | `/journal/entries/{id}/void` | إلغاء قيد | ❌ غير مربوط |

#### أنواع الحسابات

```typescript
const ACCOUNT_TYPES = {
  asset: "أصول",
  liability: "خصوم",
  equity: "ملكية",
  revenue: "إيرادات",
  expense: "مصروفات"
};

const ACCOUNT_ROLES = {
  cash: "الصندوق",
  bank: "البنك",
  card_mada: "مدى",
  card_visa: "فيزا/ماستر",
  custody: "عهد الموظفين",
  vat_input: "ضريبة المدخلات",
  vat_output: "ضريبة المخرجات",
  salaries_payable: "رواتب مستحقة"
};
```

#### المشاكل والملاحظات

1. ❌ **لا يوجد أي ملف متعلق بالقيود**
2. ❌ **لا يوجد Route للقيود**
3. ⚠️ **يحتاج Branch Selection**
4. ⚠️ **يتأثر بـ locked_until (قفل الفترة)**
5. ⚠️ **يحتاج validation للتوازن (مدين = دائن)**
6. ⚠️ **دليل الحسابات يُزرع تلقائياً (~30 حساب)**
7. ⚠️ **الحسابات التجميعية (group) لا تقبل قيود مباشرة**
8. 🟢 **أولوية متوسطة - محاسبة متقدمة**

#### البيانات الحالية
```
🔴 جميع البيانات ستكون من API
✅ لا توجد Mock Data للقيود
⚠️  دليل الحسابات يُنشأ تلقائياً من Backend
```

#### التكامل مع أقسام أخرى

```
Journal → Treasury (القيود التلقائية للصندوق/البنك)
Journal → Expenses (القيود التلقائية للمصاريف)
Journal → Purchases (القيود التلقائية للمشتريات)
Journal → Invoices (القيود التلقائية للمبيعات)
Journal → Reports/Profits (journal_expenses, journal_income)
```

---

## 📊 جداول مقارنة Endpoints {#endpoint-comparison}

### جدول 1: Purchases Endpoints

| # | Method | Endpoint | الوصف | الأولوية | الحالة | الملف المتوقع |
|---|--------|----------|-------|----------|--------|----------------|
| 1 | GET | `/purchases` | قائمة المشتريات + KPIs | 🔴 عالية | ❌ | purchases.service.ts |
| 2 | POST | `/purchases` | إنشاء فاتورة شراء | 🔴 عالية | ❌ | purchases.service.ts |
| 3 | GET | `/purchases/{id}` | تفاصيل فاتورة | 🔴 عالية | ❌ | purchases.service.ts |
| 4 | PUT | `/purchases/{id}` | تعديل فاتورة | 🟡 متوسطة | ❌ | purchases.service.ts |
| 5 | DELETE | `/purchases/{id}` | حذف فاتورة | 🟢 عادية | ❌ | purchases.service.ts |
| 6 | POST | `/purchases/{id}/post` | ترحيل للمخزون | 🔴 عالية | ❌ | purchases.service.ts |
| 7 | POST | `/purchases/{id}/payments` | إضافة دفعة | 🔴 عالية | ❌ | purchases.service.ts |

**الملخص:** 0/7 endpoints مربوطة (0%)

---

### جدول 2: Reports Endpoints

| # | Method | Endpoint | الوصف | التبويب | الأولوية | الحالة |
|---|--------|----------|-------|----------|----------|--------|
| 1 | GET | `/reports/sales` | تقرير المبيعات | sales | 🔴 | ✅ مربوط |
| 2 | GET | `/reports/vat` | تقرير الضريبة | vat | 🔴 | ✅ مربوط |
| 3 | GET | `/reports/staff` | أداء الموظفين | staff | 🔴 | ✅ مربوط |
| 4 | GET | `/reports/stock` | تقرير المخزون | stock | 🔴 | ✅ مربوط |
| 5 | GET | `/reports/branches` | مقارنة الفروع | branches | 🟡 | ❌ غير مربوط |
| 6 | GET | `/reports/payments` | طرق الدفع | payments | 🟡 | ❌ غير مربوط |
| 7 | GET | `/reports/products` | مبيعات الأصناف | products | 🟡 | ❌ غير مربوط |
| 8 | GET | `/reports/categories` | مبيعات الفئات | categories | 🟡 | ❌ غير مربوط |
| 9 | GET | `/reports/insurance` | تقرير التأمين | insurance | 🟡 | ❌ غير مربوط |
| 10 | GET | `/reports/movements` | حركة المخزون | movements | 🟡 | ❌ غير مربوط |
| 11 | GET | `/reports/as_of` | جرد بتاريخ | as_of | 🟢 | ❌ غير مربوط |
| 12 | GET | `/reports/orders` | طلبات النظارات | orders | 🟢 | ❌ غير مربوط |
| 13 | GET | `/reports/profits` | 🔴 الأرباح | profits | 🔴 | ❌ غير مربوط |
| 14 | GET | `/reports/costs` | التكلفة (= profits) | profits | 🔴 | ❌ غير مربوط |
| 15 | POST | `/reports/export` | تصدير CSV | - | 🟡 | ⚠️ جزئي |

**الملخص:** 4/15 endpoints مربوطة (26.7%)

---

### جدول 3: Expenses Endpoints

| # | Method | Endpoint | الوصف | الأولوية | الحالة | الملف المتوقع |
|---|--------|----------|-------|----------|--------|----------------|
| 1 | GET | `/expenses/categories` | قائمة الفئات | 🔴 عالية | ❌ | expenses.service.ts |
| 2 | GET | `/expenses` | قائمة المصاريف | 🔴 عالية | ❌ | expenses.service.ts |
| 3 | POST | `/expenses` | مصروف جديد | 🔴 عالية | ❌ | expenses.service.ts |
| 4 | GET | `/expenses/{id}` | تفاصيل مصروف | 🟡 متوسطة | ❌ | expenses.service.ts |
| 5 | PUT | `/expenses/{id}` | تعديل مصروف | 🟡 متوسطة | ❌ | expenses.service.ts |
| 6 | DELETE | `/expenses/{id}` | حذف مصروف | 🟡 متوسطة | ❌ | expenses.service.ts |

**الملخص:** 0/6 endpoints مربوطة (0%)

---

### جدول 4: Treasury Endpoints

| # | Method | Endpoint | الوصف | الأولوية | الحالة | الملف المتوقع |
|---|--------|----------|-------|----------|--------|----------------|
| 1 | GET | `/treasury` | ملخص الحركة | 🔴 عالية | ❌ | treasury.service.ts |
| 2 | POST | `/treasury/entries` | سند جديد | 🔴 عالية | ❌ | treasury.service.ts |
| 3 | PUT | `/treasury/entries/{id}` | تعديل سند | 🟡 متوسطة | ❌ | treasury.service.ts |
| 4 | DELETE | `/treasury/entries/{id}` | حذف سند | 🟡 متوسطة | ❌ | treasury.service.ts |
| 5 | POST | `/treasury/provider-settlements` | تسوية مزود | 🔴 عالية | ❌ | treasury.service.ts |
| 6 | POST | `/treasury/provider-settlements/{id}/void` | إلغاء تسوية | 🟡 متوسطة | ❌ | treasury.service.ts |
| 7 | POST | `/treasury/period-lock` | قفل الفترة | 🔴 عالية | ❌ | treasury.service.ts |

**الملخص:** 0/7 endpoints مربوطة (0%)

---

### جدول 5: Journal Endpoints

| # | Method | Endpoint | الوصف | الأولوية | الحالة | الملف المتوقع |
|---|--------|----------|-------|----------|--------|----------------|
| 1 | GET | `/journal` | قائمة القيود | 🟡 متوسطة | ❌ | journal.service.ts |
| 2 | GET | `/journal/accounts` | دليل الحسابات | 🟡 متوسطة | ❌ | journal.service.ts |
| 3 | POST | `/journal/accounts` | حساب جديد | 🟢 عادية | ❌ | journal.service.ts |
| 4 | PUT | `/journal/accounts/{id}` | تعديل حساب | 🟢 عادية | ❌ | journal.service.ts |
| 5 | GET | `/journal/ledger` | كشف حساب | 🟡 متوسطة | ❌ | journal.service.ts |
| 6 | POST | `/journal/entries` | قيد جديد | 🟡 متوسطة | ❌ | journal.service.ts |
| 7 | GET | `/journal/entries/{id}` | تفاصيل قيد | 🟡 متوسطة | ❌ | journal.service.ts |
| 8 | POST | `/journal/entries/{id}/void` | إلغاء قيد | 🟡 متوسطة | ❌ | journal.service.ts |

**الملخص:** 0/8 endpoints مربوطة (0%)

---

### ملخص جميع Endpoints

| القسم | الموجود | المفقود | المجموع | النسبة |
|-------|----------|---------|----------|--------|
| **Purchases** | 0 | 7 | 7 | 0% |
| **Reports** | 4 | 11 | 15 | 26.7% |
| **Expenses** | 0 | 6 | 6 | 0% |
| **Treasury** | 0 | 7 | 7 | 0% |
| **Journal** | 0 | 8 | 8 | 0% |
| **المجموع** | **4** | **39** | **43** | **9.3%** |

---

## ⚠️ قائمة المشاكل والنواقص {#issues-list}

### مشاكل حرجة (Critical Issues)

#### 1. 🔴 Purchases Module مفقود بالكامل
- **التأثير:** لا يمكن إدخال فواتير الشراء
- **التبعات:** 
  - لا يمكن تحديث متوسط التكلفة
  - تقرير الأرباح غير دقيق
  - المخزون غير متزامن مع المشتريات
- **الحل:** إنشاء Module كامل (Page + Service + Hook)
- **الوقت المتوقع:** 2-3 أيام

#### 2. 🔴 Profits Report Tab مفقود
- **التأثير:** لا يمكن معرفة الربحية
- **التبعات:**
  - لا توجد رؤية مالية واضحة
  - لا يمكن اتخاذ قرارات مالية
  - تقرير محاسبي ناقص
- **الحل:** إضافة Tab للأرباح في Reports
- **الوقت المتوقع:** 1 يوم

#### 3. 🔴 Expenses Module مفقود بالكامل
- **التأثير:** لا يمكن تسجيل المصاريف
- **التبعات:**
  - صافي الربح غير دقيق
  - لا يوجد تتبع للمصاريف
  - تقرير الأرباح ناقص
- **الحل:** إنشاء Module كامل
- **الوقت المتوقع:** 1-2 يوم

#### 4. 🔴 Treasury Module مفقود بالكامل
- **التأثير:** لا يوجد تتبع للسيولة
- **التبعات:**
  - لا يمكن معرفة رصيد الصندوق/البنك
  - لا يوجد قفل فترة محاسبية
  - تسويات تمارا/تابي يدوية
- **الحل:** إنشاء Module كامل
- **الوقت المتوقع:** 2-3 أيام

---

### مشاكل عالية (High Issues)

#### 5. 🟡 Reports: 8 تبويبات مفقودة
- **التبويبات المفقودة:**
  - branches (مقارنة الفروع)
  - payments (طرق الدفع)
  - products (مبيعات الأصناف)
  - categories (مبيعات الفئات)
  - insurance (التأمين)
  - movements (حركة المخزون)
  - as_of (جرد بتاريخ)
  - orders (طلبات النظارات)
- **التأثير:** تقارير محدودة
- **الحل:** إضافة التبويبات تدريجياً
- **الوقت المتوقع:** 3-4 أيام لجميع التبويبات

#### 6. 🟡 لا توجد فلترة حسب Branch في Reports UI
- **التأثير:** لا يمكن عرض تقارير لفرع محدد
- **الحالة الحالية:** API يدعم branch_ids لكن UI لا
- **الحل:** إضافة Branch Filter في ReportsHeader
- **الوقت المتوقع:** نصف يوم

---

### مشاكل متوسطة (Medium Issues)

#### 7. 🟢 Journal Module مفقود بالكامل
- **التأثير:** لا توجد محاسبة متقدمة
- **الملاحظة:** أولوية متوسطة (ليس ضرورياً للتشغيل الأساسي)
- **الحل:** إنشاء Module كامل
- **الوقت المتوقع:** 3-4 أيام

#### 8. 🟢 Export CSV جزئي
- **الحالة الحالية:** يعمل فقط مع 4 تبويبات
- **المطلوب:** إضافة export لجميع التبويبات
- **الحل:** تحديث csvExport.ts
- **الوقت المتوقع:** نصف يوم

---

### مشاكل تصميم وتفاصيل (Design Issues)

#### 9. تحويل المبالغ من هللات إلى ريال
- ✅ **الحالة:** يعمل بشكل صحيح
- ✅ **الوظيفة:** `formatAmount()` تقسم على 100
- ✅ **Component:** `<Money>` يستخدم التحويل الصحيح
- **لا يحتاج تعديل**

#### 10. Response Mapping و Validation
- ⚠️ **الحالة الحالية:** 
  - API Errors معالجة في `api.ts`
  - ValidationErrors يتم استخراجها من Response
- ⚠️ **المطلوب:**
  - إضافة Error Handling في كل Hook
  - عرض Validation Errors في Forms
- **الحل:** توحيد Error Handling في جميع الصفحات
- **الوقت المتوقع:** 1 يوم

#### 11. Authentication و Permissions
- ✅ **الحالة:** 
  - Bearer Token يُرسل تلقائياً من `api.ts`
  - Permissions معرّفة في `permissionKeys.ts`
  - usePermissions يعمل بشكل صحيح
- ⚠️ **المفقود:**
  - Permissions الأقسام الجديدة غير مضافة
- **المطلوب إضافة:**
  ```typescript
  purchases.view
  purchases.manage
  purchases.pay
  expenses.view
  expenses.manage
  treasury.view
  treasury.manage
  journal.view
  journal.manage
  ```
- **الوقت المتوقع:** ساعة واحدة

---

### مشاكل البيانات (Data Issues)

#### 12. لا توجد Mock Data للأقسام الجديدة
- ✅ **إيجابي:** لن نحتاج إزالة Mock Data
- ✅ **الحالة:** جميع الأقسام الجديدة ستستخدم API مباشرة
- **لا يحتاج تعديل**

#### 13. Period Lock (قفل الفترة)
- ⚠️ **التأثير:** يؤثر على جميع الأقسام المالية
- ⚠️ **المطلوب:** معالجة `locked_until` في كل قسم
- ⚠️ **العرض:** إظهار رسالة عند محاولة التعديل
- **الحل:** إضافة Check في Forms
- **الوقت المتوقع:** نصف يوم

---

## 🚀 ترتيب التنفيذ المقترح {#implementation-order}

### المرحلة 1: الأساسيات المالية الحرجة (أسبوع واحد)

#### يوم 1-2: Purchases Module
```
Priority: 🔴 Critical
Complexity: ⭐⭐⭐⭐ (High)
Dependencies: Suppliers (✅), Inventory (✅)
```

**الخطوات:**
1. إنشاء `purchases.service.ts` - 2 ساعة
2. إنشاء `usePurchases.ts` - 1 ساعة
3. إنشاء `PurchasesPage.tsx` + Components - 4 ساعات
4. إنشاء `PurchaseNewPage.tsx` + Form - 4 ساعات
5. إنشاء `PurchaseDetailPage.tsx` - 2 ساعة
6. إنشاء `PurchaseEditPage.tsx` - 2 ساعة
7. تحديث Routes - 15 دقيقة
8. اختبار كامل - 2 ساعة

**الملفات المتوقع إنشاؤها:**
```
✨ src/admin/services/purchases.service.ts
✨ src/admin/hooks/usePurchases.ts
✨ src/admin/pages/purchases/PurchasesPage.tsx
✨ src/admin/pages/purchases/PurchaseNewPage.tsx
✨ src/admin/pages/purchases/PurchaseDetailPage.tsx
✨ src/admin/pages/purchases/PurchaseEditPage.tsx
✨ src/admin/pages/purchases/components/ (8-10 ملفات)
📝 src/admin/routes/index.tsx (تعديل)
```

---

#### يوم 3: Expenses Module
```
Priority: 🔴 Critical
Complexity: ⭐⭐⭐ (Medium)
Dependencies: Branches (✅)
```

**الخطوات:**
1. إنشاء `expenses.service.ts` - 1.5 ساعة
2. إنشاء `useExpenses.ts` - 1 ساعة
3. إنشاء `ExpensesPage.tsx` + Components - 3 ساعات
4. إنشاء Modal + Form - 2 ساعة
5. تحديث Routes - 15 دقيقة
6. اختبار - 1 ساعة

**الملفات المتوقع إنشاؤها:**
```
✨ src/admin/services/expenses.service.ts
✨ src/admin/hooks/useExpenses.ts
✨ src/admin/pages/expenses/ExpensesPage.tsx
✨ src/admin/pages/expenses/components/ (5-7 ملفات)
📝 src/admin/routes/index.tsx (تعديل)
```

---

#### يوم 4: Profits Report Tab
```
Priority: 🔴 Critical
Complexity: ⭐⭐⭐ (Medium)
Dependencies: Reports (✅), Expenses (✨), Purchases (✨)
```

**الخطوات:**
1. إضافة Types في `reports.service.ts` - 30 دقيقة
2. إضافة `profits()` في Service - 30 دقيقة
3. إضافة `useProfitsReport()` في Hook - 15 دقيقة
4. إنشاء `ProfitsTab.tsx` - 3 ساعات
5. إضافة `profitsCsv()` - 30 دقيقة
6. تحديث Types و Tabs - 30 دقيقة
7. اختبار - 1 ساعة

**الملفات المتوقع تعديلها:**
```
📝 src/admin/services/reports.service.ts
📝 src/admin/hooks/useReports.ts
✨ src/admin/pages/reports/components/tabs/ProfitsTab.tsx
📝 src/admin/pages/reports/types/report.types.ts
📝 src/admin/pages/reports/helpers/csvExport.ts
📝 src/admin/pages/reports/ReportsPage.tsx
📝 src/admin/pages/reports/components/ReportsTabs.tsx
```

---

#### يوم 5: Treasury Module
```
Priority: 🔴 Critical
Complexity: ⭐⭐⭐⭐ (High)
Dependencies: Branches (✅)
```

**الخطوات:**
1. إنشاء `treasury.service.ts` - 2 ساعة
2. إنشاء `useTreasury.ts` - 1 ساعة
3. إنشاء `TreasuryPage.tsx` + Components - 4 ساعات
4. إنشاء Modals (Entry, Settlement, Lock) - 3 ساعات
5. إضافة Route - 15 دقيقة
6. اختبار - 1.5 ساعة

**الملفات المتوقع إنشاؤها:**
```
✨ src/admin/services/treasury.service.ts
✨ src/admin/hooks/useTreasury.ts
✨ src/admin/pages/treasury/TreasuryPage.tsx
✨ src/admin/pages/treasury/components/ (8-10 ملفات)
📝 src/admin/routes/index.tsx (تعديل)
```

---

### المرحلة 2: التقارير المتقدمة (3-4 أيام)

#### يوم 6-7: Reports Missing Tabs (أعلى أولوية)
```
Priority: 🟡 High
Complexity: ⭐⭐⭐ (Medium)
```

**الأولوية:**
1. **branches** (مقارنة الفروع) - 3 ساعات
2. **payments** (طرق الدفع) - 2 ساعة
3. **products** (مبيعات الأصناف) - 3 ساعات
4. **categories** (مبيعات الفئات) - 2 ساعة

**الملفات المتوقع إنشاؤها:**
```
✨ src/admin/pages/reports/components/tabs/BranchesTab.tsx
✨ src/admin/pages/reports/components/tabs/PaymentsTab.tsx
✨ src/admin/pages/reports/components/tabs/ProductsTab.tsx
✨ src/admin/pages/reports/components/tabs/CategoriesTab.tsx
📝 src/admin/services/reports.service.ts (إضافة methods)
📝 src/admin/hooks/useReports.ts (إضافة hooks)
📝 src/admin/pages/reports/types/report.types.ts (تحديث types)
📝 src/admin/pages/reports/helpers/csvExport.ts (إضافة exporters)
```

---

#### يوم 8-9: Reports Missing Tabs (أولوية متوسطة)
```
Priority: 🟡 Medium
Complexity: ⭐⭐ (Low-Medium)
```

**الأولوية:**
5. **insurance** (التأمين) - 2 ساعة
6. **movements** (حركة المخزون) - 3 ساعات
7. **orders** (طلبات النظارات) - 2 ساعة
8. **as_of** (جرد بتاريخ) - 2 ساعة

**الملفات المتوقع إنشاؤها:**
```
✨ src/admin/pages/reports/components/tabs/InsuranceTab.tsx
✨ src/admin/pages/reports/components/tabs/MovementsTab.tsx
✨ src/admin/pages/reports/components/tabs/OrdersTab.tsx
✨ src/admin/pages/reports/components/tabs/AsOfTab.tsx
📝 (نفس الملفات السابقة للتحديث)
```

---

### المرحلة 3: المحاسبة المتقدمة (3-4 أيام) - اختياري

#### يوم 10-13: Journal Module
```
Priority: 🟢 Medium
Complexity: ⭐⭐⭐⭐⭐ (Very High)
Note: يمكن تأجيله للمرحلة القادمة
```

**الخطوات:**
1. إنشاء `journal.service.ts` - 2 ساعة
2. إنشاء `useJournal.ts` - 1.5 ساعة
3. إنشاء `JournalPage.tsx` - 3 ساعات
4. إنشاء `JournalNewPage.tsx` + Form - 4 ساعات
5. إنشاء `AccountsPage.tsx` + Tree - 4 ساعات
6. إنشاء `LedgerPage.tsx` - 3 ساعات
7. إضافة Routes - 30 دقيقة
8. اختبار شامل - 3 ساعات

**الملفات المتوقع إنشاؤها:**
```
✨ src/admin/services/journal.service.ts
✨ src/admin/hooks/useJournal.ts
✨ src/admin/pages/journal/JournalPage.tsx
✨ src/admin/pages/journal/JournalNewPage.tsx
✨ src/admin/pages/journal/JournalDetailPage.tsx
✨ src/admin/pages/journal/AccountsPage.tsx
✨ src/admin/pages/journal/LedgerPage.tsx
✨ src/admin/pages/journal/components/ (10-12 ملف)
📝 src/admin/routes/index.tsx (تعديل)
```

---

### المرحلة 4: التحسينات والتفاصيل (1-2 يوم)

#### يوم 14: تحسينات عامة
```
Priority: 🟡 Medium
Complexity: ⭐⭐ (Low-Medium)
```

**المهام:**
1. إضافة Branch Filter في Reports UI - 2 ساعة
2. تحديث Permissions للأقسام الجديدة - 1 ساعة
3. إضافة Period Lock Handling - 2 ساعة
4. تحسين Error Handling - 2 ساعة
5. مراجعة شاملة - 1 ساعة

**الملفات المتوقع تعديلها:**
```
📝 src/admin/pages/reports/components/ReportsHeader.tsx
📝 src/admin/permissions/permissionKeys.ts
📝 src/admin/pages/*/components/*.tsx (Forms)
📝 src/shared/services/api.ts (إن لزم)
```

---

### جدول زمني ملخص

| المرحلة | الأيام | الأولوية | الأقسام |
|---------|--------|----------|----------|
| **المرحلة 1** | 5 أيام | 🔴 Critical | Purchases + Expenses + Profits + Treasury |
| **المرحلة 2** | 4 أيام | 🟡 High | Reports (8 تبويبات) |
| **المرحلة 3** | 4 أيام | 🟢 Medium | Journal (اختياري) |
| **المرحلة 4** | 1 يوم | 🟡 Medium | تحسينات |
| **المجموع** | **14 يوم** | - | - |

**ملاحظة:** يمكن تقليص الوقت إلى **9-10 أيام** بتأجيل Journal وبعض تبويبات Reports.

---

## 📂 الملفات المتوقع تعديلها {#files-to-modify}

### ملفات جديدة للإنشاء (New Files)

#### Services (6 ملفات)
```
✨ src/admin/services/purchases.service.ts
✨ src/admin/services/expenses.service.ts
✨ src/admin/services/treasury.service.ts
✨ src/admin/services/journal.service.ts
```

#### Hooks (4 ملفات)
```
✨ src/admin/hooks/usePurchases.ts
✨ src/admin/hooks/useExpenses.ts
✨ src/admin/hooks/useTreasury.ts
✨ src/admin/hooks/useJournal.ts
```

#### Pages - Purchases (4 ملفات + مجلد)
```
✨ src/admin/pages/purchases/PurchasesPage.tsx
✨ src/admin/pages/purchases/PurchaseNewPage.tsx
✨ src/admin/pages/purchases/PurchaseDetailPage.tsx
✨ src/admin/pages/purchases/PurchaseEditPage.tsx
✨ src/admin/pages/purchases/components/ (8-10 ملفات)
```

#### Pages - Expenses (1 ملف + مجلد)
```
✨ src/admin/pages/expenses/ExpensesPage.tsx
✨ src/admin/pages/expenses/components/ (5-7 ملفات)
```

#### Pages - Treasury (1 ملف + مجلد)
```
✨ src/admin/pages/treasury/TreasuryPage.tsx
✨ src/admin/pages/treasury/components/ (8-10 ملفات)
```

#### Pages - Journal (5 ملفات + مجلد)
```
✨ src/admin/pages/journal/JournalPage.tsx
✨ src/admin/pages/journal/JournalNewPage.tsx
✨ src/admin/pages/journal/JournalDetailPage.tsx
✨ src/admin/pages/journal/AccountsPage.tsx
✨ src/admin/pages/journal/LedgerPage.tsx
✨ src/admin/pages/journal/components/ (10-12 ملف)
```

#### Reports - New Tabs (9 ملفات)
```
✨ src/admin/pages/reports/components/tabs/ProfitsTab.tsx
✨ src/admin/pages/reports/components/tabs/BranchesTab.tsx
✨ src/admin/pages/reports/components/tabs/PaymentsTab.tsx
✨ src/admin/pages/reports/components/tabs/ProductsTab.tsx
✨ src/admin/pages/reports/components/tabs/CategoriesTab.tsx
✨ src/admin/pages/reports/components/tabs/InsuranceTab.tsx
✨ src/admin/pages/reports/components/tabs/MovementsTab.tsx
✨ src/admin/pages/reports/components/tabs/OrdersTab.tsx
✨ src/admin/pages/reports/components/tabs/AsOfTab.tsx
```

**المجموع: ~80-100 ملف جديد**

---

### ملفات موجودة للتعديل (Existing Files)

#### Routes (1 ملف)
```
📝 src/admin/routes/index.tsx
   - تحديث Purchases Route (من ComingSoon إلى PurchasesPage)
   - تحديث Expenses Route (من ComingSoon إلى ExpensesPage)
   - إضافة Treasury Routes
   - إضافة Journal Routes
```

#### Services (1 ملف)
```
📝 src/admin/services/reports.service.ts
   - إضافة Types لـ 9 تبويبات جديدة
   - إضافة Methods لـ 9 تبويبات (profits, branches, payments, ...)
   - تحديث exportCSV()
```

#### Hooks (1 ملف)
```
📝 src/admin/hooks/useReports.ts
   - إضافة 9 Hooks جديدة
   - useProfitsReport()
   - useBranchesReport()
   - usePaymentsReport()
   - ... إلخ
```

#### Reports Page (3 ملفات)
```
📝 src/admin/pages/reports/ReportsPage.tsx
   - إضافة 9 تبويبات جديدة في render
   
📝 src/admin/pages/reports/components/ReportsTabs.tsx
   - تحديث TABS array
   
📝 src/admin/pages/reports/components/ReportsHeader.tsx
   - إضافة Branch Filter (optional)
```

#### Reports Types (1 ملف)
```
📝 src/admin/pages/reports/types/report.types.ts
   - تحديث Tab type (إضافة 9 تبويبات)
   - تحديث TABS array
```

#### Reports CSV Export (1 ملف)
```
📝 src/admin/pages/reports/helpers/csvExport.ts
   - إضافة 9 CSV Exporters
   - profitsCsv()
   - branchesCsv()
   - paymentsCsv()
   - ... إلخ
```

#### Permissions (1 ملف)
```
📝 src/admin/permissions/permissionKeys.ts
   - إضافة صلاحيات الأقسام الجديدة
   - purchases.view, purchases.manage, purchases.pay
   - expenses.view, expenses.manage
   - treasury.view, treasury.manage
   - journal.view, journal.manage
```

#### Coming Soon (1 ملف) - optional
```
📝 src/admin/pages/coming-soon/ComingSoonPage.tsx
   - إزالة "purchases" و "expenses" من القائمة (اختياري)
```

**المجموع: ~10 ملفات للتعديل**

---

### ملخص الملفات

| النوع | عدد الملفات الجديدة | عدد الملفات للتعديل | المجموع |
|-------|---------------------|---------------------|----------|
| **Services** | 4 | 1 | 5 |
| **Hooks** | 4 | 1 | 5 |
| **Pages** | 11 | 1 | 12 |
| **Components** | 50-70 | 5 | 55-75 |
| **Routes** | 0 | 1 | 1 |
| **Types** | 0 | 1 | 1 |
| **Permissions** | 0 | 1 | 1 |
| **المجموع** | **~80-100** | **~10** | **~90-110** |

---

## ✅ التوصيات النهائية

### الأولويات الموصى بها

1. **ابدأ بـ Purchases** - أساسي للمخزون
2. **ثم Expenses** - أساسي للأرباح
3. **ثم Profits Tab** - أهم تقرير مالي
4. **ثم Treasury** - أساسي لإدارة السيولة
5. **ثم باقي Reports** - تحسينات
6. **أخيراً Journal** - محاسبة متقدمة (اختياري)

### نقاط مهمة

- ✅ **تحويل الهللات للريال يعمل بشكل صحيح**
- ✅ **Authentication جاهز ويعمل**
- ✅ **API Service جاهز**
- ⚠️ **يحتاج Permissions للأقسام الجديدة**
- ⚠️ **يحتاج Period Lock Handling**
- 🔴 **Purchases و Expenses حرجة للربحية**

---

## 📞 جاهز للتنفيذ

هذا التقرير يحتوي على:
- ✅ حالة كل قسم بالتفصيل
- ✅ جداول مقارنة شاملة
- ✅ قائمة المشاكل والأولويات
- ✅ خطة تنفيذ مرحلية بالأيام
- ✅ قائمة الملفات المتوقع إنشاؤها/تعديلها
- ✅ تقديرات الوقت لكل مهمة

**الوقت الإجمالي المتوقع:** 10-14 يوم عمل

---

**انتهى التقرير**
