# مطلوب من فريق الـ Backend

## ❌ المشكلة
الوصفة الطبية (Prescription) لا تظهر في صفحة تفاصيل الطلب

## 🔍 السبب
الـ API endpoint التالي يرجع `prescription: null`:
```
GET /api/v1/subscriber/orders/{id}
```

## ✅ الحل المطلوب
في Controller الخاص بـ Orders (غالباً `OrderController.php`)، في function الـ `show`، يجب إضافة علاقة `prescription` إلى الـ eager loading:

### قبل:
```php
$order = Order::with(['customer', 'branch'])->findOrFail($id);
```

### بعد:
```php
$order = Order::with(['customer', 'branch', 'prescription'])->findOrFail($id);
```

## 📋 البيانات المطلوبة من الوصفة
يجب أن تحتوي `prescription` على نفس البنية الموجودة في `/subscriber/prescriptions/{id}`:

```json
{
  "od": {
    "sph": "+1.00",
    "cyl": "-0.50",
    "axis": "90",
    "add": "+2.00",
    "va": "6/6"
  },
  "os": {
    "sph": "+1.25",
    "cyl": "-0.75",
    "axis": "85",
    "add": "+2.00",
    "va": "6/6"
  },
  "pd_far": "63"
}
```

**ملاحظة:** Frontend يدعم أيضاً الـ flat structure (`od_sph`, `od_cyl`, ...) لو Backend يفضلها.

## 🧪 للتأكد من الحل
بعد التعديل، الـ response المتوقع:
```json
{
  "message": "Order retrieved",
  "data": {
    "order": {
      "id": 2,
      "prescription": {
        "od_sph": "+1.00",
        "od_cyl": "-0.50",
        "od_axis": "90",
        "od_add": "+2.00",
        "od_va": "6/6",
        "os_sph": "+1.25",
        "os_cyl": "-0.75",
        "os_axis": "85",
        "os_add": "+2.00",
        "os_va": "6/6",
        "pd": "63"
      }
    }
  }
}
```

---

## الملفات المتأثرة في Frontend
- `src/admin/pages/orders/OrderDetailPage.tsx`
- `src/admin/pages/orders/components/RxTable.tsx`
- `src/admin/pages/orders/utils/normalizeOrder.ts`

الكود جاهز ومستني بيانات الوصفة من الـ API.
