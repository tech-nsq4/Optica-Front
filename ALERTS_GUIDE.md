# دليل التنبيهات (Alerts)

## 📍 موقع التنبيهات
التنبيهات تظهر في **Dashboard** في قسم "يحتاج انتباهك"

## 🔄 مصدر البيانات
التنبيهات بتيجي من API:
```
GET /subscriber/dashboard
```

## 📦 Structure المتوقع من Backend

```typescript
interface DashboardAlert {
  id: number | string;
  title: string;      // العنوان الرئيسي
  sub: string;        // النص التفصيلي
  type: string;       // zatca | order | inventory | certificate
  badge?: string;     // الـ label (اختياري)
}
```

## 🎯 متى تظهر التنبيهات؟

### 1. فواتير زاتكا المرفوضة
```json
{
  "id": 1,
  "title": "فاتورة INV-2024-00123 مرفوضة",
  "sub": "خطأ في رقم التعريف الضريبي · BR-KSA-05",
  "type": "zatca",
  "badge": "زاتكا"
}
```
**متى؟** عند رفض فاتورة من API زاتكا

---

### 2. طلبات نظارات متأخرة
```json
{
  "id": 2,
  "title": "طلب J-1044 تجاوز موعده",
  "sub": "متأخر يومين · العميل: أحمد المالكي",
  "type": "order",
  "badge": "متأخر"
}
```
**متى؟** عند تجاوز تاريخ التسليم المتوقع

---

### 3. نفاد المخزون
```json
{
  "id": 3,
  "title": "نفاد مخزون عدسات Acuvue Oasys",
  "sub": "متبقي: 2 علب · الحد الأدنى: 10",
  "type": "inventory",
  "badge": "مخزون"
}
```
**متى؟** عند وصول المخزون للحد الأدنى

---

### 4. شهادات قاربت على الانتهاء
```json
{
  "id": 4,
  "title": "شهادة فرع التحلية تنتهي بعد 30 يوماً",
  "sub": "جدّدها من إعدادات زاتكا",
  "type": "certificate",
  "badge": "شهادة"
}
```
**متى؟** قبل انتهاء شهادة زاتكا بـ 30 يوم

---

## 💻 كود Backend المطلوب

### Laravel Example:
```php
public function getDashboard()
{
    $alerts = [];
    
    // Check ZATCA rejected invoices
    $rejectedInvoices = Invoice::where('zatca_status', 'rejected')
        ->where('created_at', '>=', now()->subDays(7))
        ->get();
    
    foreach ($rejectedInvoices as $invoice) {
        $alerts[] = [
            'id' => $invoice->id,
            'title' => "فاتورة {$invoice->invoice_number} مرفوضة",
            'sub' => $invoice->zatca_error_message,
            'type' => 'zatca',
            'badge' => 'زاتكا'
        ];
    }
    
    // Check late orders
    $lateOrders = Order::where('expected_date', '<', now())
        ->where('status', '!=', 'delivered')
        ->get();
    
    foreach ($lateOrders as $order) {
        $daysLate = now()->diffInDays($order->expected_date);
        $alerts[] = [
            'id' => "order-{$order->id}",
            'title' => "طلب {$order->order_number} تجاوز موعده",
            'sub' => "متأخر {$daysLate} يوم · العميل: {$order->customer_name}",
            'type' => 'order',
            'badge' => 'متأخر'
        ];
    }
    
    // Check low inventory
    $lowStock = InventoryItem::whereRaw('stock <= min_stock')
        ->get();
    
    foreach ($lowStock as $item) {
        $alerts[] = [
            'id' => "inv-{$item->id}",
            'title' => "نفاد مخزون {$item->name}",
            'sub' => "متبقي: {$item->stock} · الحد الأدنى: {$item->min_stock}",
            'type' => 'inventory',
            'badge' => 'مخزون'
        ];
    }
    
    return response()->json([
        'data' => [
            'alerts' => $alerts,
            // ... rest of dashboard data
        ]
    ]);
}
```

---

## 🧪 للتجربة (Development فقط)

الكود الحالي فيه mock data للتجربة. لحذفها وعرض البيانات الحقيقية فقط:

في ملف: `src/admin/pages/dashboard/components/AlertsPanel.tsx`

**احذف السطور من 6 إلى 24** (الـ mock data)

---

## ✅ ملخص

| الحالة | متى تظهر | Type |
|--------|---------|------|
| فاتورة مرفوضة | عند رفض زاتكا | `zatca` |
| طلب متأخر | تجاوز تاريخ التسليم | `order` |
| نفاد مخزون | الكمية < الحد الأدنى | `inventory` |
| شهادة قاربت تخلص | قبل الانتهاء بـ30 يوم | `certificate` |

---

## 📞 للدعم
إذا كان الـ Backend مش راجع alerts، تواصل مع فريق الـ Backend علشان يضيفوا الـ logic المطلوب.
