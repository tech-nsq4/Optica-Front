/**
 * حساب عدد الأيام المتبقية بين تاريخين
 * @param endDate تاريخ الانتهاء (ISO string أو Date object)
 * @param startDate تاريخ البداية (افتراضياً اليوم)
 * @returns عدد الأيام المتبقية (موجب = مستقبل، سالب = ماضي)
 */
export function calculateDaysRemaining(
  endDate: string | Date,
  startDate: string | Date = new Date()
): number {
  try {
    const end = new Date(endDate);
    const start = new Date(startDate);
    
    // إزالة الوقت والتركيز على التاريخ فقط
    end.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    
    // حساب الفرق بالمللي ثانية ثم تحويله لأيام
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch (error) {
    console.error('Error calculating days remaining:', error);
    return 0;
  }
}

/**
 * تنسيق عدد الأيام لعرضه بشكل مناسب
 * @param days عدد الأيام
 * @param lang اللغة (ar أو en)
 * @returns نص منسق
 */
export function formatDaysRemaining(days: number, lang: 'ar' | 'en' = 'en'): string {
  if (lang === 'ar') {
    if (days === 0) return 'اليوم';
    if (days === 1) return 'غداً';
    if (days === -1) return 'أمس';
    if (days > 0) return `${days} ${days === 1 ? 'يوم' : days === 2 ? 'يومين' : 'أيام'}`;
    return `منذ ${Math.abs(days)} ${Math.abs(days) === 1 ? 'يوم' : Math.abs(days) === 2 ? 'يومين' : 'أيام'}`;
  }
  
  // English
  if (days === 0) return 'today';
  if (days === 1) return '1 day';
  if (days === -1) return 'yesterday';
  if (days > 0) return `${days} ${days === 1 ? 'day' : 'days'}`;
  return `${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} ago`;
}

/**
 * التحقق من انتهاء صلاحية تاريخ معين
 * @param endDate تاريخ الانتهاء
 * @returns true إذا انتهى التاريخ
 */
export function isExpired(endDate: string | Date): boolean {
  return calculateDaysRemaining(endDate) < 0;
}

/**
 * التحقق من قرب انتهاء تاريخ معين
 * @param endDate تاريخ الانتهاء
 * @param threshold عدد الأيام للتحذير (افتراضياً 7)
 * @returns true إذا كان التاريخ قريب من الانتهاء
 */
export function isExpiringSoon(endDate: string | Date, threshold: number = 7): boolean {
  const days = calculateDaysRemaining(endDate);
  return days >= 0 && days <= threshold;
}
