# ملخص الـ APIs الجديدة — ملف حازم (ديسمبر 2026)

كل المسارات تحت **`/api/v1/subscriber`** ومحتاجة `Authorization: Bearer {token}`.

الملف ده فهرس بس: كل endpoint بيعمل إيه ومحتاج أنهي صلاحية. تفاصيل الـ request والـ response في ملف الميزة المكتوب جنب كل قسم.

الفولدر `docs/pdf-changes` فيه كل ملفات التغييرات اللي اتعملت من ملف حازم. ابدأ من الملف ده، وبعدين افتح ملف الميزة اللي محتاجها من نفس الفولدر.

> شكل الرد ثابت: `{ success, message, data, meta? }`. أخطاء التحقق 422 بـ `errors.{field}.0`. المبالغ كلها **بالهللة** (100 = 1 ريال) إلا لو اتقال غير كده.

---

## 1) خيارات العدسات للطلب من نقطة البيع
**الملف:** `POS_LAB_ORDER_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/lens-options` | قائمة خيارات العدسات (النوع، والطلاء، وغيرها). مع `?active_only=1` بترجع المفعّل بس لنقطة البيع | أي مستخدم |
| POST | `/lens-options` | إضافة خيار | `settings.manage` |
| PUT | `/lens-options/{id}` | تعديل خيار أو تعطيله | `settings.manage` |
| DELETE | `/lens-options/{id}` | حذف خيار | `settings.manage` |

**اتعدّل:** `POST /sales` بقى بيقبل بيانات طلب المعمل جوه `order`: العدسة، ومصدر الإطار، والـ PD، وارتفاع التركيب. و`GET /orders` و`GET /orders/{id}` بيرجعوها.

**اتعدّل:** لو `order.prescription_id` اتبعت مع البيعة، السيرفر بياخد **نسخة ثابتة من الوصفة** لوحده، وبيرجّعها في `GET /orders/{id}` في `data.order.prescription`، وده كارت «الوصفة المعتمدة للطلب». الطلبات القديمة اللي اتعملت من غير نسخة بتعرض الوصفة المربوطة بيها.

## 2) قفل الفترة المحاسبية
**الملف:** `PERIOD_LOCK_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| POST | `/treasury/period-lock` | يقفل كل الحركات لحد تاريخ معين. أي تسجيل أو تعديل بتاريخ قبله بيرجع 422 | `settings.manage` |

تاريخ القفل الحالي بيرجع في `GET /treasury` في `data.locked_until`.

## 3) القوائم المالية
**الملف:** `FINANCIAL_STATEMENTS_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/journal/statements/trial-balance` | ميزان المراجعة (`from`، `to`، `branch_id`، `include_zero`) | `journal.view` |
| GET | `/journal/statements/income-statement` | قائمة الدخل (`from`، `to`، `branch_id`) | `journal.view` |
| GET | `/journal/statements/balance-sheet` | المركز المالي (`as_of`، `branch_id`) | `journal.view` |
| GET | `/journal/statements/{statement}/export` | تصدير أي قائمة CSV بنفس الفلاتر | `journal.view` |
| GET | `/journal/ledger` | كشف حساب (`account_id`، `from`، `to`، `branch_id`) | `journal.view` |

## 4) فرع اليوم وإدارة الموظفين
**الملفات:** `EMPLOYEE_CYCLE_FOR_REACT.md` و `BRANCH_FILTER_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/auth/branch` | حالة فرع اليوم: هل لازم يختار فرع (`requires_selection`)، والفروع المتاحة | أي مستخدم |
| POST | `/auth/branch` | الموظف اللي عنده أكتر من فرع يختار فرع اليوم | أي مستخدم |
| POST | `/team/{id}/password` | إعادة تعيين باسورد موظف | `team.manage` |
| POST | `/team/{id}/logout-all` | خروج الموظف من كل الأجهزة | `team.manage` |
| POST | `/team/{id}/suspend` | إيقاف موظف: ما يقدرش يدخل ويختفي من البائعين، وفواتيره وعمولاته القديمة بتفضل | `team.manage` |
| POST | `/team/{id}/activate` | إعادة تفعيل موظف | `team.manage` |

**اتعدّل:** `GET /dashboard`، و`GET /dashboard/sales`، و`GET /reports/{tab}`، و`GET /invoices`، و`GET /orders` بقوا كلهم بيقروا فلتر **`branch_id`**.

## 5) تسوية مبيعات الشبكة (مدى / فيزا)
**الملف:** `CARD_SETTLEMENTS_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/treasury/card-settlements` | رصيد مدى والفيزا اللي لسه ما نزلش البنك لكل فرع، وسجل التسويات | `purchases.pay` + `reports.profit` |
| POST | `/treasury/card-settlements` | تسجيل نزول مبلغ في البنك مع العمولة وضريبتها | `purchases.pay` + `reports.profit` |
| POST | `/treasury/card-settlements/{id}/void` | إلغاء تسوية | `purchases.pay` + `reports.profit` |

## 6) الأصول الثابتة والإهلاك
**الملف:** `FIXED_ASSETS_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/fixed-assets` | سجل الأصول (`branch_id`، `status`) | `purchases.pay` + `reports.profit` |
| POST | `/fixed-assets` | تسجيل أصل: شراء جديد (`purchase`) أو أصل مملوك من قبل (`existing`) | `purchases.pay` + `reports.profit` |
| POST | `/fixed-assets/{id}/void` | إلغاء تسجيل أصل | `purchases.pay` + `reports.profit` |
| POST | `/fixed-assets/{id}/dispose` | بيع أو استبعاد أصل | `purchases.pay` + `reports.profit` |
| POST | `/fixed-assets/{id}/cancel-disposal` | إلغاء البيع أو الاستبعاد | `purchases.pay` + `reports.profit` |
| GET | `/fixed-assets/depreciation` | سجل الإهلاك الشهري | نفسها + كل الفروع |
| GET | `/fixed-assets/depreciation/preview?month=` | معاينة إهلاك شهر قبل تسجيله | نفسها + كل الفروع |
| POST | `/fixed-assets/depreciation` | تسجيل إهلاك الشهر (قيد لكل فرع) | نفسها + كل الفروع |
| POST | `/fixed-assets/depreciation/{id}/cancel` | إلغاء إهلاك شهر | نفسها + كل الفروع |

## 7) إقفال الضريبة (VAT)
**الملف:** `VAT_CLOSING_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/journal/vat-returns` | سجل الإقرارات | `purchases.pay` + `reports.profit` |
| GET | `/journal/vat-returns/preview?period_to=` | معاينة الضريبة المستحقة للفترة | `purchases.pay` + `reports.profit` |
| POST | `/journal/vat-returns` | إقفال الفترة الضريبية | `settings.manage` + كل الفروع |
| POST | `/journal/vat-returns/{id}/pay` | سداد الضريبة من البنك أو الصندوق | `settings.manage` + كل الفروع |
| POST | `/journal/vat-returns/{id}/cancel` | إلغاء الإقفال | `settings.manage` + كل الفروع |

## 8) إقفال السنة المالية
**الملف:** `FISCAL_YEAR_CLOSING_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/journal/fiscal-years` | السنين المقفولة والسنة الجاية للإقفال | `purchases.pay` + `reports.profit` |
| GET | `/journal/fiscal-years/preview?year=` | معاينة قيد الإقفال (الأرباح المرحّلة) | `purchases.pay` + `reports.profit` |
| POST | `/journal/fiscal-years` | إقفال السنة. أي حركة بتاريخ فيها بتترفض بعد كده | `settings.manage` + كل الفروع |
| POST | `/journal/fiscal-years/{id}/reopen` | إعادة فتح سنة | المالك بس |

## 9) الرواتب والسلف
**الملف:** `PAYROLL_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/payroll` | سجل كشوف الرواتب (`branch_id`، `year`) | `purchases.pay` + `reports.profit` |
| GET | `/payroll/preview?branch_id=&month=` | معاينة كشف الشهر: الراتب، والعمولات، وخصم السلف | `purchases.pay` + `reports.profit` |
| POST | `/payroll` | تسجيل كشف الشهر (استحقاق) | `purchases.pay` + `reports.profit` |
| POST | `/payroll/{id}/pay` | صرف الكشف من البنك أو الصندوق | `purchases.pay` + `reports.profit` |
| POST | `/payroll/{id}/cancel` | إلغاء الكشف | `purchases.pay` + `reports.profit` |
| GET | `/payroll/advances` | السلف وأرصدتها (`branch_id`، `user_id`) | `purchases.pay` + `reports.profit` |
| POST | `/payroll/advances` | تسجيل سلفة لموظف | `purchases.pay` + `reports.profit` |
| POST | `/payroll/advances/{id}/void` | إلغاء سلفة | `purchases.pay` + `reports.profit` |

## 10) التسوية البنكية
**الملف:** `BANK_RECONCILIATION_FOR_REACT.md`. لازم القيود التلقائية تكون بدأت.

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/journal/bank-reconciliations` | قائمة التسويات الشهرية | `journal.view` |
| POST | `/journal/bank-reconciliations` | رفع كشف البنك (JSON أو CSV) مع مطابقة تلقائية | `journal.manage` |
| GET | `/journal/bank-reconciliations/{id}` | تفاصيل التسوية: سطور البنك والقيود والفرق | `journal.view` |
| POST | `/journal/bank-reconciliations/{id}/auto-match` | إعادة المطابقة التلقائية | `journal.manage` |
| POST | `/journal/bank-reconciliations/{id}/match` | مطابقة يدوية لسطر بنك مع قيد | `journal.manage` |
| POST | `/journal/bank-reconciliations/{id}/unmatch` | فك مطابقة | `journal.manage` |
| POST | `/journal/bank-reconciliations/{id}/clear` | تعليم قيد إنه "مُسوّى" من غير سطر بنك | `journal.manage` |
| POST | `/journal/bank-reconciliations/{id}/unclear` | إلغاء التعليم | `journal.manage` |
| POST | `/journal/bank-reconciliations/{id}/close` | إقفال تسوية الشهر | `journal.manage` |
| POST | `/journal/bank-reconciliations/{id}/reopen` | إعادة فتح (لآخر شهر بس) | `journal.manage` |
| DELETE | `/journal/bank-reconciliations/{id}` | حذف التسوية | `journal.manage` |

## 11) تكلفة الأصناف القديمة (رصيد بدون تكلفة)
**الملف:** `OLD_ITEM_COST_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/products/unknown-cost` | الأصناف اللي عليها رصيد وتكلفتها مش معروفة | `inventory.manage` + `inventory.view_cost` |
| GET | `/products/cost-assignments?product_id=` | سجل تحديدات التكلفة | `inventory.manage` + `inventory.view_cost` |
| POST | `/products/{product}/cost-assignments` | تحديد تكلفة صنف قديم (بيعمل قيد تسوية) | `inventory.manage` + `inventory.view_cost` |
| POST | `/products/cost-assignments/{id}/cancel` | إلغاء التحديد | `inventory.manage` + `inventory.view_cost` |

**اتعدّل:** ترحيل فاتورة الشراء، واستلام البضاعة، والتحويل، والتوريد السريع بقوا بيرفضوا (422) أي صنف تكلفته مش معروفة لحد ما تتحدد.

## 12) أعمار ذمم التأمين
**الملف:** `INSURANCE_RECEIVABLES_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/insurance/receivables?insurer_id=&branch_id=` | المستحق على كل شركة تأمين متقسّم بالعمر (0–30، و31–60، و61–90، وأكتر من 90 يوم) | `insurance.view` |

التحصيل والإعدام من الشاشة دي بيستخدموا `POST /insurance/claims/{id}/payment` و`/write-off` الموجودين من مرحلة NPHIES (`../NPHIES_INSURANCE_FOR_REACT.md`).

## 13) قوالب القيود
**الملف:** `JOURNAL_TEMPLATES_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/journal/templates` | القوالب مترتبة بالاسم | `journal.view` |
| POST | `/journal/templates` | حفظ قالب قيد (الحسابات، والجانب، والمبالغ اختياري) | `journal.manage` |
| PUT | `/journal/templates/{id}` | تعديل قالب | `journal.manage` |
| DELETE | `/journal/templates/{id}` | حذف قالب | `journal.manage` |

القالب بيملا فورم القيد بس. الحفظ بيبقى بالـ `POST /journal/entries` العادي.

## 14) القيود التلقائية
**الملف:** `AUTO_JOURNAL_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/journal/auto` | هل القيود التلقائية بدأت، ومن تاريخ إيه | `journal.view` |
| POST | `/journal/auto/start` | بدء القيود التلقائية بقيود افتتاحية من الأرصدة الحالية | المالك بس + `settings.manage` |

بعد البدء، كل عملية (بيع، وشراء، ومصروف، وسند، ومرتجع، وغيرها) بتعمل قيدها لوحدها. القيد التلقائي ما ينفعش يتلغي يدوي (`POST /journal/entries/{id}/void` بيرجع 422).

## 15) مرتجع المشتريات للمورد
**الملف:** `PURCHASE_RETURNS_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| POST | `/purchases/{purchase}/returns` | إرجاع أصناف من فاتورة شراء مرحّلة، مع استرداد اختياري من المورد. بيخرج من المخزن بمتوسط التكلفة | `purchases.manage` |
| GET | `/purchase-returns` | قائمة المرتجعات (`supplier_id`، `branch_id`، `purchase_invoice_id`، `from`، `to`) | `purchases.view` |
| GET | `/purchase-returns/{id}` | تفاصيل مرتجع | `purchases.view` |

**اتعدّل:** `GET /purchases/{id}` بقى بيرجع `supplier_credit`، و`returned_qty` و`returnable_qty` لكل سطر، وقائمة `returns`.

## 16) استيراد سطور فاتورة الشراء من Excel/CSV
**الملف:** `PURCHASE_LINES_IMPORT_FOR_REACT.md`

| Method | المسار | بيعمل إيه | الصلاحية |
|---|---|---|---|
| GET | `/purchases/lines/template.csv` | تحميل نموذج CSV | `purchases.manage` |
| GET | `/purchases/lines/template` | نفس النموذج JSON (العناوين، ومثال، وملاحظات) | `purchases.manage` |
| POST | `/purchases/lines/parse` | رفع الملف (csv/xlsx، لحد 5MB و500 سطر). بيرجع السطور السليمة جاهزة لـ `POST /purchases`، وأخطاء كل سطر | `purchases.manage` |

الـ parse **مش بيحفظ حاجة**. الفرونت بيملا الفورم والمستخدم بيراجع ويحفظ.

---

## تغييرات في السلوك من غير endpoints جديدة

| التغيير | الملف |
|---|---|
| أرقام المستندات (PO، وTR، وRC، وCLM، وPR، وأرقام الطلبات والقيود) بقت عدّاد واحد للمشترك كله، فمبقتش بتتكرر بين الفروع | — |
| الفلاتر والتقارير والداشبورد بقت بتحسب اليوم بتوقيت الرياض. العمليات بين 12 و3 الصبح مبقتش بتروح على اليوم اللي قبله | `BUSINESS_TIMEZONE_FOR_REACT.md` |
| ربط الشاشات بالـ API للمشتريات والتقارير والمالية كلها في مكان واحد | `../SUBSCRIBER_API_PURCHASES_REPORTS_FINANCE.md` |

كل الـ endpoints دي موجودة في Postman: `postman/collections/project-api-v1.postman_collection.json`.
