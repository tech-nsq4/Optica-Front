# Phase 1: Functional Testing Checklist

**التاريخ:** 10 ديسمبر 2026  
**الحالة:** اختبارات مطلوبة قبل الاعتماد النهائي  

---

## اختبارات حرجة (Critical) 🔴

### Test 1: Permissions System

**الهدف:** التأكد من عمل نظام الصلاحيات بشكل صحيح لجميع أنواع المستخدمين

**المتطلبات المسبقة:**
- حسابات مختلفة: Owner, Manager, Cashier, Custom Role

#### Test Case 1.1: Owner Permissions
```
الخطوات:
1. Login as Owner
2. Navigate to Team page
3. Check if "محمي" label appears next to owner
4. Try to access all pages

النتيجة المتوقعة:
✓ Owner should have ALL_PERMISSIONS (*)
✓ Owner can access all pages
✓ "محمي" label appears in team table
✓ Owner cannot be edited/suspended

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

#### Test Case 1.2: Manager Permissions
```
الخطوات:
1. Login as Manager
2. Try to access:
   - Dashboard ✓
   - Inventory ✓
   - Reports ✓
   - Super-admin pages ✗
3. Check usePermissions() output

النتيجة المتوقعة:
✓ Manager has correct permissions
✓ Manager CANNOT access super-admin
✓ Manager CAN access admin features

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

#### Test Case 1.3: Cashier Permissions
```
الخطوات:
1. Login as Cashier
2. Try to access:
   - POS ✓
   - Invoices ✓
   - Inventory ✗
   - Reports ✗

النتيجة المتوقعة:
✓ Cashier has POS permissions only
✓ Cashier CANNOT access inventory/reports
✓ Cashier CANNOT access settings

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

#### Test Case 1.4: Custom Role
```
الخطوات:
1. Create custom role with specific permissions
2. Assign user to custom role
3. Login as that user
4. Verify role.permissions array in console
5. Test access to pages based on permissions

النتيجة المتوقعة:
✓ Custom role permissions apply correctly
✓ usePermissions() returns role.permissions array
✓ Pages are accessible based on permissions

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 1 Overall Status:** ☐ Pass ☐ Fail

---

### Test 2: Blob Downloads

**الهدف:** التأكد من عمل تنزيل الملفات (PDFs, Excel) بشكل صحيح

#### Test Case 2.1: Prescription PDF
```
الخطوات:
1. Navigate to prescription details page
2. Click "طباعة" button
3. Wait for file download
4. Open the downloaded PDF
5. Verify content is correct

النتيجة المتوقعة:
✓ File downloads successfully
✓ File format is PDF
✓ PDF opens without errors
✓ Content matches prescription data

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
حجم الملف: [ ] KB
اسم الملف: [ ]
الملاحظات:
```

#### Test Case 2.2: Report Export
```
الخطوات:
1. Navigate to reports page
2. Select date range
3. Select filters (optional)
4. Click "تصدير" button
5. Wait for file download
6. Open the downloaded file (Excel/CSV)
7. Verify data matches report on screen

النتيجة المتوقعة:
✓ File downloads successfully
✓ File format is Excel/CSV
✓ File opens without errors
✓ Data is complete and correct

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
حجم الملف: [ ] KB
اسم الملف: [ ]
الملاحظات:
```

#### Test Case 2.3: Error Handling
```
الخطوات:
1. Try to download prescription without authentication
2. Try to download non-existent prescription
3. Verify error messages

النتيجة المتوقعة:
✓ Shows appropriate error message
✓ No file downloads
✓ User can retry

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 2 Overall Status:** ☐ Pass ☐ Fail

---

## اختبارات مهمة (Important) 🟡

### Test 3: Plans Display

**الهدف:** التأكد من عرض بيانات الباقات بشكل صحيح

#### Test Case 3.1: Packages Page
```
الخطوات:
1. Login as super-admin
2. Navigate to packages page
3. Check "المشتركون" column
4. Check features checkmarks

النتيجة المتوقعة:
✓ Shows "X (Y نشط · Z تجربة)"
✓ Features display with checkmarks

النتيجة الفعلية: [ ]
المشتركون: [ ]
الحالة: ☐ Pass ☐ Fail ☐ Shows "0 (0 نشط · 0 تجربة)"

ملاحظة: إذا ظهر "0 (0 نشط · 0 تجربة)"، هذا يعني Backend لا يرسل subscribers
```

#### Test Case 3.2: Edit Plan Modal
```
الخطوات:
1. Click on a plan to edit
2. Check if features are displayed correctly
3. Verify form loads without errors

النتيجة المتوقعة:
✓ Modal opens successfully
✓ Features display correctly
✓ No console errors

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 3 Overall Status:** ☐ Pass ☐ Fail

---

### Test 4: Inventory Branch Filter

**الهدف:** التأكد من فلترة المنتجات حسب الفرع

#### Test Case 4.1: Branch Selection
```
الخطوات:
1. Navigate to inventory page
2. Note which branch is selected (shown in BranchSelector)
3. Check products displayed
4. Note product count

النتيجة المتوقعة:
✓ BranchSelector shows selected branch
✓ Products display for that branch
✓ Product count is reasonable

النتيجة الفعلية: [ ]
الفرع المختار: [ ]
عدد المنتجات: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

#### Test Case 4.2: Default Branch
```
الخطوات:
1. Clear localStorage
2. Refresh page
3. Check if first branch is auto-selected
4. Verify data loads

النتيجة المتوقعة:
✓ First branch auto-selected
✓ Data loads for that branch
✓ No errors in console

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 4 Overall Status:** ☐ Pass ☐ Fail

---

### Test 5: Dashboard Metrics

**الهدف:** التأكد من عرض إحصائيات Dashboard بشكل صحيح

#### Test Case 5.1: Dashboard Load
```
الخطوات:
1. Navigate to admin dashboard
2. Check if metrics load
3. Verify branch-specific data

النتيجة المتوقعة:
✓ Metrics load successfully
✓ Data reflects selected branch
✓ No loading errors

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 5 Overall Status:** ☐ Pass ☐ Fail

---

## اختبارات اختيارية (Optional) 🟢

### Test 6: Customer Duplicate Check

**الهدف:** تأكيد أن فحص التكرار لا يعمل (TODO)

#### Test Case 6.1: QuickAddModal
```
الخطوات:
1. Navigate to customers page
2. Click "إضافة سريعة"
3. Enter phone number of existing customer
4. Observe behavior

النتيجة المتوقعة:
✗ NO warning appears (feature incomplete)
✓ Can add duplicate customer (expected limitation)

النتيجة الفعلية: [ ]
الحالة: ☐ Expected behavior (TODO) ☐ Unexpected
الملاحظات: This is known - feature documented as TODO
```

**Test 6 Overall Status:** ☐ Expected ☐ Unexpected

---

### Test 7: Insurance Company Display

**الهدف:** التأكد من عرض شركات التأمين

#### Test Case 7.1: Customer with Insurance
```
الخطوات:
1. Navigate to customer with insurance
2. Check insurance company name display
3. Try different insurance companies

النتيجة المتوقعة:
✓ Insurance company name displays correctly
✓ No type errors
✓ Accepts any string value

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 7 Overall Status:** ☐ Pass ☐ Fail

---

### Test 8: POS Lab Orders

**الهدف:** التأكد من عمل طلبات المعامل في POS

#### Test Case 8.1: Create Lab Order
```
الخطوات:
1. Navigate to POS page
2. Enable "طلب معمل"
3. Check if labs dropdown appears
4. Try to create order

النتيجة المتوقعة:
✓ Labs list displays correctly
✓ Can select lab
✓ Order saves successfully

النتيجة الفعلية: [ ]
الحالة: ☐ Pass ☐ Fail
الملاحظات:
```

**Test 8 Overall Status:** ☐ Pass ☐ Fail

---

## ملخص النتائج

### اختبارات حرجة 🔴
- Test 1: Permissions System - ☐ Pass ☐ Fail
- Test 2: Blob Downloads - ☐ Pass ☐ Fail

**الحالة:** ☐ All passed ☐ Some failed

### اختبارات مهمة 🟡
- Test 3: Plans Display - ☐ Pass ☐ Fail
- Test 4: Inventory Branch Filter - ☐ Pass ☐ Fail
- Test 5: Dashboard Metrics - ☐ Pass ☐ Fail

**الحالة:** ☐ All passed ☐ Some failed

### اختبارات اختيارية 🟢
- Test 6: Duplicate Check - ☐ Expected ☐ Unexpected
- Test 7: Insurance Display - ☐ Pass ☐ Fail
- Test 8: Lab Orders - ☐ Pass ☐ Fail

**الحالة:** ☐ All passed ☐ Some failed

---

## القرار النهائي

**هل يمكن اعتماد المرحلة الأولى؟**

☐ **نعم** - جميع الاختبارات الحرجة نجحت
☐ **لا** - يوجد مشاكل في الاختبارات الحرجة
☐ **نعم بشروط** - بعض الاختبارات المهمة فشلت ولكن الحرجة نجحت

**الملاحظات النهائية:**
```
[أضف ملاحظاتك هنا]
```

**التاريخ:** [ ]  
**المختبر:** [ ]  
**التوقيع:** [ ]

---

## المشاكل المكتشفة

### مشاكل حرجة
```
1. [وصف المشكلة]
   الملف: [ ]
   الخطوات لإعادة الإنتاج: [ ]
   النتيجة المتوقعة: [ ]
   النتيجة الفعلية: [ ]
```

### مشاكل متوسطة
```
[أضف المشاكل هنا]
```

### ملاحظات عامة
```
[أضف ملاحظاتك هنا]
```

---

## الخطوات التالية

بناءً على نتائج الاختبار:

**إذا نجحت جميع الاختبارات الحرجة:**
- ✅ الموافقة على الانتقال للمرحلة الثانية (Phase 2: ESLint)
- 📝 توثيق النتائج
- 🔄 تحديث PHASE_1_FINAL_ISSUES_REVIEW.md

**إذا فشل أي اختبار حرج:**
- ❌ إصلاح المشكلة قبل Phase 2
- 🔁 إعادة الاختبار
- 📝 توثيق الإصلاح

**للمشاكل المتوسطة:**
- 📋 إنشاء issues للإصلاح في مرحلة لاحقة
- ✅ يمكن المتابعة لـ Phase 2
