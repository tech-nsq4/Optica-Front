# الأصول الثابتة والإهلاك — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: **المحاسبة ← قيود اليومية ← إجراءات محاسبية ← الأصول الثابتة**

> المبالغ كلها **هللة** (100 هللة = 1 ر.س). الشهر بصيغة `YYYY-MM`.

---

## 1) الجديد باختصار

| العملية | Endpoint | القيد التلقائي |
|---|---|---|
| **شراء أصل جديد** | `POST /fixed-assets` و `acquisition_type = purchase` | مدين 1210 الأصول الثابتة (التكلفة) + مدين 1150202 ضريبة المدخلات / دائن الصندوق أو البنك |
| **أصل قديم مملوك من قبل** | `POST /fixed-assets` و `acquisition_type = existing` | مدين 1210 (التكلفة) / دائن 1219 مجمع الإهلاك (الإهلاك السابق) + دائن 3100 رأس المال (الباقي) |
| **إهلاك الشهر** | `POST /fixed-assets/depreciation` | مدين 5170 مصروف الإهلاك / دائن 1219 مجمع الإهلاك، **قيد لكل فرع** |
| **بيع أو استبعاد** | `POST /fixed-assets/{id}/dispose` | مدين الصندوق أو البنك (المتحصل) + مدين 1219 (المجمع) + مدين 5180 خسارة / دائن 1210 (التكلفة) + دائن 2130 ضريبة المخرجات + دائن 4910 ربح |

### الحسابات الجديدة في الدليل

| الكود | الحساب | النوع |
|---|---|---|
| 1210 | الأصول الثابتة | أصل |
| 1219 | مجمع إهلاك الأصول الثابتة | أصل (رصيده سالب، بيقلل الأصول) |
| 4910 | أرباح بيع الأصول الثابتة | إيراد |
| 5170 | مصروف إهلاك الأصول الثابتة | مصروف |
| 5180 | خسائر استبعاد الأصول الثابتة | مصروف |

- الحسابات دي بتتضاف لوحدها أول ما تتحتاج، وبتيجي في `GET /journal` مع `role` و `is_system = true`.
- 1210 و 1219 تحت "الأصول" (1) مباشرة.

### طريقة الإهلاك (القسط الثابت)

- **القسط الشهري** = (التكلفة − قيمة الخردة − الإهلاك السابق) ÷ العمر بالشهور.
  - للأصل القديم، `useful_life_months` هو **العمر المتبقي**.
- **بداية الإهلاك:** من شهر `acquired_at` نفسه، بشهر كامل.
- **التعويض:** لو فات شهر، بيتحسب مع الشهر اللي بعده تلقائي (ملف حازم: «لو فات شهر، يُحسب مع الشهر التالي»).
  - مثال: أصل اتشترى في سبتمبر، وأول إهلاك اتسجل لشهر نوفمبر. نوفمبر هياخد سبتمبر + أكتوبر + نوفمبر.
- **آخر شهر:** بياخد الباقي، فمجموع الإهلاك بيساوي القيمة القابلة للإهلاك بالظبط.
- **شهر البيع أو الاستبعاد:** مالوش إهلاك.

---

## 2) الـ Endpoints

| العملية | Endpoint | الصلاحية |
|---|---|---|
| سجل الأصول | `GET /fixed-assets?branch_id=&status=` | `purchases.pay` + `reports.profit` |
| تسجيل أصل | `POST /fixed-assets` | `purchases.pay` + `reports.profit` |
| إلغاء تسجيل أصل | `POST /fixed-assets/{id}/void` | `purchases.pay` + `reports.profit` |
| بيع أو استبعاد | `POST /fixed-assets/{id}/dispose` | `purchases.pay` + `reports.profit` |
| إلغاء البيع أو الاستبعاد | `POST /fixed-assets/{id}/cancel-disposal` | `purchases.pay` + `reports.profit` |
| سجل الإهلاك | `GET /fixed-assets/depreciation` | `purchases.pay` + `reports.profit` + كل الفروع |
| معاينة إهلاك شهر | `GET /fixed-assets/depreciation/preview?month=2026-11` | `purchases.pay` + `reports.profit` + كل الفروع |
| تسجيل إهلاك الشهر | `POST /fixed-assets/depreciation` | `purchases.pay` + `reports.profit` + كل الفروع |
| إلغاء إهلاك | `POST /fixed-assets/depreciation/{id}/cancel` | `purchases.pay` + `reports.profit` + كل الفروع |

> **الصلاحيات (زي ملف حازم):** تبويب «إجراءات محاسبية» بيظهر لصاحب `purchases.pay`، وعرض بياناته محتاج `reports.profit`، فكل endpoint هنا محتاج **الاتنين**. اللي ناقصه واحدة منهم بياخد 403.

**الفروع:**
- كل أصل تبع **فرع**.
- الموظف المقيد بفرع بيشوف ويسجل ويبيع أصول فرعه بس. لو بعت `branch_id` لفرع تاني بياخد 403، ولو فتح أصل تبع فرع تاني بياخد 404.
- **الإهلاك** على مستوى الشركة كلها، فمحتاج المالك أو موظف "كل الفروع"، وإلا بياخد **403**.

---

## 3) سجل الأصول — `GET /fixed-assets`

| Query | الوصف |
|---|---|
| `branch_id` | اختياري |
| `status` | اختياري: `active` / `fully_depreciated` / `disposed` / `voided` |

```json
{
  "message": "Fixed assets retrieved successfully.",
  "data": {
    "assets": [
      {
        "id": 4,
        "branch_id": 1,
        "branch": { "id": 1, "code": "B1", "name": "الفرع الرئيسي" },
        "name": "جهاز فحص النظر",
        "category": "أجهزة",
        "acquisition_type": "purchase",
        "acquisition_type_label": "شراء جديد",
        "acquired_at": "2026-09-10",
        "cost": 1200000,
        "vat": 180000,
        "salvage_value": 0,
        "useful_life_months": 60,
        "monthly_depreciation": 20000,
        "opening_depreciation": 0,
        "accumulated_depreciation": 60000,
        "book_value": 1140000,
        "status": "active",
        "payment_account": "bank",
        "reference": "INV-778",
        "notes": null,
        "created_by": { "id": 1, "name": "المالك" },
        "created_at": "2026-09-10T08:00:00+00:00",
        "disposal": null,
        "voided_at": null,
        "void_reason": null,
        "voided_by": null
      }
    ],
    "totals": { "cost": 1200000, "accumulated_depreciation": 60000, "book_value": 1140000 },
    "depreciated_through": "2026-11"
  }
}
```

**الحقول:**
- `accumulated_depreciation`: الإهلاك السابق + كل الإهلاك المسجّل (من غير الملغي).
- `book_value`: التكلفة − `accumulated_depreciation`.
- `totals`: للأصول **الموجودة بس**، من غير المباعة والملغية.
- `depreciated_through`: آخر شهر اتسجل إهلاكه (أو `null`). اعرضه فوق الجدول: "الإهلاك مسجّل حتى {شهر}".

**الحالات (`status`):**

| `status` | العرض |
|---|---|
| `active` | شغّال |
| `fully_depreciated` | مُهلك بالكامل |
| `disposed` | مباع أو مستبعد، والتفاصيل في `disposal` |
| `voided` | ملغي |

---

## 4) تسجيل أصل — `POST /fixed-assets`

### شراء جديد

```json
{
  "branch_id": 1,
  "name": "جهاز فحص النظر",
  "category": "أجهزة",
  "acquisition_type": "purchase",
  "acquired_at": "2026-09-10",
  "cost": 1200000,
  "vat": 180000,
  "salvage_value": 0,
  "useful_life_months": 60,
  "payment_account": "bank",
  "reference": "INV-778",
  "notes": null
}
```

### أصل قديم مملوك من قبل

يستخدم قبل التشغيل، أو لأي أصل كان موجود من قبل البرنامج.

```json
{
  "branch_id": 1,
  "name": "أثاث المعرض",
  "acquisition_type": "existing",
  "acquired_at": "2026-12-01",
  "cost": 600000,
  "opening_depreciation": 240000,
  "useful_life_months": 24
}
```

| الحقل | مطلوب | ملاحظات |
|---|---|---|
| `branch_id` | نعم | |
| `name` | نعم | حتى 150 حرف |
| `category` | لا | نص حر (أجهزة، أثاث، حاسب آلي، سيارات...) |
| `acquisition_type` | نعم | `purchase` أو `existing` |
| `acquired_at` | نعم | تاريخ الشراء، أو تاريخ إدخال الأصل القديم. ميكونش في المستقبل، ولا في فترة مقفولة. **الإهلاك بيبدأ من شهره.** |
| `cost` | نعم | التكلفة **من غير الضريبة** |
| `vat` | لا | للشراء بس. ضريبة المدخلات، بتدخل إقرار الضريبة لوحدها |
| `salvage_value` | لا | قيمة الخردة في آخر العمر. الافتراضي 0 |
| `useful_life_months` | نعم | من 1 لـ 600. للأصل القديم = **العمر المتبقي** |
| `opening_depreciation` | لا | للأصل القديم بس. الإهلاك اللي اتعمل عليه قبل كده |
| `payment_account` | للشراء | `cash` أو `bank` |
| `reference` / `notes` | لا | رقم الفاتورة / ملاحظات |

> **للفورم:** خلي أول اختيار radio: "شراء جديد" / "أصل قديم مملوك من قبل".
> - في الشراء: اظهر الضريبة والدفع من.
> - في القديم: اظهر الإهلاك السابق، وسمّي العمر "العمر المتبقي بالشهور".
> - اعرض القسط الشهري المتوقع مباشرة: (التكلفة − الخردة − الإهلاك السابق) ÷ العمر.

**الرد:** `201` و `data.asset`.

**الأخطاء (422):**

| الحقل | الرسالة |
|---|---|
| `payment_account` | `Choose whether the asset was paid from the cash box or the bank.` |
| `opening_depreciation` | `The prior depreciation cannot exceed the cost.` |
| `salvage_value` | `The salvage value cannot exceed the remaining book value.` |
| `acquired_at` | `The date cannot be in the future.` / `Accounting period is locked until X.` |

> الشراء بيظهر في **الخزينة** (خارج من الصندوق أو البنك بالتكلفة + الضريبة) بتاريخ `acquired_at`. الأصل القديم مبيلمسش الخزينة.

---

## 5) إلغاء تسجيل أصل — `POST /fixed-assets/{id}/void`

```json
{ "reason": "تسجيل بالخطأ" }
```

- بيعكس قيد التسجيل، والشراء بيختفي من الخزينة.
- **مرفوض** لو الأصل:
  - عليه إهلاك مسجّل: `errors.asset`: `Cancel the depreciation runs of this asset first.`
  - مباع أو مستبعد: `Cancel the disposal of this asset first.`

---

## 6) إهلاك الشهر

### المعاينة — `GET /fixed-assets/depreciation/preview?month=2026-11`

```json
{
  "data": {
    "month": "2026-11",
    "period_to": "2026-11-30",
    "lines": [
      { "fixed_asset_id": 4, "name": "جهاز فحص النظر", "branch_id": 1, "monthly": 20000, "amount": 60000 }
    ],
    "branches": [{ "branch_id": 1, "amount": 60000 }],
    "total": 60000
  }
}
```

- `monthly` هو القسط العادي، و `amount` هو اللي هيتسجل.
- لو `amount` أكبر من `monthly`، يبقى فيه شهور فاتت بتتعوض. اعرض تنبيه صغير: "يشمل شهور سابقة لم تُسجل".

### التسجيل — `POST /fixed-assets/depreciation`

```json
{ "month": "2026-11" }
```

- **الرد:** `201` و `data.run`، وفيه `id`, `month`, `period_to`, `status` (`recorded` / `cancelled`), `total` و `lines` (كل أصل وفرعه ومبلغه).
- القيد بيتسجل بتاريخ **آخر يوم في الشهر**، قيد لكل فرع، عشان ربح كل فرع يبقى صح.

**القواعد:**
- مينفعش تسجل شهر **لسه مخلصش**: `The depreciation month has not ended yet.` يعني إهلاك ديسمبر من 1 يناير.
- الشهور لازم **تمشي لقدام**. مينفعش تسجل شهر قبل آخر شهر مسجّل أو يساويه: `Depreciation is already recorded through 2026-11.`
- لو مفيش حاجة مستحقة: `There is no depreciation due for this month.`

### سجل الإهلاك — `GET /fixed-assets/depreciation`

`data.runs` (الأحدث الأول) و `data.depreciated_through`.

### إلغاء إهلاك — `POST /fixed-assets/depreciation/{id}/cancel`

```json
{ "reason": "مراجعة" }
```

**مسموح لآخر إهلاك بس.** الأخطاء:

| الرسالة | المعنى |
|---|---|
| `Only the latest depreciation run can be cancelled.` | ده مش آخر إهلاك |
| `Cancel the disposal of {اسم الأصل} first.` | أصل في الإهلاك ده اتباع بعد كده |

> الشهر الملغي بيتعوض تلقائي في التسجيل اللي بعده.

---

## 7) بيع أو استبعاد — `POST /fixed-assets/{id}/dispose`

**بيع:**
```json
{ "disposed_at": "2026-12-21", "proceeds": 1000000, "vat": 150000, "account": "cash", "reason": "بيع لمحل آخر" }
```

**استبعاد (تالف، من غير فلوس):**
```json
{ "disposed_at": "2026-12-21", "reason": "تالف" }
```

| الحقل | ملاحظات |
|---|---|
| `disposed_at` | مطلوب. ميكونش قبل تاريخ الشراء ولا في المستقبل |
| `proceeds` | سعر البيع **من غير الضريبة**. الافتراضي 0 |
| `vat` | ضريبة المخرجات على البيع (لو فيه) |
| `account` | `cash` / `bank`. مطلوب لو فيه متحصل |
| `reason` | اختياري |

**الربح أو الخسارة:**
- **الحساب:** = سعر البيع − القيمة الدفترية.
- **في الرد:** بيرجع في `data.asset.disposal.gain_loss`. السالب يعني خسارة.
- **في القيد:** الربح بيروح على 4910، والخسارة على 5180.

**قبل البيع لازم إهلاك الأصل يكون متسجل لحد الشهر اللي قبل شهر البيع.** الأخطاء:

| الرسالة | الحل |
|---|---|
| `Record depreciation through 2026-11 before disposing this asset.` | سجّل إهلاك الشهر ده الأول |
| `Depreciation of this asset is recorded through 2026-11; the disposal date must be after that month.` | تاريخ البيع جوه شهر اتعمله إهلاك. ألغِ الإهلاك أو غيّر التاريخ |
| `Only an asset in service can be disposed.` | الأصل مباع أو ملغي |

> المتحصل بيظهر في **الخزينة** (داخل للصندوق أو البنك) بتاريخ `disposed_at`، والضريبة بتدخل إقرار الضريبة.

### إلغاء البيع — `POST /fixed-assets/{id}/cancel-disposal`

```json
{ "reason": "تراجع المشتري" }
```

- الأصل بيرجع `active`، وقيد البيع بيتعكس.
- أي شهور فاتته بتتعوض في الإهلاك الجاي.

---

## 8) ملاحظات للشاشة

**تبويب "الأصول الثابتة":**
- **الجدول:** الاسم، الفرع، النوع، تاريخ الشراء، التكلفة، المجمع، القيمة الدفترية والحالة.
- **فوق الجدول:** زر "إضافة أصل"، والإجماليات (`totals`).

**قسم "إهلاك الشهر":**
- **الاختيار:** اختيار شهر، والافتراضي الشهر اللي بعد `depreciated_through`، أو الشهر اللي فات.
- **التسجيل:** معاينة، وبعدها زر "سجّل إهلاك الشهر".

**أزرار كل أصل:**
- بيع / استبعاد (للـ `active` و `fully_depreciated`)
- إلغاء البيع (للـ `disposed`)
- إلغاء التسجيل (للـ `active` اللي ملوش إهلاك)

**خطوات قبل التشغيل** (من ملف حازم):
1. أدخل الأصول القديمة كـ «أصل قديم مملوك من قبل» بإهلاكها السابق.
2. اعمل كده **قبل** بدء القيود التلقائية. القيد الافتتاحي بيشيل تكلفة الأصول ومجمعها لكل فرع (مدين 1210 / دائن 1219) والفرق على رأس المال.
3. لو القيود شغالة بالفعل، الأصل القديم بيعمل قيده لوحده وقت التسجيل.

**الروتين الشهري** (من ملف حازم): «سجّل إهلاك الشهر». لو فات شهر، بيتحسب مع الشهر اللي بعده.
