-- ============================================
-- إعادة تعيين كلمة المرور للمحل go2
-- ============================================

-- 1. شوف بيانات المحل
SELECT id, name, slug FROM subscribers WHERE slug = 'go2';

-- 2. شوف المستخدمين في المحل
SELECT 
    u.id,
    u.name,
    u.phone,
    u.email,
    s.name as store_name,
    r.name as role_name,
    r.is_owner
FROM users u
JOIN subscribers s ON u.subscriber_id = s.id
LEFT JOIN roles r ON u.role_id = r.id
WHERE s.slug = 'go2';

-- 3. إعادة تعيين كلمة المرور للمالك (Owner)
-- هذا الهاش يساوي كلمة المرور: "password123"
UPDATE users u
JOIN subscribers s ON u.subscriber_id = s.id
JOIN roles r ON u.role_id = r.id
SET u.password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE s.slug = 'go2' AND r.is_owner = 1;

-- بعد تنفيذ الكود، سجل دخول بـ:
-- رقم الجوال: (الرقم اللي ظهر في الخطوة 2)
-- كلمة المرور: password

-- 4. أو إذا عارف رقم الجوال، غيّر مباشرة:
UPDATE users 
SET password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE phone = '502223345';

-- 5. امسح محاولات تسجيل الدخول الفاشلة
DELETE FROM login_attempts WHERE phone LIKE '%502223345%';
DELETE FROM login_attempts WHERE slug = 'go2';
