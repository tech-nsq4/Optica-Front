#!/bin/bash
# ============================================
# إعادة تعيين كلمة المرور باستخدام Tinker
# ============================================

# انسخ الكود ده والصقه في Terminal الـ Backend

php artisan tinker

# ثم انسخ الكود ده:

// 1. ابحث عن المحل
$subscriber = \App\Models\Subscriber::where('slug', 'go2')->first();
echo "Store: " . $subscriber->name . "\n";

// 2. شوف المستخدمين
$users = \App\Models\User::where('subscriber_id', $subscriber->id)->get();
foreach($users as $u) {
    echo "User: " . $u->name . " | Phone: " . $u->phone . " | Role: " . ($u->role ? $u->role->name : 'No role') . "\n";
}

// 3. ابحث عن المالك (Owner)
$owner = \App\Models\User::where('subscriber_id', $subscriber->id)
    ->whereHas('role', function($q) {
        $q->where('is_owner', true);
    })
    ->first();

// 4. غيّر كلمة المرور
$owner->password = bcrypt('password123');
$owner->save();

echo "✅ Password changed successfully!\n";
echo "Login with:\n";
echo "Phone: " . $owner->phone . "\n";
echo "Password: password123\n";

exit
