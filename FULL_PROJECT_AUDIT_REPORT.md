# OpticFlow — Full Project Audit Report

**تاريخ الفحص:** 2026-12-26  
**النطاق:** حالة الـ workspace الحالية، مراجعة ساكنة للكود والوثائق وفحوصات محلية آمنة.  
**التغييرات:** لم يتم تعديل أي ملف تطبيق أو إعداد أو dependency. هذا التقرير هو الملف الوحيد الذي أُنشئ استجابةً لطلب التدقيق.

## 1. Executive Summary

المشروع تطبيق React 19 وTypeScript وVite، به واجهات واسعة لوحدات التشغيل والمحاسبة، وطبقة مشتركة للـ API وZustand وReact Query. وجود الواجهات والخدمات لا يثبت اكتمال سير العمل أو توافق الـ API مع Backend.

النتيجة العامة: **المشروع غير جاهز لوصفه بأنه مكتمل أو متحقق منه بالكامل**. توجد مسارات مالية جديدة كثيرة قابلة للفحص من الكود، لكن ليس لدينا OpenAPI أو Postman داخل المشروع ولا تم إجراء طلبات Backend خلال هذا التدقيق. كما أن فحص TypeScript يفشل، وهناك عمليات UI غير مكتملة وملاحظات صلاحيات وأداء.

أهم النتائج المثبتة:

1. `tsc -p tsconfig.app.json --noEmit` يفشل بثلاثة أخطاء TypeScript.
2. إرجاع فاتورة المبيعات لا ينفذ API mutation؛ زر الإرسال يعيد المستخدم إلى الفاتورة فقط.
3. صفحة التقارير تنشئ استعلامات 14 تقريرًا عند فتح الصفحة، مع أن المستخدم يعرض تبويبًا واحدًا.
4. عند غياب قائمة permissions أو كونها فارغة/غير معروفة، `usePermissions` يمنح مجموعة صلاحيات افتراضية واسعة، تتضمن إدارة الفريق والإعدادات والقيود. هذا خطر مرتفع على مستوى الواجهة؛ لم نثبت تجاوز حماية Backend.
5. حماية route-level بالصلاحيات مطبقة بوضوح على POS والطلبات والموظفين فقط في شجرة التشغيل الفعلية؛ عدد من المسارات الأخرى يعتمد على حماية داخل الصفحة أو على Backend، ويجب التحقق منها إجراءً بإجراء.
6. مسارا التحويلات وZATCA يعرضان صفحة “قريبًا”، وليسا ميزتين مكتملتين.
7. يوجد تنبيه على شاشة تعديل المشتريات بأن ربط `PUT /purchases/{id}` مع النموذج غير مكتمل.
8. ملفات التوثيق تحتوي Feature Guides حديثة، لكن لا يوجد `API_DESIGN_MAPPING.md` أو Postman/OpenAPI/Swagger داخل المشروع؛ لذلك لا يمكن إثبات التطابق الشامل مع Backend.

## 2. نطاق الفحص وحدوده

- تمت مراجعة شجرة المشروع، المسارات الفعلية، الخدمات والـ hooks المشتركة، المصادقة، الصلاحيات، branch context، وحدات مالية ومخزون/شراء/تأمين، مع البحث عن TODOs واستدعاءات API.
- الـ workspace كان يحتوي تغييرات كثيرة غير محفوظة قبل هذا التقرير، منها ملفات معدلة وأخرى جديدة. النتائج تصف **الحالة الحالية** ولا تنسب التغييرات لشخص أو commit بعينه. يلزم commit baseline نظيف لإجراء مقارنة موثوقة قبل/بعد.
- لم تُرسل طلبات إلى Backend ولم يُختبر حساب أو قاعدة بيانات أو صلاحيات خادم. جميع أحكام تكامل API أدناه ساكنة ما لم يُذكر خلاف ذلك.
- لم تُنفذ اختبارات اختراق أو طلبات مؤثرة على بيانات، ولم تُكشف قيم `.env` أو أسرار.
- لم أعتبر نجاح bundling دليلًا على صحة Types أو صحة التشغيل المالي.

## 3. Architecture وملكية التطبيق

| الجزء | ملاحظات |
|---|---|
| Entry point | `src/main.tsx` يركّب React وReact Query وToastProvider ثم `src/App.tsx`. |
| التطبيق | `src/admin` يضم صفحات الإدارة، layouts، hooks، services، permissions وroutes. `src/shared` يضم API client وstore ومكونات وأدوات مشتركة. |
| Routing | `src/App.tsx` ينشئ `createBrowserRouter` وهو المسار الفعلي المستخدم من entry point. |
| State | Zustand persist باسم `opticflow-app-store` مع بيانات دخول admin وsuper-admin والفرع المختار. |
| Server state | React Query، staleTime الافتراضي 5 دقائق، retry مرة واحدة، وبدون refetch عند focus وفق `src/main.tsx`. |
| UI | Tailwind CSS v4 وLucide، واجهات عربية RTL. |
| Build | `npm run build` يشغّل `tsc -b && vite build`؛ فشل TypeScript يعني أن أمر build الكامل لن يصل إلى bundling بنجاح. |
| Scripts | `dev`, `build`, `lint`, `preview`. لا يوجد script للاختبارات. |

يوجد تعريف route tree ثانٍ مُصدّر في `src/admin/routes/index.tsx`، بينما `src/main.tsx` يستخدم `App.tsx`. الشجرتان متداخلتان ومختلفتان في عدد المسارات والحماية؛ هذا يرفع خطر تعديل تعريف غير مستخدم أو اختلاف السلوك عند إعادة توصيله.

## 4. Complete Modules Inventory

الأرقام أدناه تصف وجود تطبيق/ملفات فقط؛ لا تمثل نسبة اكتمال. **لا أضع نسب اكتمال** لعدم وجود معيار قياس قابل للإثبات أو تحقق Backend.

| Module | الحالة | الدليل/الملاحظات |
|---|---|---|
| Appointments | PARTIALLY IMPLEMENTED | صفحات وخدمات موجودة؛ fallback لفرع افتراضي في `AppointmentsPage.tsx` يحتاج تحققًا مع جلسة الفرع. |
| Dashboard | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحة وخدمتا dashboard وsales موجودة؛ صحة الاستجابة والفلترة تحتاج Backend. |
| Customers | PARTIALLY IMPLEMENTED | CRUD موجود، لكن تفاصيل العميل بها بيانات/حقول معلّمة TODO ولا تأتي من API (انظر القسم 4.1). |
| Eye exams / prescriptions | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحات، forms، validation وخدمة prescriptions موجودة؛ لا يوجد اختبار سريري/Backend. |
| Follow-ups | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحات وخدمة start-sale/close موجودة؛ يلزم تحقق حالات backend والـ permissions. |
| POS / sales / lab order | IMPLEMENTED BUT NOT RUNTIME VERIFIED | تدفق بيع وhold/restore وخيارات عدسات موجودة؛ لا يمكن إثبات عقد السيرفر أو أثر المحاسبة من static review. |
| Orders | IMPLEMENTED BUT NOT RUNTIME VERIFIED | لوحة/تفاصيل وإجراءات stage/notify/deliver. الخدمة تستخدم `GET /subscriber/orders?...` وليس مسارًا حرفيًا `/orders/board`. |
| Inventory / products | PARTIALLY IMPLEMENTED | CRUD/stock/import وتكلفة الأصناف القديمة موجودة؛ تحويلات المخزون صفحة Coming Soon. |
| Unknown-cost products | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحة وخدمة unknown-cost/cost-assignments موجودتان؛ endpoint والصلاحيات تحتاجان Backend verification. |
| Product import | PARTIALLY IMPLEMENTED | رفع/تأكيد عبر api client، لكن تنزيل CSV يتجاوز API client/token ويستخدم إعداد URL منفصلًا. |
| Invoices | PARTIALLY IMPLEMENTED | list/detail/credit notes موجودة؛ إرجاع فاتورة المبيعات لا يرسل mutation (Critical). |
| Insurance claims | IMPLEMENTED BUT NOT RUNTIME VERIFIED | مطالبات، أهلية، إرسال، دفع، إعدام، ومستحقات aging؛ لا تحقق runtime. |
| Insurance receivables | PARTIALLY IMPLEMENTED | الصفحة جديدة؛ يوجد خطأ TypeScript في تمرير `number | null` إلى setter يقبل `number | undefined`. |
| Purchases | PARTIALLY IMPLEMENTED | إنشاء/تفاصيل/ترحيل/دفعات/مرتجعات واستيراد سطور موجودة؛ شاشة تعديل المشتريات معلّمة TODO ولا توصل initialData بالنموذج. |
| Purchase returns | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحات وخدمات إنشاء وقائمة وتفاصيل؛ لم يختبر أثر قيد المورد/المخزون. |
| Suppliers | IMPLEMENTED BUT NOT RUNTIME VERIFIED | CRUD ظاهري وخدمة موجودة. |
| Expenses | IMPLEMENTED BUT NOT RUNTIME VERIFIED | list/create/edit/detail وخدمات؛ لم يتحقق القيد والتاريخ المقفل على الخادم. |
| Treasury / period lock | IMPLEMENTED BUT NOT RUNTIME VERIFIED | قيود خزينة وتسويات وقفل فترة؛ لم يتم إجراء عمليات على Backend. |
| Card settlements | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحة وخدمات ضمن treasury؛ لا تحقق من تسوية مزود أو إلغائها. |
| Journal / accounts / ledger | IMPLEMENTED BUT NOT RUNTIME VERIFIED | قيود وحسابات وكشف حساب؛ صحة الأرصدة غير مثبتة. |
| Automatic journal | IMPLEMENTED BUT NOT RUNTIME VERIFIED | status/start وواجهة قيد تلقائي؛ لم يتم التحقق من التوليد أو idempotency. |
| Journal templates | IMPLEMENTED BUT NOT RUNTIME VERIFIED | CRUD للقوالب وواجهة استخدامها؛ لم يُختبر اتزان القيود على Backend. |
| Financial statements | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحة وservice موجودتان؛ الأرقام المالية يجب مقارنتها بدفتر Backend حقيقي. |
| Payroll / advances | IMPLEMENTED BUT NOT RUNTIME VERIFIED | preview/list/pay/cancel/advances/void موجودة؛ validation على السيرفر غير مختبرة. |
| Fixed assets / depreciation | IMPLEMENTED BUT NOT RUNTIME VERIFIED | إنشاء أصل ومعاينة/تسجيل إهلاك موجود؛ الحسابات المحاسبية تحتاج حالات اختبار مستقلة. |
| VAT returns | IMPLEMENTED BUT NOT RUNTIME VERIFIED | list/preview/close/pay/cancel موجودة؛ لا تحقق من الحسابات أو القفل على Backend. |
| Fiscal year close | IMPLEMENTED BUT NOT RUNTIME VERIFIED | preview/close/reopen ومسار صفحة موجود؛ لا تحقق من صلاحية المالك/الأثر المحاسبي. |
| Bank reconciliation | IMPLEMENTED BUT NOT RUNTIME VERIFIED | صفحات وخدمات متعددة العمليات؛ لا Backend verification أو ملفات كشف فعلية. |
| Reports | PARTIALLY IMPLEMENTED | 14 استعلامًا تعمل معًا عند تحميل الصفحة؛ تواريخ custom ليست مربوطة بمدخلات المستخدم. |
| Employees / team | PARTIALLY IMPLEMENTED | صفحات وmutations وroute guard موجودة؛ hooks تحرس mutations داخليًا، لكن fallback permission العام يضعف الحماية الواجهة. |
| Roles | PARTIALLY IMPLEMENTED | CRUD وواجهة موجودة؛ route لا يطلب `roles.manage` صراحةً. |
| Branches / settings | PARTIALLY IMPLEMENTED | إعدادات وbranches موجودة؛ مساراتها لا تفرض permission guard في route tree الفعلية. |
| Signup / login / select branch | IMPLEMENTED BUT NOT RUNTIME VERIFIED | تدفقات موجودة؛ لا تحقق من OTP أو انتهاء token أو backend errors. |
| Transfers | NOT IMPLEMENTED | `/transfers` يعرض ComingSoonPage. |
| ZATCA | NOT IMPLEMENTED | `/zatca` يعرض ComingSoonPage. |
| Profile | NOT VERIFIABLE | صفحة موجودة؛ لم يتضح من الـ API inventory وجود دورة إعدادات كاملة لها. |

### 4.1 دلائل وظائف غير مكتملة داخل Modules

- `src/admin/pages/customers/CustomerDetailPage.tsx`: الفرع، موعد الفحص التالي، والوصفة تُركت بقيم TODO/فارغة بدل جلب بيانات API (الأسطر 69، 74–78 بحسب الملف الحالي).
- `src/admin/pages/customers/components/QuickAddModal.tsx`: فحص تكرار الهاتف معلّم TODO؛ احتمال قبول سجل مكرر يعتمد على Backend.
- `src/admin/pages/purchases/PurchaseEditPage.tsx`: TODO صريح لربط `PurchaseForm` مع `initialData` رغم وجود `PUT` في service.
- `src/admin/pages/invoices/InvoiceReturnPage.tsx`: TODO صريح لعملية الإرجاع، موضح تفصيليًا في قسم Critical.
- `/transfers` و`/zatca` صفحات placeholder لا تنفذ المتطلبات الوظيفية.

## 5. Complete API Integration Audit

### 5.1 طبقة النقل المشتركة

`src/shared/services/api.ts` هو fetch client المشترك. ينشئ Bearer header من Zustand persisted state؛ يستخدم `adminToken` لمسارات `subscriber/` و`token` لباقي المسارات، يرسل JSON افتراضيًا، ويحذف Content-Type عند FormData كي يضيف المتصفح multipart boundary. يتعامل مع JSON/204، 409 اختيار فرع، وبعض أخطاء 403/422. لا يوجد في الكود الذي تمت مراجعته token refresh أو معالجة مركزية واضحة لإخلاء الجلسة عند 401؛ يلزم تأكيد سياسة انتهاء token من Backend.

### 5.2 جرد ملفات الخدمات وعائلات النداءات

هذه قائمة الخدمة الفعلية في `src/admin/services/`. وجود النداء لا يثبت أن endpoint موجود أو أن response مطابق:

| Service | نطاق endpoint families في الكود | الحالة |
|---|---|---|
| appointments | appointments list/detail/create/update/status حسب service | NOT RUNTIME VERIFIED |
| auth | login/logout/me/branch/password flows | NOT RUNTIME VERIFIED |
| branches | branches list/create/update/selection-related data | NOT RUNTIME VERIFIED |
| brands, categories | CRUD لكل من brands/categories | NOT RUNTIME VERIFIED |
| customers | list/lookup/detail/create/update/delete | NOT RUNTIME VERIFIED |
| dashboard | dashboard وdashboard sales | STATICALLY IMPLEMENTED; contract not runtime verified |
| examiners | examiner list/management | NOT RUNTIME VERIFIED |
| expenses | list/detail/create/update/delete | NOT RUNTIME VERIFIED |
| financialStatements | balance sheet / income / trial balance endpoints | NOT RUNTIME VERIFIED |
| fixedAssets | assets / depreciation preview and recording | NOT RUNTIME VERIFIED |
| followups | list/start-sale/close | NOT RUNTIME VERIFIED |
| import | template metadata/upload/import job/confirm + direct CSV download | PARTIAL; download auth/config risk |
| insurance | receivables/eligibility/claims/submit/payment/write-off | NOT RUNTIME VERIFIED |
| insurers | insurer CRUD | NOT RUNTIME VERIFIED |
| inventory | product list/detail/stock/adjustment families | NOT RUNTIME VERIFIED |
| invoices | list/detail/return context/credit notes | PARTIAL; return POST absent |
| journal | templates, bank reconciliation, fiscal years, auto journals, entries, accounts and ledger | NOT RUNTIME VERIFIED |
| lensOptions | list/create/update/delete | NOT RUNTIME VERIFIED |
| orders | board/list/detail/stage/notify/deliver | NOT RUNTIME VERIFIED |
| payroll | payroll preview/list/create/pay/cancel and advance/void | NOT RUNTIME VERIFIED |
| pos | products/customers/labs/sales/holds/sellers | NOT RUNTIME VERIFIED |
| prescriptions | list/create/detail/update/amend/print | NOT RUNTIME VERIFIED |
| productCostAssignments | unknown-cost list/assignment history/create/cancel | NOT RUNTIME VERIFIED |
| purchases | list/detail/create/update/delete/post/payments/returns/lines parse/template | PARTIAL; edit UI incomplete |
| reports | 14 report GETs and export POST | PARTIAL; eager parallel requests |
| roles | list/create/update/delete | NOT RUNTIME VERIFIED |
| settings | organization settings and related settings | NOT RUNTIME VERIFIED |
| signup | account OTP/org/branch/slug/cities/areas | NOT RUNTIME VERIFIED |
| staffSchedules | list/create/update/delete | NOT RUNTIME VERIFIED |
| suppliers | list/detail/create/update/delete | NOT RUNTIME VERIFIED |
| team | list/detail/create/update/password/suspend/activate/logout-all | NOT RUNTIME VERIFIED |
| treasury | summary/entries/card settlements/provider settlements/period lock | NOT RUNTIME VERIFIED |
| vatReturns | list/preview/close/pay/cancel | NOT RUNTIME VERIFIED |

`insurance.ts` و`insurance.types.ts` مساعدات/تعريفات إضافية وليست خدمات API مستقلة بحسب مسح الاستدعاءات. لم أسرد كل overload/field في جدول مستقل لأن مرجع OpenAPI/Postman غير موجود؛ مسارات كل endpoint والـ body والـ response لا يمكن مطابقتها على Backend بشكل موثوق دون ذلك المرجع.

### 5.3 مطابقة الوثائق

- توجد Feature Guides في root لأعمار ديون التأمين، القيود التلقائية، reconciliation، settlements، إقفال السنة، الأصول، VAT، الرواتب، branch filter، قوالب اليومية، تكلفة الأصناف، وإرجاع/استيراد المشتريات وغيرها.
- لم يُعثر على `API_DESIGN_MAPPING.md` أو Postman Collection أو OpenAPI/Swagger ضمن الملفات المتاحة.
- لذلك الحالة العامة للمقارنة **NOT VERIFIABLE** خارج البنود التي لها دليل محدد. لم أعتبر endpoint موثقًا لمجرد أن تعليقًا في service يذكره.
- لا يوجد تحقق من استجابات backend الفعلية أو الصلاحيات أو القيود المالية أو branch scoping.

## 6. Authentication & Permissions

### 6.1 Findings

| البند | الحالة | الدليل / الأثر |
|---|---|---|
| تخزين token | ISSUE — High | `src/shared/store/useAppStore.ts:58–119` يستخدم Zustand `persist` ويضم `token` و`adminToken` ضمن `partialize`. و`api.ts:100–108` يقرأ token من localStorage. أي XSS ناجح ضمن origin يستطيع نظريًا قراءة token؛ لم يُعثر في البحث على `dangerouslySetInnerHTML` أو `innerHTML`، وهذا لا يلغي المخاطرة البنيوية. |
| Permission fallback | ISSUE — High | `src/admin/hooks/usePermissions.ts:92–117`: user غائب أو permissions فارغة أو role غير معروفة يؤدي إلى `DEFAULT_PERMISSIONS` الواسعة، ومنها `team.manage`, `roles.manage`, `settings.manage`, `journal.manage`. هذا يجعل الواجهة تسمح بأكثر من اللازم عندما تكون بيانات الصلاحية ناقصة. يجب أن يفرض Backend الحماية دائمًا؛ لم نختبره. |
| Route guards | PARTIAL | شجرة التشغيل `src/App.tsx:252–314` تضع ProtectedRoute على POS والطلبات والموظفين فقط؛ بقية المسارات تحت AdminProtectedRoute (مصادقة فقط) وتختلف الحماية من صفحة لأخرى. |
| Employee actions | STATIC PASS WITH CAVEAT | `useTeam.ts:15–111` يفحص `team.manage` داخل create/update/reset/suspend/activate/logout-all mutations، والموظفين/add محميان في `App.tsx:311–312`. لكن القرار يعتمد على permission fallback المذكور، وخادم Backend غير مختبر. |
| Password reset/logout all/suspend/activate | NOT RUNTIME VERIFIED | service يعرف POST paths في `team.service.ts:144–153`؛ لا إثبات runtime أو صلاحية خادم. |
| Token expiration/refresh/401 | NOT VERIFIABLE | لا يظهر refresh flow أو 401 session reset مركزي في client؛ يلزم توثيق Backend وتجربة انتهاء جلسة. |
| Hide button vs actual action | PARTIAL | team hooks فيها guard للـ mutations، لكن لا يوجد enforcement موحّد لكل إجراءات الوحدات الأخرى يمكن إثباته من route tree. |

### 6.2 ملاحظات الصلاحيات التي تحتاج Backend confirmation

التطبيق لا يمكنه جعل endpoint آمنًا بمجرد إخفاء زر أو حماية route. يجب أن يرفض Backend كل عملية بدون permission المناسبة، حتى عند استدعاء endpoint مباشرة. يلزم تأكيد مصفوفة صلاحيات لكل service/action، وبالأخص إرجاع الفواتير، الترحيل/الإلغاء، إقفال السنة وVAT، مدفوعات التأمين، وتكلفة الأصناف.

## 7. Branch System Audit

### النتائج الساكنة

- `useBranchContext.ts:3–16`: للمستخدم `all_branches` أو system admin يرجع الفرع المختار، وللمستخدم المقيد يرجع `undefined` لترك الفرع للـ Backend.
- `useBranchContextKey.ts:30–39`: يميز `all-branches` و`branch:<id>` و`working-branch:<id>` لتفادي إعادة استخدام cache عبر السياقات.
- Dashboard يضيف `branch_id` عند وجود branch id في `dashboard.service.ts:112,119`.
- Reports يبني `branch_id` اختياريًا في `ReportsPage.tsx:147–152,210`، ومفاتيح query في `useReports.ts` تتضمن branch context key. لكن تقارير متعددة تنفذ بلا داعٍ (القسم 10).
- Invoices وorders hooks تستخدم branch context في keys والـ params (انظر `useInvoices.ts`, `useOrders.ts`). خدمة orders تنادي `subscriber/orders?${qs}` (`orders.service.ts:70`) وليس `/orders/board`؛ هذا يتجنب المسار المضلل لكنه يضيف `view`/query contract يجب تأكيده مع Backend.
- `App.tsx:180–202` يسجل handler لـ409 branch selection و403 branch access عند mount. `api.ts:72–74` يمرر 409 بالـ `branch_session`، ويفحص أخطاء 422 على `branch`/`branch_id`، ويفحص 403 باستخدام field أو نصوص متعددة.
- لا تُرسل عينة طلب فعلية إلى Backend؛ لذا لا نثبت أن params تصل كما هو متوقع أو أن الخادم يطبق فرع اليوم تلقائيًا.

### الحالة حسب دليل branch filter

| القاعدة | الحالة |
|---|---|
| المقيّد لا يرسل `branch_id` في المستهلكين المعتمدين على `useBranchContext` | STATIC PASS للمستهلكين التي تمت مراجعتها؛ ليس runtime verified |
| all_branches: فرع محدد يرسل id، كل الفروع يحذف parameter | STATIC PASS حيث يتم بناء query من قيمة undefined؛ يلزم مراجعة كل service serializer/Backend |
| query key يتغير مع branch | PASS في hooks التي تستخدم `useBranchContextKey`؛ ليس ضمانًا لكل queries خارج النطاق |
| 409 يفتح اختيار الفرع | STATIC PASS عبر handler في `App.tsx` |
| أخطاء 422 branch/branch_id و403 | STATIC PARTIAL: معالجة موجودة لكنها تعتمد على بنية الحقول/النص؛ backend لم يُختبر |
| `data.branches` dashboard لا يفلتر | NOT VERIFIABLE من الكود وحده دون response حقيقي ومقارنة Backend |

## 8. Employee Cycle Audit

| الوظيفة | الحالة | الدليل |
|---|---|---|
| قفل `/employees` و`/employees/add` | PASS ساكن | `src/App.tsx:311–312` يستخدم `team.manage`. |
| Add/Edit mutations | PASS ساكن مع caveat | `src/admin/hooks/useTeam.ts:46–68` ينفذ requireTeamManage؛ Backend غير مختبر. |
| Reset password | PASS ساكن مع caveat | `useTeam.ts:70–79`; endpoint في `team.service.ts:144`. |
| Suspend/Activate | PASS ساكن مع caveat | `useTeam.ts:82–103`; endpoints في `team.service.ts:147–150`. |
| Logout all | PASS ساكن مع caveat | `useTeam.ts:106–114`; endpoint في `team.service.ts:153`. |
| فرع الموظف/الراتب/جلسات الحساب | NOT RUNTIME VERIFIED | توجد types/UI/services، لكن يلزم response فعلي ومصفوفة صلاحيات Backend. |
| ثقة permission model | ISSUE | hook mutations تعتمد على `usePermissions`, الذي يمنح default broad permissions عند غياب/فراغ القائمة. |

## 9. Financial Modules Audit

لا يوجد في المراجعة runtime ledger أو بيانات Backend تسمح بإثبات صحة القيود. كل نتائج الواجهات المحاسبية أدناه **IMPLEMENTED BUT NOT RUNTIME VERIFIED** ما لم يُذكر غير ذلك.

| المجال | تغطية الكود | ما لا يمكن إثباته |
|---|---|---|
| Sales / POS | invoices/sales, payments, holds, seller | invoice totals, commission, tax, held-cart restoration وaccounting postings على Backend |
| Purchases / returns / CSV lines | create, edit service, post, payments, return flows, parse/template | edit UI ناقص؛ inventory/AP postings، partial return semantics وCSV validation |
| Treasury / settlements | entries, provider/card settlement, period lock | bank balance, fee/tax handling, void, lock enforcement |
| Journal / automatic/template | entries/accounts/ledger/templates/auto status and start | balance validation, generated source entries, idempotency, cancellation and correct account mapping |
| Payroll | preview/list/pay/cancel/advances/void | halala conversion، salary/commission، month eligibility، duplicate rules |
| Fixed assets | create, depreciation preview/record | useful life rounding, salvage cap, branch posting, period lock |
| VAT | preview/close/pay/cancel | tax bucket calculations, rounding, payment allocation and lock |
| Fiscal year | preview/close/reopen | owner authorization, final retained earnings and reopen reversals |
| Bank reconciliation | statement/reconciliation actions | matching algorithms, duplicate statement handling, final balance |
| Financial statements | trial balance/income/balance sheet | consistency with ledger and cross-report equality |
| Insurance receivables | aging/collection/writeoff | age timezone/bucket boundaries and partial write-off/payment balances |

يلزم اختبار محاسبي مستقل ببيانات معروفة ومقارنة journal entries + account balances + source records بعد كل عملية، وليس الاكتفاء بظهور رسالة نجاح.

## 10. Code Quality & Performance

| النتيجة | مستوى التأثير | الدليل |
|---|---|---|
| 14 تقريرًا تُطلب بالتوازي عند فتح `/reports` | High | `ReportsPage.tsx:161–174` يستدعي كل hooks؛ في `useReports.ts` كل query عدا commissions بلا `enabled`، لذلك تبدأ افتراضيًا مع mount. يسبب طلبات غير لازمة وقد يرفع الحمل ويعرض أخطاء من تبويبات غير مفتوحة. |
| custom date report controls غير موصولة | Medium | `ReportsPage.tsx:140–142` يعرّف from/to كـ `undefined` مع تعليق أن اختيار التاريخ سيُضاف لاحقًا؛ خيار custom لن يرسل تاريخًا فعليًا. |
| Purchase edit form غير موصول | High | `PurchaseEditPage.tsx:110` TODO؛ service لديه `PUT` لكن وجوده لا يثبت أن الشاشة تحفظ تعديلات. |
| Route definitions مكررة | Medium | active `App.tsx` و`admin/routes/index.tsx` يحتويان تعريفات متداخلة ومختلفة؛ الثانية لا تظهر مستهلكة من entry point. |
| TODO/placeholder logic | Medium | انظر العملاء، استيراد CSV، إرجاع الفاتورة، التحويلات وZATCA. |
| ESLint | Medium/Low | 66 warning، صفر error. تتضمن dependency warnings، `no-unused-vars`, `no-explicit-any` وreact-refresh. التفاصيل أدناه. |
| Error/loading/empty | PARTIAL | توجد حالات متعددة في الصفحات، لكن لا يوجد اختبار شامل للتأكد من كل request وmutation، وبعض flows تعتمد على رسالة خطأ raw من backend. |
| Tests | ISSUE — High | لا يوجد test script ولا ملفات test/spec مكتشفة في المشروع؛ لا توجد regression safety net. |
| Accessibility/responsive | NOT VERIFIABLE | مراجعة ساكنة لم تكن اختبار متصفح/keyboard/screen reader لكل الصفحات. |

## 11. Security Findings

1. **High — token persisted in localStorage.** Zustand يpersist tokenين إلى `opticflow-app-store` (`useAppStore.ts:107–119`)، وclient يقرأهما لإضافة Authorization (`api.ts:100–108`). الضرر يتطلب XSS، ولم تظهر علامات HTML غير آمن في search عن `dangerouslySetInnerHTML`/`innerHTML`؛ مع ذلك token exposure عند XSS قائم تصميميًا.
2. **High — permissive permission fallback in UI.** `usePermissions.ts:92–117` يوسع default permissions عند غياب/فراغ/عدم معرفة الدور؛ هذا يفتح أزرار وصفحات على نطاق واسع. لا يثبت ذلك تجاوز Backend، لأن صلاحيات الخادم غير مختبرة.
3. **Medium — CSV download bypasses shared auth/config.** `import.service.ts:65–68` يبني رابطًا منفصلًا باستخدام `VITE_API_BASE_URL` و`VITE_API_PREFIX` وfallback `http://localhost:8000` بدل BASE_URL/Authorization في `api.ts`. `ProductImportPage.tsx:59–61` يفتح الرابط مباشرة. قد يذهب إلى host خاطئ أو يفشل على endpoint يتطلب Bearer؛ يتطلب تأكيد endpoint auth وبيئة التشغيل.
4. **Medium — no visible central refresh/401 handling.** API client لا يبين refresh أو clear-session عند 401؛ السلوك بعد انتهاء التوكن يحتاج تحققًا.
5. **No confirmed unsafe HTML sink found** في بحث `dangerouslySetInnerHTML` و`innerHTML`; هذا بحث نصي وليس تدقيق XSS كامل.
6. **Environment secrets:** `.env` موجود لكنه ignored ولم تُعرض قيمه. `.env.example` يحتوي `VITE_API_URL=/proxy-api/api/v1/`. Vite dev proxy يوجه `/proxy-api` إلى `https://optic-app.nasaq4.com` (`vite.config.ts:13–21`). لا يمكن استنتاج قيمة environment الفعلية الحالية أو أنها test-only دون قراءة/تأكيد قيمة محلية؛ لم أقرأ أسرارًا.

## 12. Build / ESLint / Tests Results

| الفحص | النتيجة | التفاصيل |
|---|---|---|
| TypeScript | FAIL | `tsc -p tsconfig.app.json --noEmit` exit 2: `usePurchases.ts:9` unused `PurchaseReturnDetailResponse`; `InsuranceReceivablesPanel.tsx:297` يمرر `number | null` إلى setter يقبل `number | undefined`; `JournalTemplatesDialog.tsx:36` unused `toMoney`. |
| ESLint | PASS WITH WARNINGS | exit 0، 0 errors و66 warnings عبر 519 TS/TSX files. |
| Vite bundling | PASS | شُغّل `vite build` إلى مجلد مؤقت خارج المشروع لتجنب لمس dist الموجود؛ خرج `built in 19.81s`. المجلد المؤقت نُظّف. |
| Full `npm run build` | FAIL BY TYPECHECK | script يبدأ بـ `tsc -b`، وبناءً على TypeScript errors أعلاه لا يُعد build الكامل ناجحًا. لم أصف نجاح Vite المستقل بأنه نجاح build كامل. |
| Tests | NOT RUN / NONE FOUND | لا test script في `package.json` ولا ملفات test/spec اكتُشفت ضمن source؛ لا توجد suite يمكن تشغيلها. |
| Backend manual test | NOT RUN | لم تُرسل أي طلبات إلى Backend. |

تحذيرات ESLint الـ66 تشمل أمثلة موثقة: `usePurchases.ts` و`JournalTemplatesDialog.tsx` unused vars؛ `AdminLayout.tsx` dependency ناقص؛ عدة hooks/components فيها `react-hooks/exhaustive-deps`; `RxTable.tsx` فيه `any`; `reports.service.ts` فيه explicit any؛ وملاحظات React Fast Refresh في shared utilities/components. لم تتوفر baseline lint نظيفة داخل workspace لإثبات أيها قديم وأيها أُدخل حديثًا.

## 13. Missing Features

| الميزة | الحالة | الدليل |
|---|---|---|
| Sales invoice return submission | NOT IMPLEMENTED | `InvoiceReturnPage.tsx:85–88` TODO وnavigate فقط؛ لا يوجد POST return mutation في `invoices.service.ts` (الخدمة تعرض list/detail/return context/credit notes). |
| Transfer workflows | NOT IMPLEMENTED | `/transfers` -> ComingSoonPage في `App.tsx:297`. |
| ZATCA workflows | NOT IMPLEMENTED | `/zatca` -> ComingSoonPage في `App.tsx:304`. |
| Purchase edit save UI | PARTIAL | `PurchaseEditPage.tsx:110` TODO، رغم وجود PUT service. |
| Customer detail enrichment | PARTIAL | عدة TODOs لاستخراج الفرع/الفحص والوصفات من API. |
| Report custom date range | PARTIAL | from/to ثابتان undefined. |
| Automated frontend tests | NOT IMPLEMENTED | لا scripts أو specs. |

## 14. API Documentation Mismatches / Unknowns

- لا توجد وثيقة واحدة مرجعية لجميع endpoints. لا أستطيع تصنيف APIs غير المذكورة في Feature Guides على أنها mismatch؛ الحالة الصحيحة **NOT VERIFIABLE**.
- `POST /invoices/{id}/return` غير مستخدم من واجهة إرجاع الفاتورة، وهذه فجوة تنفيذ في Frontend مثبتة، وليس مجرد اختلاف اسم.
- تنزيل CSV يستخدم URL configuration مختلفًا عن الـ client المشترك؛ توافق المضيف والـ prefix والـ auth غير مثبت.
- `GET /orders` في الخدمة يحمل query string (board view)؛ متوافق مع توجيه الدليل ألا يكون المسار `/orders/board`، لكن قيمة query contract لا يمكن حسمها دون Backend spec.
- تفاصيل response fields في الأنواع قد تكون مكتوبة يدويًا؛ دون OpenAPI/actual response لا يمكن إثبات أنها مطابقة أو أن nullability صحيحة (ومنها الخطأ الفعلي في InsuranceReceivablesPanel).
- عدم وجود Postman يجعل مقارنة headers/examples/authorization غير ممكنة.

## 15. Backend Dependencies

تأكيدات مطلوبة قبل إعلان الاكتمال:

1. توفير OpenAPI أو Postman collection محدثة تشمل كل methods، paths، body/query، response، permission، branch scope وأخطاء 401/403/409/422.
2. تأكيد ما إذا كانت صفحة sales invoice return لها endpoint حالي، وبنية body، وتوزيع المخزون والائتمان والتأمين والضريبة والقيد.
3. تأكيد 401/token expiration/refresh ومسح الجلسة، وكون CSV template endpoint يتطلب Bearer.
4. تأكيد أن كل endpoints المالية ترفض غير المصرح وتفرض `locked_until`/fiscal-year rules على Backend.
5. تأكيد branch rules في dashboard, reports/export, invoices, orders، ومخرجات users المقيدين/all_branches.
6. تأكيد response DTOs والـ nullability لكل modules الجديدة، خصوصًا التأمين والرواتب والأصول وVAT والإقفال والمطابقة البنكية.
7. استخدام test tenant/credentials آمنة لإجراء سيناريوهات end-to-end دون مساس ببيانات حقيقية.

## 16. Critical Issues

لم يثبت الفحص الساكن وحده اختراقًا أو خطأً محاسبيًا ينتج أثرًا غير قابل للعكس؛ لا توجد نتيجة Critical مؤكدة على Backend لأن Backend لم يُختبر. توجد عوائق High أدناه تمنع اعتبار الوظائف المعنية مكتملة:

| الأولوية | المشكلة | الأثر | التوصية (غير منفذة) |
|---|---|---|---|
| High | fallback صلاحيات واسع عند غياب/فراغ/دور غير معروف | واجهة تمنح إمكانيات team/roles/settings/journal للمستخدم بدل deny-by-default؛ احتمال إظهار/تشغيل إجراءات غير مقصودة | اعتماد deny-by-default عند missing/empty permission data، ثم اختبار Backend authorization لكل mutation. |
| High | إرجاع فاتورة مبيعات لا يرسل العملية | المستخدم يملأ نموذجًا ويضغط submit ثم يرجع للفاتورة دون تسجيل الإرجاع | تحديد contract من Backend ثم ربط mutation وتحديث البيانات/الأرصدة. |

## 17. High Priority Issues

1. إصلاح أخطاء TypeScript الثلاثة قبل اعتماد build كامل.
2. وصل عملية تعديل المشتريات أو تعطيل/توضيح UI بوضوح؛ لا تُعرض كأنها تحفظ.
3. جعل استعلام التقارير يعتمد على التبويب النشط فقط، وتوصيل custom dates أو إزالة خيارها حتى يصبح فعليًا.
4. مراجعة permission guards لكل route/action، وليس POS/Orders/Employees فقط، مع اختبار رفض Backend.
5. توحيد تنزيل CSV مع API base/auth أو تأكيد أنه endpoint عام، والتحقق من إعدادات host/prefix.
6. إضافة اختبارات unit/integration لأكثر المسارات حساسية (sales, returns, payroll, treasury, journal, VAT, fixed assets, insurance).

## 18. Medium Priority Issues

- إزالة/توحيد route tree غير المستخدم لتفادي الانحراف.
- مراجعة TODOs في CustomerDetail وQuickAdd duplicate phone.
- حسم token expiry/401 behavior وتسجيل الخروج عند انتهاء جلسة غير قابلة للتجديد.
- معالجة تحذيرات hooks dependencies و`any` وفصل أنواع DTO عن UI models.
- إضافة integration tests لتحويل هللة/ريال، rounding، السالب، وdate timezone/lock boundaries.
- توحيد رسائل validation وتجربة empty/error/loading على جميع endpoints.

## 19. Low Priority Issues

- تحسين تحذيرات React Fast Refresh في ملفات shared التي تجمع export components/helpers.
- فحص حجم الصفحات الكبيرة وتقسيمها حيث يصعب صيانتها، بعد قياس أثر فعلي.
- مراجعة RTL/keyboard/accessibility وresponsive عبر browser QA.
- جرد dependencies وإزالة غير المستخدم فقط بعد فحص آلي موثوق؛ لم أغيّر dependencies.

## 20. Recommended Implementation Roadmap

1. **تثبيت الأساس:** إصلاح TypeScript، ثم تشغيل `npm run build` كاملًا وتسجيل baseline lint/tests.
2. **الأمان والصلاحيات:** deny-by-default، مراجعة route/action permissions، واختبار رفض Backend؛ لا تعتمد على إخفاء الأزرار وحده.
3. **إغلاق الوظائف غير المكتملة:** sales invoice returns، purchase edit، customer data gaps؛ حسم transfers وZATCA كنطاق منفصل.
4. **تقليل الحمل وتصحيح الفلاتر:** lazy/enabled query للتقرير النشط فقط، وتفعيل custom date filters، ثم التحقق branch-by-branch.
5. **توحيد API contract:** احصل على OpenAPI/Postman، قارن كل service، واضبط DTOs وerror shapes وpagination/auth/download paths.
6. **تحقق مالي على test tenant:** حالات حسابية معروفة لكل تدفق، ومطابقة ledger + subledger + totals قبل وبعد العملية.
7. **Regression and release readiness:** أضف tests وتشغيل browser/keyboard/RTL، واحتفظ بأدلة الطلبات والاستجابات بعد حذف أي بيانات شخصية.

## 21. الإجابات النهائية

1. **هل المشروع مكتمل من ناحية Frontend؟** لا يمكن اعتباره مكتملًا؛ هناك صفحات placeholder، تدفقات ناقصة وأخطاء TypeScript.
2. **ما الوحدات المكتملة فعلًا؟** توجد وحدات ذات واجهات وخدمات متعددة، لكن لا توجد وحدة مالية يمكن وصف تكاملها الكامل بأنه verified دون اختبار Backend. الجداول في الأقسام 4 و9 تفرق بين وجود الكود وبين التحقق.
3. **ما الوحدات ذات واجهة دون ربط كامل؟** على الأقل إرجاع فاتورة المبيعات؛ تعديل المشتريات جزئي؛ `/transfers` و`/zatca` placeholders. كما توجد حقول عميل وcustom reports غير مكتملة.
4. **ما APIs الناقصة/غير المتطابقة؟** POST لإرجاع فاتورة المبيعات غير مستخدم/غير موجود في invoice service؛ بقية المطابقة العامة غير قابلة للحسم لغياب OpenAPI/Postman. تنزيل CSV له مسار إعداد/auth منفصل يحتاج تأكيد.
5. **ما أبرز مشاكل التشغيل؟** TypeScript fail، query fan-out للتقارير، fallback permission واسع، workflows ناقصة، وعدم وجود tests.
6. **هل branch/employees/permissions مطابقون للدليل؟** بعض القواعد ظاهرة ساكنًا في الكود؛ لا توجد مصادقة Backend. Employee hooks تتحقق من team.manage لكن fallback permission يجعل هذا التحقق غير موثوق عند نقص البيانات.
7. **هل توجد أخطاء مالية مؤكدة؟** لم أجد دليلًا يكفي لإثبات خطأ حساب مالي بعينه دون response/ledger حقيقي؛ لا أؤكد صحة الحسابات. توجد مخاطرة اختبار عالية بسبب غياب tests وعدم توفر Backend evidence.
8. **أعلى 10 مسائل:** (1) permissive permission fallback، (2) invoice return submit مفقود، (3) فشل TypeScript، (4) تعديل المشتريات UI غير موصول، (5) 14 طلب تقرير دفعة واحدة، (6) route permission coverage غير متسقة، (7) CSV download auth/base URL منفصل، (8) لا يوجد tests، (9) token في localStorage، (10) transfers/ZATCA غير منفذين.
9. **ترتيب الإصلاح:** اتبع roadmap في القسم 20؛ لا تبدأ بتغيير عقود API قبل استلام مرجع Backend موحد.

**الخلاصة:** هذه مراجعة ساكنة موثقة وليست شهادة جاهزية إنتاج. يجب مراجعة الأولويات أعلاه ثم تنفيذ الإصلاحات على دفعات، مع اختبارات Frontend وBackend منفصلة.
