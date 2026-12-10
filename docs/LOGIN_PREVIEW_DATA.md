# Login Preview Data

## نظرة عامة

تم تحديث صفحة تسجيل الدخول (`AdminLoginPage`) لعرض بيانات ديناميكية بدلاً من البيانات الثابتة.

## الميزة الأساسية

البيانات **لا تتغير** مع كل refresh! يتم تخزينها في `localStorage` وتبقى ثابتة لمدة **24 ساعة**.

## الملفات المعدلة

### 1. `src/admin/hooks/useLoginPreview.ts`
Hook يقوم بتوليد وحفظ بيانات المعاينة.

**آلية العمل:**
1. عند أول زيارة: يتم توليد بيانات عشوائية واقعية
2. يتم حفظ البيانات في `localStorage` مع timestamp
3. في الزيارات التالية: يتم استرجاع البيانات المحفوظة
4. بعد 24 ساعة: يتم توليد بيانات جديدة

**البيانات المولدة:**
```typescript
{
  salesChangePercent: number,      // -40 إلى +40
  nextAppointment: {
    type: string,                  // "موعد فحص نظر" | "موعد متابعة" | "فحص بصر شامل"
    time: string                   // "اليوم، 3:30 م"
  } | null,
  loading: boolean
}
```

**مفتاح التخزين:**
```typescript
const PREVIEW_CACHE_KEY = 'opticflow_login_preview';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
```

### 2. `src/admin/pages/login/AdminLoginPage.tsx`
تم تحديث المكون لاستخدام البيانات المحفوظة:
- استيراد `useLoginPreview` hook
- استخدام `previewData` لعرض النسبة المئوية والمواعيد
- إضافة مؤشر تحميل أثناء جلب البيانات
- التعامل مع حالة عدم وجود مواعيد

## مزايا النظام الحالي

✅ **ثبات البيانات**: لا تتغير مع كل refresh  
✅ **تجربة واقعية**: بيانات تبدو طبيعية ومنطقية  
✅ **Performance**: لا حاجة لاستدعاء API في كل مرة  
✅ **Offline-first**: يعمل حتى بدون اتصال بالإنترنت  

## الوظائف المساعدة

### مسح الـ Cache يدوياً
```typescript
import { clearPreviewCache } from '@/admin/hooks/useLoginPreview';

// في حالة احتجت تحديث البيانات قبل 24 ساعة
clearPreviewCache();
```

## كيفية التطوير المستقبلي

إذا أردت استخدام بيانات حقيقية من API:

1. **إنشاء endpoint عام للمعاينة:**
   ```typescript
   // في dashboard.service.ts
   getPublicPreview: () => {
     return api.get<PreviewResponse>('public/preview');
   }
   ```

2. **تحديث `useLoginPreview` hook:**
   ```typescript
   try {
     const response = await adminDashboardService.getPublicPreview();
     const newData = {
       salesChangePercent: response.data.sales_change,
       nextAppointment: response.data.next_appointment
     };
     // Cache it
     localStorage.setItem(PREVIEW_CACHE_KEY, JSON.stringify({
       data: newData,
       timestamp: Date.now()
     }));
   } catch (error) {
     // Fallback to generated data
   }
   ```

## ملاحظات

- البيانات تُحفظ في localStorage بمفتاح `opticflow_login_preview`
- يتم تحديث البيانات تلقائياً كل 24 ساعة
- إذا فشل localStorage (وضع incognito مثلاً)، يتم استخدام بيانات افتراضية
- التصميم يظل متماسكاً سواء كانت هناك مواعيد أو لا

## أمثلة العرض

**مع موعد (ثابتة لمدة 24 ساعة):**
```
┌─────────────────────────────┐
│ مبيعات اليوم                │
│ +23%                        │
│ [████████]                  │
└─────────────────────────────┘

┌─────────────────────────────┐
│ ● موعد فحص نظر              │
│   اليوم، 3:30 م             │
└─────────────────────────────┘
```

**بدون موعد:**
```
┌─────────────────────────────┐
│ ● لا توجد مواعيد            │
│   اليوم                     │
└─────────────────────────────┘
```

## التحكم في مدة الـ Cache

لتغيير مدة حفظ البيانات، عدّل قيمة `CACHE_DURATION`:

```typescript
// للتحديث كل ساعة
const CACHE_DURATION = 60 * 60 * 1000;

// للتحديث كل أسبوع
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000;

// للتعطيل (توليد بيانات جديدة كل مرة)
const CACHE_DURATION = 0;
```
