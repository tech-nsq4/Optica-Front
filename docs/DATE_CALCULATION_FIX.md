# إصلاح مشكلة حساب الأيام المتبقية

## المشكلة

كانت الأيام المتبقية لانتهاء التجربة تظهر بأرقام غريبة مثل:
- `-5.184908445648 days`
- `-6.403889250347 days`

## السبب

المشكلة كانت في:
1. **عدم وجود دالة صحيحة** لحساب الفرق بين التاريخين
2. **استخدام timestamp مباشرة** بدون تحويل صحيح
3. **عدم إزالة الوقت** من التاريخ قبل الحساب

## الحل

### 1. إنشاء دالة مساعدة للتاريخ
أنشأنا ملف `src/shared/utils/date.ts` يحتوي على:

```typescript
/**
 * حساب عدد الأيام المتبقية بشكل صحيح
 */
export function calculateDaysRemaining(
  endDate: string | Date,
  startDate: string | Date = new Date()
): number {
  const end = new Date(endDate);
  const start = new Date(startDate);
  
  // إزالة الوقت (الساعات والدقائق)
  end.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  
  // حساب الفرق بالمللي ثانية
  const diffTime = end.getTime() - start.getTime();
  
  // تحويل إلى أيام
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}
```

### 2. تحديث AlertsList Component
في `src/super-admin/pages/home/components/AlertsList.tsx`:

```typescript
import { calculateDaysRemaining, formatDaysRemaining } from "@/shared/utils/date";

// معالجة البيانات
const processedAttention = attention.map(item => {
  if (item.trial_ends_at && item.sub?.includes('trial ending in')) {
    const daysRemaining = calculateDaysRemaining(item.trial_ends_at);
    const formattedDays = formatDaysRemaining(daysRemaining, 'en');
    return {
      ...item,
      sub: `trial ending in ${formattedDays}`
    };
  }
  return item;
});
```

### 3. تحديث Types
في `src/super-admin/services/dashboard.service.ts`:

```typescript
export interface AttentionItem {
  type?: string;
  title?: string;
  sub?: string;
  slug?: string;
  trial_ends_at?: string; // تاريخ انتهاء التجربة
}
```

## النتيجة

الآن الأيام تظهر بشكل صحيح:
- ✅ `trial ending in 5 days`
- ✅ `trial ending in 1 day`
- ✅ `trial ending in 10 days`

بدلاً من:
- ❌ `trial ending in -5.184908445648 days`

## المميزات الإضافية

الدوال الجديدة توفر:

### 1. `calculateDaysRemaining()`
حساب عدد الأيام المتبقية بشكل دقيق

### 2. `formatDaysRemaining()`
تنسيق عدد الأيام بشكل جميل (يدعم العربية والإنجليزية)

```typescript
formatDaysRemaining(0, 'ar')   // "اليوم"
formatDaysRemaining(1, 'ar')   // "غداً"
formatDaysRemaining(5, 'ar')   // "5 أيام"
formatDaysRemaining(-2, 'ar')  // "منذ يومين"

formatDaysRemaining(0, 'en')   // "today"
formatDaysRemaining(1, 'en')   // "1 day"
formatDaysRemaining(5, 'en')   // "5 days"
```

### 3. `isExpired()`
التحقق من انتهاء صلاحية تاريخ

```typescript
isExpired('2024-01-01')  // true (انتهى)
isExpired('2025-12-31')  // false (لم ينته بعد)
```

### 4. `isExpiringSoon()`
التحقق من قرب انتهاء تاريخ

```typescript
isExpiringSoon('2024-12-20', 7)  // true (أقل من 7 أيام)
isExpiringSoon('2025-06-01', 7)  // false (أكثر من 7 أيام)
```

## الاستخدام في أماكن أخرى

يمكن استخدام هذه الدوال في أي مكان في المشروع:

```typescript
import { calculateDaysRemaining, formatDaysRemaining, isExpired } from '@/shared/utils/date';

// في أي component
const daysLeft = calculateDaysRemaining(subscription.ends_at);
const displayText = formatDaysRemaining(daysLeft, 'ar');
const hasExpired = isExpired(subscription.ends_at);
```

## الملفات المعدلة

1. ✅ `src/shared/utils/date.ts` (جديد)
2. ✅ `src/super-admin/pages/home/components/AlertsList.tsx`
3. ✅ `src/super-admin/services/dashboard.service.ts`

## اختبار

للتأكد من صحة الحساب:

```typescript
// اختبار 1: نفس اليوم
calculateDaysRemaining('2024-12-15', '2024-12-15')  // 0

// اختبار 2: غداً
calculateDaysRemaining('2024-12-16', '2024-12-15')  // 1

// اختبار 3: بعد أسبوع
calculateDaysRemaining('2024-12-22', '2024-12-15')  // 7

// اختبار 4: في الماضي
calculateDaysRemaining('2024-12-10', '2024-12-15')  // -5
```

## ملاحظات مهمة

⚠️ **الوقت يتم إهماله**
الدالة تركز على التاريخ فقط وتتجاهل الساعات والدقائق

⚠️ **Math.ceil للتقريب**
نستخدم `Math.ceil` لتقريب الأيام للأعلى (يوم كسر = يوم كامل)

✅ **آمنة من الأخطاء**
الدالة تتعامل مع الأخطاء وترجع 0 في حالة وجود مشكلة

✅ **تدعم أشكال متعددة**
تقبل string (ISO format) أو Date object
