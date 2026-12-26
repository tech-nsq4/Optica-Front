# دورة الموظف — دليل الفرونت (React)

تاريخ: 2026-12-20  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`

يغطي:

- الدخول بالجوال أو البريد أو اسم المستخدم.
- **فرع اليوم**.
- **مدير النظام**.
- صلاحية **كل الفروع**.
- **عمولات البيع**: البائع في نقطة البيع وتبويب العمولات.

> المبالغ كلها **هللة** (100 هللة = 1 ر.س). الأيام بتوقيت `Asia/Riyadh`.

---

## 1) الفكرة باختصار

```
إنشاء الموظف (شاشة المستخدمين والصلاحيات)
  → الدخول (جوال / بريد / username)
  → branch_session.requires_selection ?
       true  → شاشة "اختار فرع اليوم" → POST /auth/branch
       false → الداشبورد
  → كل الشاشات بتعرض بيانات فروعه بس
  → في نقطة البيع: يختار البائع → العمولة بتتحفظ على الفاتورة
  → المرتجع بيخصم العمولة من نفس البائع
  → المالك/المحاسب يشوف تبويب العمولات في التقارير
```

| نوع الموظف | يختار فرع اليوم؟ | يشوف إيه |
|---|---|---|
| المالك أو `all_branches: true` | لا | كل الفروع، ويقدر يفلتر بـ `branch_id` |
| مدير نظام `is_system_admin: true` | لا | كل الفروع **المعيّنة له** مع بعض، فرع أو أكتر |
| موظف على فرع واحد | لا (تلقائي) | فرعه |
| موظف على أكتر من فرع | **أيوه، كل يوم** | الفرع اللي اختاره النهارده |

---

## 2) TypeScript Types

```ts
export type BranchRef = { id: number; code: string | null; name: string };

export type BranchSession = {
  all_branches: boolean;
  is_system_admin: boolean;
  requires_selection: boolean;
  date: string;                       // "2026-12-20" (الرياض)
  working_branch: BranchRef | null;
  branches: BranchRef[];              // الفروع اللي يقدر يختار منها
};

export type AuthUser = {
  id: number;
  name: string;
  phone: string;
  username: string | null;
  email: string | null;
  all_branches: boolean;
  is_system_admin: boolean;
  default_branch_id: number | null;
  permissions?: string[];
  must_change_password: boolean;
  is_active: boolean;
};

export type LoginResponse = {
  token: string;
  token_type: 'Bearer';
  expires_at: string | null;
  must_change_password: boolean;
  user: AuthUser;
  branch_session: BranchSession;
};

export type TeamMemberPayload = {
  name: string;
  phone: string;                      // 5XXXXXXXX
  username?: string | null;           // يبدأ بحرف، 3-30، [A-Za-z0-9._-]
  email?: string | null;
  password?: string;                  // في الإنشاء بس
  password_confirmation?: string;
  title?: string | null;
  role_id: number;
  all_branches?: boolean;
  branch_scope?: 'all' | 'some';
  branch_ids?: number[];
  default_branch_id?: number | null;
  is_system_admin?: boolean;
  commission_rate?: number;           // 0 - 100، لحد رقمين عشريين
  salary?: number;                    // الراتب الشهري بالهللة، 0 = بدون راتب
  must_change_password?: boolean;
  overrides?: { permission: string; effect: 'allow' | 'deny' }[];
};

export type PosSeller = {
  id: number;
  name: string;
  title: string | null;
  role: string | null;
  is_current_user: boolean;
};

export type InvoiceCommissionFields = {
  salesperson_id: number | null;      // null = فاتورة قديمة قبل العمولات
  salesperson?: { id: number; name: string } | null;
  commission_rate: number | null;
  commission_amount: number;          // هللة. في المرتجع بيتخصم
};

export type CommissionRow = {
  salesperson_id: number;
  name: string;
  branch: string | null;
  current_rate: number;               // للعرض بس
  invoice_count: number;
  return_count: number;
  sales_net: number;
  returns_net: number;
  net_sales: number;
  sales_commission: number;
  returns_commission: number;
  commission: number;                 // صافي المستحق
};

export type CommissionsReport = {
  tab: 'commissions';
  period: { preset: string; from: string; to: string; label: string };
  commissions: CommissionRow[];
  totals: {
    invoice_count: number;
    net_sales: number;
    sales_commission: number;
    returns_commission: number;
    commission: number;
  };
  uncommissioned_sales: { invoice_count: number; sales_net: number };
};
```

---

## 3) API Client

```ts
// api/auth.ts
export const login = (body: { login?: string; phone?: string; password: string; slug?: string; remember?: boolean }) =>
  api.post<{ data: LoginResponse }>('/auth/login', body).then((r) => r.data.data);

export const getMe = () =>
  api.get<{ data: { user: AuthUser; branch_session: BranchSession } }>('/auth/me').then((r) => r.data.data);

export const getBranchSession = () =>
  api.get<{ data: { branch_session: BranchSession } }>('/auth/branch').then((r) => r.data.data.branch_session);

export const selectBranch = (branch_id: number) =>
  api.post<{ data: { branch_session: BranchSession } }>('/auth/branch', { branch_id }).then((r) => r.data.data.branch_session);

// api/pos.ts
export const getSellers = (branch_id?: number) =>
  api
    .get<{ data: { branch_id: number; default_salesperson_id: number; sellers: PosSeller[] } }>('/pos/sellers', {
      params: branch_id ? { branch_id } : {},
    })
    .then((r) => r.data.data);

// api/reports.ts
export const getCommissions = (params: { preset?: string; from?: string; to?: string; branch_id?: number }) =>
  api.get<{ data: CommissionsReport }>('/reports/commissions', { params }).then((r) => r.data.data);
```

---

## 4) الدخول

### شاشة الدخول

- خلّي **حقل واحد** اسمه "الجوال / البريد / اسم المستخدم"، وابعته كـ `login`.
- لو المستخدم كتب جوال، الـ API بيفهمه. الصيغة `5XXXXXXXX` أو `05XXXXXXXX` أو `+9665…`.
- لو البيانات غلط، الخطأ بيرجع على `errors.login`. اعرضه تحت الحقل.

```ts
const res = await login({ login: identifier, password, slug });
saveToken(res.token);
setUser(res.user);
setBranchSession(res.branch_session);

if (res.must_change_password) {
  return navigate('/change-password');
}
if (res.branch_session.requires_selection) {
  return navigate('/select-branch');
}
navigate('/');
```

### عند فتح التطبيق (refresh)

`GET /auth/me` بيرجع `branch_session`. طبّق نفس الشرط.

---

## 5) فرع اليوم

### State

خزّن `branchSession` في الـ auth store، سواء Context أو Zustand أو Redux.

```ts
const isUnrestricted = session.all_branches;         // مالك / كل الفروع
const isSystemAdmin = session.is_system_admin;       // يشوف فروعه كلها
const currentBranch = session.working_branch;        // ممكن تبقى null للمالك
```

### شاشة `/select-branch`

- اعرض `branch_session.branches` كـ cards.
- لما المستخدم يدوس على فرع:

```ts
const session = await selectBranch(branch.id);
setBranchSession(session);
queryClient.invalidateQueries();   // البيانات اتغيرت حسب الفرع
navigate('/');
```

- لو الفرع مش من فروعه، الرد `422` على `branch_id`. ده نادر، لأن القائمة جاية من السيرفر.

### Branch switcher في الهيدر

| الحالة | الشكل |
|---|---|
| `branches.length > 1` و `!all_branches` و `!is_system_admin` | dropdown بيغيّر فرع اليوم بـ `POST /auth/branch` |
| مالك / كل الفروع / مدير نظام | فلتر فروع اختياري ("كل الفروع" أو فرع واحد) بيتبعت كـ `branch_id` في الطلبات. **مش** بيستخدم `POST /auth/branch` |
| فرع واحد | اسم الفرع بس، من غير dropdown |

### Interceptor — `409 branch_selection_required`

الاختيار بيخلص آخر اليوم، فممكن أي طلب يرجع `409`:

```ts
api.interceptors.response.use(
  (r) => r,
  (error) => {
    const res = error.response;
    if (res?.status === 409 && res.data?.code === 'branch_selection_required') {
      authStore.setBranchSession(res.data.data.branch_session);
      router.navigate('/select-branch');
    }
    return Promise.reject(error);
  },
);
```

### أخطاء الفروع

| Status | معنى | UI |
|---|---|---|
| `409` + `branch_selection_required` | لازم يختار فرع اليوم | روح `/select-branch` |
| `403` | بعت `branch_id` مش من فروعه | toast "ليس لديك صلاحية على هذا الفرع" |
| `404` | فتح سجل تبع فرع تاني | صفحة "غير موجود" |

- **الموظف المقيّد:** ما تبعتش `branch_id`، السيرفر بيحطه تلقائي. ولو بعته لازم يكون فرع اليوم.
- **العملاء:** مشتركين بين كل الفروع، فمفيش فلترة فرع عليهم.

---

## 6) شاشة المستخدمين والصلاحيات — نموذج الموظف

`POST /team` (إنشاء)، `PUT /team/{id}` (تعديل)، والصلاحية `team.manage`.

### الحقول الجديدة

| الحقل | UI | ملاحظات |
|---|---|---|
| `username` | input نصي (LTR) | اختياري. للدخول. لو متكرر: `422` على `username` |
| `all_branches` | Switch "صلاحية على كل الفروع" | لو `true` اخفي اختيار الفروع |
| `branch_ids` + `default_branch_id` | multi-select + select | بيظهروا لو `all_branches = false` |
| `is_system_admin` | Checkbox "مدير نظام (يرى عمليات فروعه كلها)" | بيظهر لو `all_branches = false`. معناه يشوف كل فروعه المختارة مع بعض ومن غير اختيار فرع اليوم |
| `commission_rate` | input رقمي مع `%` (step 0.01, 0–100) | نسبة عمولة البيع. التغيير بيأثر على الفواتير الجاية بس |
| `salary` | input مبلغ بالريال (ابعته هللة) | الراتب الشهري. بيدخل كشف رواتب **الفرع الافتراضي** (`default_branch_id`). راجع `PAYROLL_FOR_REACT.md` |

### إرسال الفروع

```ts
const payload: TeamMemberPayload = form.all_branches
  ? { ...base, all_branches: true }
  : {
      ...base,
      all_branches: false,
      branch_scope: 'some',
      branch_ids: form.branch_ids,
      default_branch_id: form.default_branch_id,
      is_system_admin: form.is_system_admin,
    };
```

- اللي يقدر يدي `all_branches: true` هو المالك أو موظف عنده "كل الفروع" بس.
  - لو حد تاني حاول، الرد `422` على `all_branches`.
  - **اقفل الـ Switch** لو المستخدم الحالي `all_branches = false`.
- الرد `data.member` فيه: `username`، `all_branches`، `is_system_admin`، `commission_rate`، `branches`، `default_branch`.

### أزرار الإجراءات

| زر | Endpoint |
|---|---|
| إعادة تعيين الباسورد | `POST /team/{id}/password` |
| خروج من كل الأجهزة | `POST /team/{id}/logout-all` |
| إيقاف | `POST /team/{id}/suspend` (ما يقدرش يدخل، ويختفي من البائعين، وفواتيره وعمولاته القديمة بتفضل) |
| تفعيل | `POST /team/{id}/activate` |

---

## 7) نقطة البيع — البائع

### Dropdown "البائع" في السلة

```ts
const { data } = useQuery(['pos-sellers', branchId], () => getSellers(branchId));
const [salespersonId, setSalespersonId] = useState<number | null>(null);

useEffect(() => {
  if (data) setSalespersonId(data.default_salesperson_id);   // المستخدم الحالي
}, [data?.branch_id]);
```

- القائمة فيها موظفين **الفرع النشطين** بس.
- لو الفرع اتغير، رجّع القيمة للافتراضي.
- **النسب مش بتيجي هنا.** ما تعرضش عمولة للكاشير في الـ POS.
- اعرض علامة "أنت" جنب العنصر اللي `is_current_user`.

### إرسال البيع

```ts
await api.post('/sales', {
  idempotency_key,
  branch_id,
  customer_id,
  salesperson_id: salespersonId,   // اختياري. لو null = المستخدم الحالي
  lines,
  discount,
  payments,
});
```

| خطأ | معنى |
|---|---|
| `422` على `salesperson_id` | الموظف اتوقف أو مش في الفرع. اعمل refetch للقائمة |

### Holds (الفواتير المعلّقة)

لو بتحفظ السلة في `payload`، ضيف `salesperson_id` عليها عشان يرجع مع الاسترجاع.

---

## 8) تفاصيل الفاتورة / المرتجع

ردود `/sales` و `/invoices/{id}` و `credit-notes` و `debit` فيها:

```json
{
  "salesperson_id": 9,
  "salesperson": { "id": 9, "name": "خالد الكاشير" },
  "commission_rate": 2.5,
  "commission_amount": 1200
}
```

- **"البائع":** اعرضه دايمًا، ولو `salesperson` بـ `null` اكتب "—" (فاتورة قديمة).
- **"العمولة":** اعرضها بس لو `user.permissions` فيها `reports.profit`.
- **المرتجع:** السيرفر بيستخدم نفس البائع ونفس النسبة تلقائي. **مفيش حقل بائع** في شاشة المرتجع.

---

## 9) التقارير — تبويب العمولات

```http
GET /reports/commissions?preset=month&branch_id=1
```

- **إظهار التبويب:** بس لو `user.permissions.includes('reports.profit')`. غير كده الـ API بيرجع `403`.
- **الفلاتر:** نفس فلاتر التقارير (`preset` / `from` / `to` / `branch_id`).

### الجدول

| عمود | الحقل |
|---|---|
| الموظف | `name` |
| الفرع | `branch` |
| النسبة الحالية | `current_rate` % |
| عدد الفواتير | `invoice_count` |
| المرتجعات | `return_count` |
| صافي المبيعات (قبل الضريبة) | `net_sales` |
| عمولة المبيعات | `sales_commission` |
| خصم المرتجعات | `returns_commission` (اعرضها بالسالب) |
| **صافي العمولة** | `commission` |

- **الصف الأخير:** `totals`.
- **تحت الجدول:** لو `uncommissioned_sales.invoice_count > 0` اعرض ملاحظة:
  > يوجد {invoice_count} فاتورة بقيمة {sales_net} قبل تفعيل العمولات — بدون عمولة.
- **`current_rate`:** للعرض بس. الحساب بيستخدم النسبة المحفوظة على كل فاتورة.

### تنسيق المبالغ

```ts
export const sar = (halalas: number) =>
  (halalas / 100).toLocaleString('ar-SA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
```

---

## 10) باسورد المالك (لوحة الأدمن)

`POST /api/v1/admin/subscribers` بيقبل:

| الحقل | القواعد |
|---|---|
| `owner_password` | اختياري. 8 حروف على الأقل وفيه رقم |
| `owner_password_confirmation` | لازم يطابق `owner_password` |
| `owner_must_change_password` | boolean |

بعد الإنشاء، المالك يدخل على طول من شاشة دخول المشترك.

---

## 11) Checklist

- [ ] شاشة الدخول: حقل `login` واحد (جوال / بريد / اسم مستخدم).
- [ ] حفظ `branch_session` في الـ store بعد login / me.
- [ ] شاشة `/select-branch`.
- [ ] Interceptor لـ `409 branch_selection_required`.
- [ ] Branch switcher في الهيدر حسب نوع المستخدم.
- [ ] Toast لـ `403` على الفروع.
- [ ] نموذج الموظف: `username`، `all_branches`، `is_system_admin`، `commission_rate`.
- [ ] POS: dropdown البائع + `salesperson_id`، وكمان في الـ holds.
- [ ] تفاصيل الفاتورة: البائع دايمًا، والعمولة لو عنده `reports.profit`.
- [ ] تبويب العمولات في التقارير، بيظهر بس لو عنده `reports.profit`.
- [ ] لوحة الأدمن: باسورد المالك عند إنشاء مشترك.

---

## 12) Postman

`postman/collections/project-api-v1.postman_collection.json`

| Folder | Requests |
|---|---|
| Subscriber › Authentication | Login (username or email) · Working Branch · Select Working Branch (فيه مثال `409`) |
| Subscriber › POS | List Sellers · Create Sale (`salesperson_id`) |
| Subscriber › Team | Create / Update Member |
| Subscriber › Reports | Commissions |
| Admin › Subscribers | Create Subscriber (`owner_password`) |

---

## لسه مش متعمل

- صرف العمولة مع **مسير الرواتب**. هيعتمد على `commission` من التقرير لما الرواتب تتعمل.
