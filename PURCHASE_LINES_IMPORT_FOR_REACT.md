# سطور فاتورة الشراء من Excel / CSV — دليل الفرونت (React)

تاريخ: 2026-12-22  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`  
الشاشة: **المشتريات ← فاتورة جديدة ← «استيراد السطور من ملف»**

> المبالغ في الرد كلها **هللة** (100 هللة = 1 ر.س).

---

## 1) الفكرة

ملف حازم: «بنود فاتورة الشراء من Excel».

- المستخدم يرفع ملف المورد (Excel `.xlsx` أو `.csv`).
- السيرفر **بيقرا الملف بس، ومش بيحفظ حاجة**. بيرجّع:
  - كل صف وأخطاؤه.
  - السطور السليمة جاهزة بنفس شكل `lines` بتاع `POST /purchases`.
- الفرونت **يملا جدول السطور في فورم الفاتورة**. المستخدم يراجع ويعدّل، ويختار المورد والفرع وطريقة السعر، وبعدين يحفظ بالـ `POST /purchases` العادي.
- كل قواعد فاتورة الشراء (الخصم، والضريبة، والترحيل، وتكلفة الأصناف القديمة) بتتطبق في مكان واحد زي ما هي.

---

## 2) الصلاحية

`purchases.manage`، نفس صلاحية إنشاء الفاتورة.

---

## 3) شكل الملف

- **أول صف = أسماء الأعمدة.** ترتيب الأعمدة مش مهم، وأي عمود زيادة بيتجاهل.
- **Excel:** بيتقري **أول شيت بس**.
- **CSV:** يقبل UTF-8، ويقبل ملفات Excel العربي (Windows-1256). الفاصل `,` أو `;` أو Tab، والسيرفر بيعرفه لوحده.
- **أقصى حد:** 500 سطر، وحجم الملف 5 ميجا.

| الحقل | أسماء الأعمدة المقبولة | إجباري |
|---|---|---|
| كود الصنف | `sku`, `code`, `item_code`, `الكود`, `كود`, `كود الصنف`, `رقم الصنف` | `sku` أو `barcode` |
| الباركود | `barcode`, `ean`, `upc`, `الباركود`, `باركود` | `sku` أو `barcode` |
| الاسم (للعرض بس) | `name`, `description`, `item`, `الصنف`, `اسم الصنف`, `الوصف` | لا |
| الكمية | `qty`, `quantity`, `الكمية`, `كمية`, `العدد` | نعم |
| السعر بالريال | `unit_cost_sar`, `unit_price`, `price`, `cost`, `السعر`, `سعر الوحدة`, `التكلفة` | نعم (أو `unit_cost`) |
| السعر بالهللة | `unit_cost` | بديل للي فوقه |

- **مطابقة الصنف:** بالـ `sku` الأول (مش حساس لحروف كبيرة وصغيرة)، ولو مش موجود بالـ `barcode`.
- **السعر بالريال:** لحد كسرين عشريين، ومقبول بالأرقام العربية (٣٨٠٫٥٠) وبفاصل الآلاف (1,415.50).
- **السعر بيتفسّر حسب `price_mode`** اللي المستخدم هيختاره في الفورم (`exclusive` = قبل الضريبة، `inclusive` = شامل الضريبة).

### نموذج جاهز

- `GET /purchases/lines/template.csv`: ملف CSV للتحميل (زرار «تحميل نموذج»).
- `GET /purchases/lines/template`: نفس النموذج JSON (`headers`, `sample`, `notes`).

---

## 4) `POST /purchases/lines/parse`

`multipart/form-data` فيه `file` (`.xlsx` أو `.csv` أو `.txt`).

```json
{
  "data": {
    "file_name": "supplier-invoice.xlsx",
    "rows": [
      {
        "row": 2, "sku": "fr-rb5154", "barcode": null, "name": "Clubmaster", "qty": 6, "unit_cost": 38000,
        "product": { "id": 12, "sku": "FR-RB5154", "name": "Clubmaster" },
        "errors": []
      },
      {
        "row": 4, "sku": "NOPE-1", "barcode": null, "name": "Unknown", "qty": 1, "unit_cost": 1000,
        "product": null,
        "errors": ["product not found: NOPE-1"]
      }
    ],
    "lines": [
      { "product_id": 12, "qty": 6, "unit_cost": 38000 }
    ],
    "summary": { "total_rows": 2, "valid_rows": 1, "error_rows": 1, "total_qty": 6, "subtotal": 228000 }
  }
}
```

- `row`: رقم الصف في الشيت نفسه (الصفوف الفاضية بتتجاهل)، عشان المستخدم يلاقي الغلط في ملفه.
- `lines`: السطور السليمة بس، بنفس ترتيب الملف. حطها كما هي في `lines` بتاع `POST /purchases`.
- `summary.subtotal` = مجموع الكمية × السعر قبل الخصم والضريبة. ده للعرض بس، والفاتورة بتحسب نفسها.

### أخطاء الصفوف (في `rows[].errors`، الرد 200)

| الخطأ | المعنى |
|---|---|
| `sku or barcode is required` | الصف مفيهوش كود ولا باركود |
| `product not found: X` | مفيش صنف بالكود أو الباركود ده |
| `product X does not track stock` | صنف خدمة أو عدسة مش متتبعة في المخزون، وماينفعش تتشترى بفاتورة |
| `qty must be a whole number of at least 1` | الكمية مش رقم صحيح موجب |
| `unit_cost_sar must be an amount in SAR with up to 2 decimals` | السعر غلط أو فيه أكتر من كسرين |
| `unit_cost must be a whole number of halalas` | لو الملف بعمود `unit_cost` |

### أخطاء الملف كله (422 على `file`)

| الرسالة | المعنى |
|---|---|
| `The first row must name the columns: sku or barcode, qty, and unit_cost_sar (or unit_cost in halalas).` | أسماء الأعمدة ناقصة |
| `The file is empty.` / `No data rows found in the file.` | مفيش بيانات |
| `Maximum 500 data rows allowed.` | الملف أكبر من الحد |
| `The Excel file could not be opened.` / `could not be read.` | الملف مش Excel سليم |
| `Excel files are not supported on this server yet; save the sheet as CSV UTF-8 and upload it.` | إضافة zip في PHP مش متسطبة على السيرفر |

---

## 5) الـ UX المقترح

1. في فورم فاتورة الشراء، زرار «استيراد من ملف» يفتح modal فيه رفع الملف ولينك «تحميل نموذج».
2. بعد الرفع اعرض جدول `rows`:
   - الصفوف اللي فيها `errors` بالأحمر، وجنبها رقم الصف والخطأ.
   - فوق الجدول: «6 قطع في 2 سطر سليم، و1 سطر فيه خطأ».
3. زرار **«إضافة السطور السليمة»**: يضيف `lines` لجدول الفاتورة (أو يستبدله، حسب اختيار المستخدم) ويقفل الـ modal.
4. المستخدم يكمّل المورد والفرع والتاريخ و`price_mode`، ويحفظ كمسودة أو يرحّل.
