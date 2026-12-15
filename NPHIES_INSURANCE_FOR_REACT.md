# نفيس / التأمين — ملخص للفرونت (React)

تاريخ: 2026-12-14  
المشروع: Laravel Optic-app (API v1)  
الوضع الحالي: **محلي بـ Fake gateway** — التطبيق لا يتصل بنفيس مباشرة بعد.

---

## 1) الفكرة باختصار

```
عميل مؤمَّن
  → (اختياري) تحقق أهلية
  → بيع POS مع insurance_share > 0
  → النظام ينشئ مطالبة draft تلقائيًا
  → Submit (Fake محليًا / بوابة الرياض لاحقًا → نفيس)
  → سداد من الشركة أو تحويل المبلغ على العميل
```

- التطبيق **لا يكلم نفيس مباشرة**.
- يكلم `InsuranceGateway`:
  - `fake` الآن
  - `http` لاحقًا → بوابة على سيرفر الرياض → نفيس

---

## 2) Auth

كل endpoints المشترك تحتاج:

```http
Authorization: Bearer {subscriber_token}
Accept: application/json
```

Login:

```http
POST /api/v1/subscriber/auth/login
```

```json
{
  "phone": "502223345",
  "password": "password",
  "slug": "go2",
  "remember": true
}
```

---

## 3) شركات التأمين (للـ dropdown)

**ليست من نفيس.** قائمة محلية من المنصة.

```http
GET /api/v1/subscriber/insurers
```

صلاحية: `insurance.view`

عند إنشاء/تعديل عميل اربط التأمين بـ `insurer_id` من هذه القائمة:

```http
POST /api/v1/subscriber/customers
PUT  /api/v1/subscriber/customers/{id}
```

حقول التأمين مع العميل:

| حقل | معنى |
|---|---|
| `insurer_id` | ID من جدول insurers |
| `policy_no` | رقم الوثيقة |
| `member_no` | رقم العضوية (اختياري) |
| `class` | فئة الوثيقة (اختياري) |
| `optical_cap` | سقف النظارات **بالهللة** |
| `starts_at` / `expires_at` | صلاحية الوثيقة |

ملاحظة: المبالغ كلها **هللة** (100 هللة = 1 ر.س).

---

## 4) الأهلية (Eligibility)

اختياري قبل البيع. يحفظ نتيجة التحقق (لا ينشئ مطالبة بيع).

```http
POST /api/v1/subscriber/insurance/eligibility
```

```json
{
  "customer_id": 1,
  "branch_id": 5
}
```

أو من ملف العميل:

```http
POST /api/v1/subscriber/customers/{customer}/eligibility
```

صلاحية: `insurance.eligibility`

العميل لازم يكون عنده `national_id`.

رد تقريبي:

```json
{
  "message": "Eligibility checked successfully.",
  "data": {
    "eligibility": {
      "status": "eligible",
      "request_id": "...",
      "policies": [
        { "label": "Optical Cover", "reference": "POL-FAKE-001" }
      ]
    },
    "claim": {
      "id": 1,
      "type": "eligibility",
      "status": "approved"
    }
  }
}
```

حالات `eligibility.status` (Fake):

| status | معنى |
|---|---|
| `eligible` | مؤهل |
| `inactive` | وثيقة غير نشطة |
| `not_found` | غير موجود |
| `unavailable` | تعذر التحقق |

---

## 5) إنشاء المطالبة (الأهم للـ UI)

المطالبة **لا تُنشأ من شاشة منفصلة**.  
تُنشأ تلقائيًا عند البيع إذا `insurance_share > 0`.

```http
POST /api/v1/subscriber/sales
```

مثال (منتج سعره 13000 + ضريبة 15% = 14950، حصة تأمين 4000):

```json
{
  "idempotency_key": "uuid-جديد-كل-مرة",
  "branch_id": 5,
  "customer_id": 1,
  "lines": [
    { "product_id": 2, "qty": 1 }
  ],
  "discount": 0,
  "insurance_share": 4000,
  "payments": [
    { "method": "cash", "amount": 10950, "meta": { "tendered": 11000 } }
  ]
}
```

قواعد:

- لازم `customer_id` (مش walk-in)
- `insurance_share` ≤ سقف الوثيقة `optical_cap`
- المبلغ اللي يدفعه العميل = `total - insurance_share`
- النتيجة: فاتورة + دفعة تأمين `pending` + صف في `claims` بحالة `draft`

---

## 6) شاشة التأمين (claims)

مطابقة تقريبية لـ `designe/Subscriber/insurance.html`.

### قائمة المطالبات

```http
GET /api/v1/subscriber/insurance/claims?status=&insurer=
```

صلاحية: `insurance.view`  
ملاحظة: لا ترجع سجلات `type=eligibility`.

شكل عنصر المطالبة:

```json
{
  "id": 3,
  "uuid": "...",
  "number": "CLM-0007",
  "type": "claim",
  "type_label": "مطالبة",
  "status": "draft",
  "status_label": "مسودة",
  "amount": 4000,
  "approved_amount": null,
  "gateway_ref": null,
  "rejection_reason": null,
  "currency": "SAR",
  "customer": { "id": 1, "name": "...", "phone": "..." },
  "insurer": { "id": 1, "name": "Bupa Arabia", "nphies_payer_id": "INS-BUPA" },
  "invoice": { "id": 12, "number": "INV-B1-000007" },
  "branch": { "id": 5, "code": "B1", "name": "go" }
}
```

### حالات status

| status | عربي | أزرار مقترحة في UI |
|---|---|---|
| `draft` | مسودة | إرسال |
| `submitted` | مُرسلة | انتظار / تحديث |
| `approved` | موافق عليها | تسجيل السداد |
| `partially_approved` | موافقة جزئية | سداد + تحويل الفرق على العميل |
| `rejected` | مرفوضة | تحويل على العميل |
| `paid` | مدفوعة | — |

### إرسال مطالبة

```http
POST /api/v1/subscriber/insurance/claims/{id}/submit
```

صلاحية: `insurance.submit`  
`{id}` = `claim.id` من الـ List (مش رقم الفاتورة).

إرسال كل المسودات:

```http
POST /api/v1/subscriber/insurance/claims/submit-drafts
```

### تسجيل سداد الشركة

```http
POST /api/v1/subscriber/insurance/claims/{id}/payment
```

```json
{
  "amount": 4000,
  "reference": "BUPA-PAY-1",
  "paid_at": "2026-12-14"
}
```

- `amount`: هللة  
- `reference`: رقم إيصال/تحويل الشركة (اختياري لكن مفيد)

صلاحية: `insurance.payment`

### تحويل على العميل (رفض / جزئي)

```http
POST /api/v1/subscriber/insurance/claims/{id}/write-off
```

يقلل `insurance_share` على نفس الفاتورة ويزود المتبقي على العميل.  
**لا ينشئ فاتورة جديدة.**

---

## 7) Webhook (Backend فقط — مش للـ React عادة)

```http
POST /api/v1/webhooks/insurance
```

بدون Bearer. توقيع HMAC-SHA256 في الهيدر `X-Insurance-Signature`.  
يستخدمه الـ gateway لما نفيس يرد متأخر (`pending` → نهائي).

الفرونت يعتمد على تحديث الحالة بعد Submit أو إعادة جلب List.

---

## 8) صلاحيات مطلوبة في الواجهة

| Permission | الاستخدام |
|---|---|
| `insurance.view` | قائمة المطالبات + قائمة الشركات |
| `insurance.eligibility` | زر تحقق الأهلية |
| `insurance.submit` | إرسال مطالبة / إرسال المسودات |
| `insurance.payment` | تسجيل سداد / تحويل على العميل |

---

## 9) ما الذي يبنيه React الآن؟

1. **ملف العميل / POS**
   - اختيار شركة من `GET /insurers`
   - حفظ تأمين العميل
   - (اختياري) زر أهلية
   - في البيع: حقل/مودال `insurance_share` عند وجود تأمين ساري

2. **شاشة التأمين `Insurance/Index`**
   - جدول claims + فلتر status/insurer
   - زر إرسال للمسودة
   - زر إرسال كل المسودات
   - زر تسجيل سداد
   - زر تحويل على العميل عند الرفض

3. **لا تبنِ اتصال نفيس من الفرونت**
   - كل الإرسال عبر Laravel API فقط

---

## 10) Postman

الكولكشن محدّث:

- مجلد `Subscriber → Insurance`
- طلب `POS → Create Sale With Insurance`

ملفات:

- `postman/collections/project-api-v1.postman_collection.json`
- `postman/environments/local.postman_environment.json`

متغيرات مفيدة: `claim_id`, `claim_uuid`, `insurance_webhook_secret`

---

## 11) لاحقًا (مش مطلوب من React الآن)

عند ربط سيرفر الرياض:

```env
INSURANCE_GATEWAY=http
INSURANCE_GATEWAY_URL=...
INSURANCE_GATEWAY_TOKEN=...
```

نفس الـ APIs بالضبط — لا تغيير في عقود الفرونت.

---

## 12) مراجع داخل المشروع

- ديزاين الشاشة: `designe/Subscriber/insurance.html`
- Mapping: `docs/API_DESIGN_MAPPING.md` (S20)
- Config: `config/insurance.php`
- Service: `app/Services/Subscriber/InsuranceClaimService.php`
