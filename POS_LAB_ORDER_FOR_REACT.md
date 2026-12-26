# نقطة البيع — طلب تصنيع النظارة (العدسات والطلاءات) — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشة التصميم: `https://optic-front.nasaq4.com/admin/pos`، قسم **طلب تصنيع**

> المبالغ كلها **هللة** (100 هللة = 1 ر.س).

---

## 1) الجديد باختصار

| في التصميم | في الـ API | جديد؟ |
|---|---|---|
| المعمل * | `order.lab_id` | موجود |
| تاريخ التسليم * | `order.due_at` | موجود |
| نسبة العربون * (25 / 50 / 75 / 100) | `order.deposit_pct` | **قيم جديدة** |
| نوع العدسة | `order.lens_type_id` | **جديد — قائمة ديناميكية** |
| الطلاءات والإضافات | `order.coating_ids[]` | **جديد — قائمة ديناميكية** |
| اللون (اختياري) | `order.tint` | **جديد** |
| PD يمين / يسار (مم) | `order.pd_right` / `order.pd_left` | **جديد** |
| ارتفاع التركيب يمين / يسار | `order.seg_height_right` / `order.seg_height_left` | **جديد** |
| الإطار: من المحل / إطار العميل | `order.frame_source`: `store` / `customer` | **جديد** |
| ملاحظات للورشة | `order.lab_note` | موجود |
| وصفة النظر المرتبطة | `order.prescription_id` | موجود |

**نوع العدسة** و**الطلاءات والإضافات** مش ثابتين في الكود. هما قوائم لكل محل، يقدر يضيف عليها ويعدّل فيها ويحذف منها.

---

## 2) القوائم الديناميكية — `/lens-options`

### القيم الافتراضية

كل محل بياخدها أول مرة تلقائيًا:

| `kind` | الأسماء |
|---|---|
| `lens_type` | أحادية الرؤية · ثنائية البؤرة · تقدمية (بروغريسيف) · مكتبية / قراءة |
| `coating` | مضاد للانعكاس · حماية من الضوء الأزرق · فوتوكروميك (تتغمق بالشمس) · مقاوم للخدش · مستقطب |

> الافتراضيات بتتعمل **مرة واحدة بس**. لو المحل حذفها مش بترجع.

### Endpoints

| العملية | Endpoint | الصلاحية |
|---|---|---|
| عرض | `GET /lens-options` | أي مستخدم مسجّل |
| إضافة | `POST /lens-options` | `settings.manage` |
| تعديل | `PUT /lens-options/{id}` | `settings.manage` |
| حذف | `DELETE /lens-options/{id}` | `settings.manage` |

### `GET /lens-options`

Query:

| Param | الاستخدام |
|---|---|
| `active_only=1` | **نقطة البيع**: النشط بس |
| `kind=lens_type` أو `kind=coating` | نوع واحد |
| مفيش params | شاشة الإعدادات: الكل، ومعاه غير النشط |

```json
{
  "success": true,
  "message": "Lens options retrieved successfully.",
  "data": {
    "lens_types": [
      { "id": 1, "kind": "lens_type", "name": "أحادية الرؤية", "is_active": true, "sort": 1 },
      { "id": 3, "kind": "lens_type", "name": "تقدمية (بروغريسيف)", "is_active": true, "sort": 3 }
    ],
    "coatings": [
      { "id": 5, "kind": "coating", "name": "مضاد للانعكاس", "is_active": true, "sort": 1 },
      { "id": 6, "kind": "coating", "name": "حماية من الضوء الأزرق", "is_active": true, "sort": 2 }
    ]
  }
}
```

القوائم مترتبة بـ `sort`.

### `POST /lens-options`

```json
{ "kind": "coating", "name": "طبقة كارهة للماء", "is_active": true, "sort": 6 }
```

| الحقل | القواعد |
|---|---|
| `kind` | مطلوب: `lens_type` أو `coating` |
| `name` | مطلوب، 2–80 حرف، **فريد داخل نفس النوع** |
| `is_active` | اختياري، الافتراضي `true` |
| `sort` | اختياري. لو مش مبعوت بيتحط آخر القائمة |

- **الرد:** `201` و `data.lens_option`.
- **الاسم المكرر:** `422` على `name`.

### `PUT /lens-options/{id}`

```json
{ "name": "هيدروفوبيك", "is_active": false, "sort": 2 }
```

- كل الحقول اختيارية. `kind` ما ينفعش يتغير.
- `is_active: false` بيخفي الاختيار من نقطة البيع من غير ما يتحذف.

### `DELETE /lens-options/{id}`

بيحذف الاختيار. **الطلبات القديمة مش بتتأثر**، لأن الاسم محفوظ على الطلب نفسه.

---

## 3) TypeScript Types

```ts
export type LensOptionKind = 'lens_type' | 'coating';

export type LensOption = {
  id: number;
  kind: LensOptionKind;
  name: string;
  is_active: boolean;
  sort: number;
};

export type LensOptionsResponse = {
  lens_types: LensOption[];
  coatings: LensOption[];
};

export type FrameSource = 'store' | 'customer';
export type DepositPct = 25 | 50 | 75 | 100;

export type LabOrderInput = {
  lab_id: number;
  due_at: string;                     // YYYY-MM-DD (النهارده أو بعده)
  deposit_pct: DepositPct;
  prescription_id?: number | null;
  lens_type_id?: number | null;
  coating_ids?: number[];
  tint?: string | null;               // max 60
  pd_right?: number | null;           // 10–50، رقم عشري واحد
  pd_left?: number | null;
  seg_height_right?: number | null;   // 5–50، رقم عشري واحد
  seg_height_left?: number | null;
  frame_source?: FrameSource | null;
  lab_note?: string | null;           // max 500
  lab_ref?: string | null;
};

export type OrderLensDetails = {
  lens_type_id: number | null;
  lens_type: string | null;           // الاسم المحفوظ وقت البيع
  coatings: { id: number; name: string }[];
  tint: string | null;
  pd_right: number | null;
  pd_left: number | null;
  seg_height_right: number | null;
  seg_height_left: number | null;
  frame_source: FrameSource | null;
};
```

### API Client

```ts
export const getLensOptions = (params: { active_only?: boolean; kind?: LensOptionKind } = {}) =>
  api
    .get<{ data: LensOptionsResponse }>('/lens-options', {
      params: { ...params, active_only: params.active_only ? 1 : undefined },
    })
    .then((r) => r.data.data);

export const createLensOption = (body: { kind: LensOptionKind; name: string; is_active?: boolean; sort?: number }) =>
  api.post<{ data: { lens_option: LensOption } }>('/lens-options', body).then((r) => r.data.data.lens_option);

export const updateLensOption = (id: number, body: Partial<Pick<LensOption, 'name' | 'is_active' | 'sort'>>) =>
  api.put<{ data: { lens_option: LensOption } }>(`/lens-options/${id}`, body).then((r) => r.data.data.lens_option);

export const deleteLensOption = (id: number) => api.delete(`/lens-options/${id}`);
```

---

## 4) نقطة البيع — فورم طلب التصنيع

### إمتى يظهر

- لما الـ checkbox **"طلب تصنيع"** يكون مفعّل.
- **إجباري** لو في السلة عدسة طبية (صنف من فئة `lens`). من غيره السيرفر بيرجع `422` على `order`.
- **لازم عميل** (`customer_id`). العميل النقدي ما ينفعش مع طلب تصنيع.

### تحميل القوائم

```ts
const { data: lensOptions } = useQuery(['lens-options', 'active'], () => getLensOptions({ active_only: true }));
```

| الحقل | UI |
|---|---|
| نوع العدسة | `<select>` من `lensOptions.lens_types`. اختيار واحد، والقيمة `id` |
| الطلاءات والإضافات | Toggle buttons / chips من `lensOptions.coatings`. أكتر من اختيار، والقيمة `id[]` |
| اللون | input نصي، placeholder "مثال: رمادي 50%" |
| PD يمين / يسار | `<input type="number" step="0.5">` |
| ارتفاع التركيب يمين / يسار | `<input type="number" step="0.5">` |
| الإطار | Segmented: "من المحل" = `store`، "إطار العميل" = `customer` |
| نسبة العربون | أزرار 25% / 50% / 75% / 100% |

### حساب العربون

```ts
const due = invoiceTotal - insuranceShare;            // هللة
const depositNow = depositPct === 100 ? due : Math.ceil((due * depositPct) / 100);
```

> **مهم:** مجموع `payments` لازم **يساوي** `depositNow` بالظبط، مش أكتر ولا أقل. غير كده: `422` على `payments`.

مثال: عدسة 500 ر.س + 15% ضريبة = 57500 هللة. عربون 25% يبقى `Math.ceil(57500 × 0.25)` = **14375**.

### إرسال البيع — `POST /sales`

```ts
await api.post('/sales', {
  idempotency_key: crypto.randomUUID(),
  branch_id,
  customer_id,
  salesperson_id,                          // اختياري
  lines: [{ product_id: lensProductId, qty: 1 }],
  discount: 0,
  insurance_share: 0,
  order: {
    lab_id: 2,
    prescription_id: 15,
    due_at: '2026-12-28',
    deposit_pct: 25,
    lens_type_id: 3,
    coating_ids: [5, 6],
    tint: 'رمادي 50%',
    pd_right: 31.5,
    pd_left: 32,
    seg_height_right: 18,
    seg_height_left: 18.5,
    frame_source: 'customer',
    lab_note: 'بدون تلوين أطراف',
  },
  payments: [{ method: 'cash', amount: 14375 }],
});
```

- **الحقول الجديدة كلها اختيارية.** ابعت `null` أو سيبها لو المستخدم ما اختارش.
- **`coating_ids` فاضية:** ابعتها `[]` أو ما تبعتهاش.
- **الدفع بمدى أو بطاقة:** `reference` لازم يكون 6 حروف على الأقل.
- **الدفع بتحويل:** `reference` مطلوب.
- **السلال المعلّقة (holds):** احفظ قيم الفورم دي جوه `payload` عشان ترجع عند الاسترجاع.

### أخطاء الفورم

| الحقل | السبب |
|---|---|
| `order` | في السلة عدسة طبية من غير طلب تصنيع |
| `customer_id` | طلب تصنيع من غير عميل |
| `order.lab_id` | معمل غير نشط أو مش موجود |
| `order.due_at` | تاريخ قبل النهارده |
| `order.deposit_pct` | قيمة غير 25 / 50 / 75 / 100 |
| `order.lens_type_id` | الاختيار اتعطّل، أو اتحذف، أو مش من نوع العدسات |
| `order.coating_ids` | اختيار أو أكتر اتعطّل أو اتحذف |
| `order.pd_right` … `order.seg_height_left` | برّه المدى المسموح |
| `order.frame_source` | قيمة غير `store` / `customer` |
| `payments` | المجموع لا يساوي العربون |

> لو رجع `422` على `order.lens_type_id` أو `order.coating_ids`، اعمل **refetch** للـ `lens-options`، لأن القائمة اتغيّرت من شاشة الإعدادات.

---

## 5) عرض الطلب — `GET /orders/{id}`

`data.order` بقى فيه:

```json
{
  "lens_type_id": 3,
  "lens_type": "تقدمية (بروغريسيف)",
  "coatings": [
    { "id": 5, "name": "مضاد للانعكاس" },
    { "id": 6, "name": "حماية من الضوء الأزرق" }
  ],
  "tint": "رمادي 50%",
  "pd_right": 31.5,
  "pd_left": 32,
  "seg_height_right": 18,
  "seg_height_left": 18.5,
  "frame_source": "customer",
  "lab_note": "بدون تلوين أطراف",
  "deposit": 14375,
  "balance_due": 43125
}
```

- **اعرض `lens_type` و `coatings[].name`** من الطلب نفسه، مش من القائمة. دي الأسماء اللي اتحفظت وقت البيع، حتى لو الاختيار اتغيّر اسمه أو اتحذف بعد كده.
- **`frame_source`:** `store` معناها "من المحل"، و `customer` معناها "إطار العميل".
- **كارت لوحة الطلبات** (`GET /orders`) فيه `lens_type` و `frame_source` للعرض السريع.
- **`seg_height` القديم** (نص واحد) لسه بيرجع للطلبات القديمة.

### كارت «الوصفة المعتمدة للطلب» — `data.order.prescription`

- ابعت **`order.prescription_id`** بس مع البيعة. السيرفر بياخد نسخة ثابتة من الوصفة دي وقت البيع، ومش محتاج تبعت `prescription_snapshot`.
- النسخة مش بتتغيّر لو الوصفة أو ملف العميل اتعدّل بعدين.
- الوصفة لازم تكون لنفس العميل اللي في البيعة. لو مش كده، الطلب بيتعمل من غير نسخة.
- الطلبات القديمة اللي اتعملت من غير نسخة بتعرض الوصفة المربوطة بيها.
- `null` يعني الطلب مش مربوط بوصفة.

```json
"prescription": {
  "id": 7,
  "type": "distance",
  "type_label": "بعيد",
  "examined_at": "2026-11-01T09:00:00+00:00",
  "examiner": { "id": 7, "name": "د. ليان المالكي" },
  "od": { "sph": -2.25, "cyl": -0.75, "axis": 180, "add": null, "prism": null, "base": null, "va": "6/6", "summary": "−2.25 / −0.75 × 180" },
  "os": { "sph": -2.0, "cyl": -0.5, "axis": 170, "add": null, "prism": null, "base": null, "va": "6/6", "summary": "−2.00 / −0.50 × 170" },
  "pd_far": 63,
  "pd_near": null,
  "pd_od": 31.5,
  "pd_os": 31.5,
  "notes": null
}
```

| في التصميم | من الحقل |
|---|---|
| جدول OD / OS: SPH، CYL، AXIS، ADD، VA | `od.*` و `os.*` |
| PD 63 mm (31.5 / 31.5) | `pd_far` (`pd_od` / `pd_os`) |
| «بعيد» | `type_label` |
| اسم الفاحص · التاريخ | `examiner.name` · `examined_at` (اعرضه بتوقيت الرياض) |
| زرار «ملف العميل» | `data.order.customer.id` |

---

## 6) شاشة الإعدادات — إدارة العدسات والطلاءات

**الشاشة دي مش موجودة في التصميم الحالي.** محتاجة تتعمل، والمقترح جوه **إعدادات المحل**.

| العنصر | السلوك |
|---|---|
| تبويبين | "أنواع العدسات" و "الطلاءات والإضافات" |
| القائمة | `GET /lens-options` من غير `active_only`، عشان تبان العناصر المعطّلة كمان |
| إضافة | input + زر، يتبعت بـ `POST` ومعاه `kind` حسب التبويب |
| تعديل الاسم | inline edit، يتبعت بـ `PUT` و `{ name }` |
| تفعيل / تعطيل | Switch، يتبعت بـ `PUT` و `{ is_active }` |
| الترتيب | drag & drop، يتبعت بـ `PUT` و `{ sort }` لكل عنصر اتحرك |
| حذف | تأكيد، وبعده `DELETE` |

- **إظهار الشاشة:** بس لو `user.permissions` فيها `settings.manage`. غير كده الإضافة والتعديل والحذف بيرجعوا `403`.
- **بعد أي تعديل:** اعمل `invalidateQueries(['lens-options'])` عشان نقطة البيع تتحدّث.

---

## 7) Checklist

- [ ] تحميل `GET /lens-options?active_only=1` في نقطة البيع.
- [ ] نوع العدسة: select من `lens_types`.
- [ ] الطلاءات: multi-select chips من `coatings`.
- [ ] اللون، و PD يمين/يسار، وارتفاع التركيب يمين/يسار.
- [ ] الإطار: `store` / `customer`.
- [ ] أزرار العربون 25 / 50 / 75 / 100، وحساب `depositNow`، والدفع يساويه بالظبط.
- [ ] إرسال الحقول جوه `order` في `POST /sales`.
- [ ] refetch للقوائم عند `422` على `lens_type_id` / `coating_ids`.
- [ ] تفاصيل الطلب: عرض نوع العدسة والطلاءات والقياسات ومصدر الإطار.
- [ ] شاشة إعدادات لإدارة القائمتين، بتظهر بس لو عنده `settings.manage`.

---

## 8) Postman

`postman/collections/project-api-v1.postman_collection.json`

| Folder | Requests |
|---|---|
| Subscriber › Lens Options | List · Create (فيه مثال `422` مكرر) · Update · Delete |
| Subscriber › POS | Create Sale With Lab Order |
