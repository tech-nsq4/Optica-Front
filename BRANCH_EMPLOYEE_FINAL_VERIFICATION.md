# تدقيق التحقق النهائي — الفرع ودورة الموظف

**النطاق:** مراجعة التغييرات الحالية مقابل `BRANCH_FILTER_FOR_REACT.md` و`EMPLOYEE_CYCLE_FOR_REACT.md`. لا يوجد تعديل لكود التطبيق أو Postman، ولم يُرسل طلب فعلي إلى Backend.

## الملخص التنفيذي

النتيجة **PARTIALLY IMPLEMENTED**. Dashboard وReports وInvoices وOrders تدعم branch_id للمستخدم الذي يملك all_branches ويختار فرعًا؛ لكن branch context الحالي يمرر working_branch.id أيضًا للمستخدم المقيّد، وهذا خطأ تنفيذ وفق القاعدة المحسومة: المقيّد لا يرسل branch_id. العملاء لا يفلترون بالفرع. توجد إضافات البائع والعمولة والراتب وأوامر الموظفين، لكن صلاحيات إدارة الموظفين غير مطبقة على المسارات والأزرار، والتعافي من 422 للبائع لا يضمن استبدال البائع غير الصالح بعد refetch. نجاح build لا يثبت عقد API أو صلاحيات الخادم.

## الملفات العشرون والتغييرات المرتبطة بالنطاق

## نتيجة الإصلاحات المحددة اللاحقة

هذا القسم يحل محل تقييمات الفرع القديمة أدناه/أعلاه التي سُجلت قبل الإصلاحات، ويعكس حالة الكود بعد التعديلات الحالية.

| البند | النتيجة الحالية | الدليل |
|---|---|---|
| Employee permissions | **FIXED** في الواجهة: routes محمية بـ`ProtectedRoute permission="team.manage"`، وكل mutation يعيد رفضًا قبل service call عند غياب الصلاحية. هذا لا يثبت Backend authorization. | `src/App.tsx:255-256`; `src/admin/hooks/useTeam.ts:15-16,46-111`. |
| Branch context للمستخدم المقيّد | **FIXED** للشاشات الأربع: `useBranchContext` يرجع undefined للمقيّد؛ للـall_branches/system admin يعيد الاختيار أو undefined لكل الفروع. | `src/admin/hooks/useBranchContext.ts:3-16`; ReportsPage يستعمله في `ReportsPage.tsx:144,151,210`. |
| React Query cache contexts | **FIXED**: branch identity صريح في مفاتيح Dashboard/Reports/Invoices/Orders، وإزالة placeholder data من Dashboard sales وInvoices تمنع إظهار بيانات فرع سابق أثناء الانتقال. | `useBranchContext.ts:30-38`; `useAdminDashboard.ts:12,26`; `useReports.ts:8-21,30-176`; `useInvoices.ts:17`; `useOrders.ts:29`. |
| Seller 422 recovery | **FIXED في كود الواجهة**: refetch فعلي، حفظ id المرفوض ومنع إرساله ثانية؛ يختار default صالحًا مختلفًا، ثم مستخدم الجلسة الحالي إذا كان مختلفًا. إذا لم يوجد بديل، يوقف الإرسال حتى يختار المستخدم بائعًا آخر. | `InvoicePanel/index.tsx:93-96,104-107,119-125,180,252-273`; `SellerSection.tsx:7-12`. Backend behavior remains untested. |
| Branch errors | **FIXED في كود المعالجة**: 403 يتعرف على أخطاء branch/branch_id أو رسائل عربية/إنجليزية دلالية؛ 422 يعطي رسالة فرع واضحة. 409 الحالي بقي كما هو. | `src/shared/services/api.ts:62-82`. |

**ملاحظة نطاق:** `useBranchContext` كان مشتركًا مع وحدات أخرى خارج الدليل. حُفظ سلوكها السابق باستعمال `useEffectiveBranchContext` في مصروفات/مشتريات/مخزون/دفتر/خزينة/فريق، بدل تغيير request behavior غير مطلوب هناك.

**التحقق:** آخر Build بعد التعديلات ناجح بـexit code 0. ESLint كامل المستودع ناجح بـ0 أخطاء و66 تحذيرًا. الملفات ذات الصلة بها التحذيرات الثمانية نفسها المسجلة سابقًا، ولا توجد تحذيرات جديدة ضمن نطاق الإصلاح. اختبار سيناريوهات Backend/permissions والشبكة لم يُنفذ، ولذلك تظل **NEEDS BACKEND TEST**.

## الملفات العشرون والتغييرات المرتبطة بالنطاق

| الملف | التغيير |
|---|---|
| `src/App.tsx` | handlers لـ409/403، مسار اختيار الفرع، حماية POS والطلبات؛ employee routes بلا permission gate. |
| `src/admin/hooks/useCustomers.ts` | إزالة branch filter من العملاء المشتركين. |
| `src/admin/pages/employees/AddEmployeePage.tsx` | username/system admin/commission/salary والتحقق وتحويل ريال إلى هللة. |
| `src/admin/pages/employees/EmployeesPage.tsx` | reset password وlogout-all والتفعيل/الإيقاف. |
| `src/admin/pages/employees/components/BranchesSection.tsx` | حقل الراتب الشهري. |
| `src/admin/pages/employees/components/EmployeeModal.tsx` | عرض الراتب بالريال وإرساله بالهللات. |
| `src/admin/pages/employees/components/shared/EmpInput.tsx` | تمرير خصائص مدخلات الأرقام. |
| `src/admin/pages/employees/components/ResetEmployeePasswordDialog.tsx` | نافذة reset password. |
| `src/admin/pages/invoices/components/detail/InvoiceInfoCard.tsx` | عرض البائع والعمولة المشروطة بالصلاحية. |
| `src/admin/pages/pos/POSPage.tsx` | تمرير branchId واستعادة salesperson_id. |
| `src/admin/pages/pos/components/InvoicePanel/index.tsx` | seller default، إرسال salesperson_id، معالجة 422 وحفظ hold. |
| `src/admin/pages/pos/components/InvoicePanel/SellerSection.tsx` | اختيار البائع حسب الفرع. |
| `src/admin/pages/pos/components/PendingModal.tsx` | إعادة salesperson_id من hold. |
| `src/admin/pages/pos/hooks/usePOSHoldManagement.ts` | حفظ salesperson_id في hold. |
| `src/admin/services/invoices.service.ts` | أنواع حقول البائع والعمولة. |
| `src/admin/services/pos.service.ts` | sellers endpoint وأنواع hold/salesperson. |
| `src/admin/pages/reports/ReportsPage.tsx` | branch_id للتقارير والتصدير وتقييد تبويب العمولة. |
| `src/admin/services/reports.service.ts` | endpoint/types للعمولات وPOST export blob. |
| `src/admin/services/team.service.ts` | أنواع الموظف والراتب وطرق الإجراءات. |
| `src/shared/services/api.ts` | معالجة 409/403 وطلبات FormData وBlob. |

بعض الملفات بها تغييرات أوسع سابقة، مثل POS lab order وتصميم التقارير؛ الصف أعلاه يقتصر على النطاق المطلوب ولا ينسب كامل diff إلى هذا الدليل.

## جدول بنود الدليل

| البند | الحالة | الدليل |
|---|---|---|
| Dashboard GET /dashboard و/dashboard/sales يدعمان branch_id | PARTIALLY IMPLEMENTED | `dashboard.service.ts:110-120` يضيفانه عند تلقي branchId؛ لكن `useBranchContext.ts:11-15` يعيد working_branch.id للمقيّد فيرسل خطأ حسب قاعدة الإرسال المحسومة. query keys في `useAdminDashboard.ts:11-25`. المقارنة تعرض `data.branches` مباشرة من response دون فلترة محلية في `BranchesRevenue.tsx:6-25` و`DashboardHeader.tsx:79`؛ لا يمكن إثبات أن الخادم يعيد جميع الفروع دون طلب فعلي. |
| حذف branch_id عند «كل الفروع» | VERIFIED للمسارات المفحوصة | الخدمات تضيفه فقط عند وجود رقم؛ التصدير في `ReportsPage.tsx:203-211`. |
| Reports GET مع branch_id مشروط بنوع المستخدم والاختيار | PARTIALLY IMPLEMENTED | `ReportsPage.tsx:147-174` و`useReports.ts:30-161` يضمان branch_id ويفصلان cache keys؛ إلا أن selectedBranchId مصدره branch context وقد يحتوي working_branch للمقيّد. |
| Export POST body ويشمل branch_id اختياري | VERIFIED (مطابقة للكود والدليل) | `reports.service.ts:643-655`، `ReportsPage.tsx:203-211`; CSV/backend غير مجرب. |
| Invoices GET /invoices، branch_id فقط لمستخدم all_branches اختار فرعًا | PARTIALLY IMPLEMENTED | `useInvoices.ts:11-17` يستعمل `useBranchContext`؛ لذلك يرسل working_branch.id للمقيّد. المسار صحيح، لكن قيمة الفرع يجب أن تكون undefined للمقيّد. |
| Orders board endpoint | PARTIALLY IMPLEMENTED | `orders.service.ts:67-70` يطلب GET /orders?view=board (المسار صحيح وليس /orders/board)، لكن branch_id يضاف للمقيّد عبر `useBranchContext`; يجب ألا يرسل. تأكيد view=board يتطلب Backend. |
| branch context للمستخدم المقيّد | PARTIALLY IMPLEMENTED | `useBranchContext.ts:9-15` يرسل working_branch.id. دليل الموظف `EMPLOYEE_CYCLE_FOR_REACT.md:266` يقول لا ترسل branch_id، بينما دليل الفلتر العام يوجه بإرساله؛ يلزم توحيد التعليمات. |
| 409 branch_selection_required | VERIFIED (واجهة فقط) | `api.ts:62-65`، `App.tsx:150-164` يحفظ session وينقل إلى select-branch؛ لم يختبر رد الخادم. |
| 403 branch access | PARTIALLY IMPLEMENTED | `api.ts:66-70` يطابق نصًا إنجليزيًا محددًا في message ثم App يعرض toast. لا يغطي صيغًا أخرى. |
| 422 branch errors | PARTIALLY IMPLEMENTED | `api.ts:48-59` يحفظ errors لكن يعرض أول خطأ بصورة عامة؛ لا توجد معالجة مخصصة لـerrors.branch/errors.branch_id. |
| العملاء بلا branch filter | VERIFIED | `useCustomers.ts:8-17` لا يضيف branch_id ولا branch إلى query key. |
| POS sellers endpoint/types | IMPLEMENTED BUT NOT VERIFIED | `pos.service.ts:295-299` GET /subscriber/pos/sellers مع branch_id اختياري؛ response type افتراض مطابق للدليل، دون رد backend. |
| seller default وتحديث القائمة بعد 422 | PARTIALLY IMPLEMENTED | `SellerSection.tsx:14-21` يضبط الافتراضي عند تغير branch_id فقط. invalidate في `InvoicePanel/index.tsx:239-241` قد يجلب نفس الفرع ولا يعيد ضبط البائع غير الصالح. |
| salesperson_id في طلب البيع | VERIFIED (كود) | `InvoicePanel/index.tsx:210-220,235-242`. لا تحقق backend. |
| seller محفوظ في hold ويرجع عند الاستعادة | VERIFIED (كود) | `usePOSHoldManagement.ts:39-46`, `PendingModal.tsx:12,29`, `POSPage.tsx:119-123`, `InvoicePanel/index.tsx:114-119`. |
| البائع والعمولة بتفاصيل الفاتورة | IMPLEMENTED BUT NOT VERIFIED | الحقول في `invoices.service.ts:73-76` والعرض في `InvoiceInfoCard.tsx:34,75-78`; endpoint response غير مثبت. |
| إخفاء العمولة دون reports.profit | VERIFIED (واجهة) | `InvoiceInfoCard.tsx:34,75-78`; صلاحية Backend غير مختبرة. |
| تقرير العمولات وresponse fields | IMPLEMENTED BUT NOT VERIFIED | types/service في `reports.service.ts:469-500,643-648`، ربط الصفحة `ReportsPage.tsx:145-174`. |
| صلاحية commissions tab | VERIFIED (واجهة) | `ReportsPage.tsx:145` يتطلب * أو reports.profit. |
| خصم المرتجعات بالسالب والتنبيه | VERIFIED (واجهة) | `CommissionsTab.tsx:17-30,70,89`؛ يعرض علامة ناقص على absolute ويظهر uncommissioned sales. |
| reset password وlogout-all endpoints | IMPLEMENTED BUT NOT VERIFIED | POST methods في `team.service.ts:143-153` وواجهات `EmployeesPage.tsx:225-226`. صلاحيات/آثار backend غير مجربة. |
| suspend/activate | IMPLEMENTED BUT NOT VERIFIED | POST methods في `team.service.ts:146-150` وأزرار الموظفين؛ backend غير مجرب. |
| حماية إدارة الموظفين بـteam.manage | INCORRECT IMPLEMENTATION | `useTeam.ts:16-26` يحمي القراءة فقط. mutation hooks غير محمية، ومسارا `/employees` و`/employees/add` في `App.tsx:255-256` بلا ProtectedRoute، بعكس POS/orders `App.tsx:208-210`. يمكن للواجهة إظهار/محاولة إجراءات غير مصرح بها. |
| salary شهري والتحويل ريال/هللة | VERIFIED (تحويل UI) | `AddEmployeePage.tsx:90-91,121`; `EmployeeModal.tsx:17,28`; `BranchesSection.tsx:67`. وحدة response تحتاج تأكيدًا من Backend. |
| owner_password | NOT IMPLEMENTED | لم يظهر owner_password أو /admin/subscribers في src. الدليل يحدده كـ Main Admin endpoint `EMPLOYEE_CYCLE_FOR_REACT.md:417-423`؛ لا توجد شاشة/route إنشاء مشترك في نطاق React الحالي، فلا ينتمي إلى نموذج الموظف. |

## مطابقة endpoints والطرق

| العملية | المسار/الطريقة في الكود | الحالة |
|---|---|---|
| Dashboard | GET subscriber/dashboard وsubscriber/dashboard/sales | مطابق؛ branch_id query اختياري. |
| Reports | GET subscriber/reports/{tab} وsubscriber/reports/commissions | مطابق للدليل، response غير مختبر. |
| Export | POST subscriber/reports/export مع JSON body | مطابق للدليل؛ Blob يحتاج اختبار تنزيل فعلي. |
| Invoices | GET subscriber/invoices | مطابق للدليل. |
| Orders board | GET subscriber/orders?view=board | path مطابق؛ تأكيد view=board من Backend مطلوب. |
| Sellers | GET subscriber/pos/sellers | مطابق للدليل. |
| Team actions | POST subscriber/team/{id}/password, logout-all, suspend, activate | مطابق للمسارات المذكورة؛ الصلاحيات غير مختبرة. |

## الصلاحيات والمخاطر

1. **حرج:** مسارات وأزرار إدارة الفريق غير gated بـteam.manage. hook يعطل قراءة القائمة فقط ولا يمنع mutations.
2. **عالٍ:** branch_id للمستخدم المقيّد يرسله branch context الحالي؛ يجب أن يكون undefined حتى يطبق الخادم فرع اليوم.
3. **متوسط:** refetch sellers بعد 422 لا يضمن اختيار seller صالح لأن effect يعتمد فقط على branch_id.
4. **متوسط:** 403 يتطلب substring بعينه؛ 422 لا يقدّم تفسيرًا خاصًا لأخطاء branch/branch_id.
5. **متوسط:** حقول invoice/commission typed لكن لم تُثبت من response حقيقي.
6. **منخفض:** صحة logout-all ونتيجة إبطال الجلسات لا تثبتها الواجهة.

## تحذيرات ESLint الثمانية

آخر تشغيل سجل exit code 0 وثمانية تحذيرات:

| الموضع | التقييم |
|---|---|
| `App.tsx:164` نقص navigate/setBranchSession في dependencies | جديد مع effect تسجيل branch interceptor. |
| `EmployeesPage.tsx:32` members dependency تتغير كل render | قديم؛ السطر موجود في HEAD. |
| `InvoicePanel/index.tsx:119` onDraftApplied dependency | قديم؛ effect draft موجود في HEAD. |
| `InvoicePanel/index.tsx:139` state dependency | قديم/غير متعلق بتعديلات البائع. |
| `InvoicePanel/index.tsx:197` hook dependency | قديم/غير متعلق بالنطاق. |
| `InvoicePanel/index.tsx:225` hook dependency | قديم/غير متعلق بالنطاق. |
| `InvoicePanel/index.tsx:226` hook dependency | قديم/غير متعلق بالنطاق. |
| `reports.service.ts:208` any | قديم/خارج نطاق commission types الجديدة. |

«قديم» هنا يعني موجود قبل تغييرات البنود الحالية بحسب مقارنة HEAD، وليس حكمًا على تاريخ نشره.

## Build والاختبارات المطلوبة

آخر نتيجة build فعلية مسجلة بعد التغييرات: `npm.cmd run build` نجح، exit code 0، وVite أنهى في 14.88 ثانية. ESLint exit code 0 مع التحذيرات أعلاه. لم يجر اختبار Backend، ولا أدعي نجاح أي endpoint.

يلزم اختبار Network فعلي لهذه الحالات: فرع محدد مقابل كل الفروع على dashboard/reports/invoices/orders؛ 409 و403 و422؛ مستخدم مقيّد مقابل مالك/مدير؛ seller 422 ثم refetch؛ hold/restore؛ response تفاصيل فاتورة قديمة وجديدة ووحدة العمولة؛ كل team actions بصلاحيات مختلفة؛ salary read/write بوحدة هللة؛ commission returns/summary؛ وتنزيل export CSV.

## تصحيح تفسيري لقاعدة branch_id

تفسير نتيجة هذا التقرير محسوم وفق التفصيل الذي أوضحته المراجعة: `branch_id` **مدعوم** على الشاشات الأربع، لكنه لا يُرسل إلا من مستخدم all_branches (أو دور يملك اختيار الفلتر) بعد اختيار فرع بعينه. اختيار «كل الفروع» يعني حذف الحقل، والمستخدم المقيّد يعتمد على working_branch في الخادم ولا يرسل الحقل. عبارة Checklist «كل الشاشات الأربعة بتبعت branch_id» متناقضة مع جدول أنواع المستخدمين؛ تُقرأ هنا على أنها «كل الشاشات الأربعة تدعم branch_id». وبناءً عليه فإن إرسال working_branch.id من `useBranchContext.ts:11-15` للمقيّد خطأ تنفيذ في الاستخدام المشترك من Dashboard وReports وInvoices وOrders، وليس مجرد تعارض غير محسوم بين الدليلين.

## الخلاصة

التوافق **جزئي** وليس VERIFIED بالكامل. أهم نقاط العرقلة: حماية team.manage في المسارات والإجراءات، حذف branch_id للمستخدم المقيّد، وضمان إعادة ضبط البائع بعد 422. البنود التي تعتمد على API response أو صلاحيات Backend تظل غير متحققة حتى تشغيل طلب فعلي. owner_password غير منفذ لأنه يخص إنشاء مشترك Main Admin، لا دورة موظف Subscriber.

