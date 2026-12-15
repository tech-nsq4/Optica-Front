# خطوات Debug تسجيل الدخول

## 1. افتح المتصفح
- اضغط F12
- اختر تاب **Network**
- فعّل **Preserve log**

## 2. جرب تسجل دخول:
- رابط المحل: `go2`
- رقم الجوال: `502223345`
- كلمة المرور: `12345678`

## 3. شوف الـ Request:
في Network Tab، لما تضغط "تسجيل الدخول"، هتلاقي request اسمه **login**

اضغط عليه وشوف:
- **Request URL**: إيه الـ URL اللي راح؟
- **Request Payload**: إيه البيانات اللي اتبعتت؟
- **Response**: إيه الرد من الـ Backend؟
- **Status Code**: 200, 401, 422, 500؟

## 4. لو Status Code = 401
معناها: بيانات الدخول غلط

## 5. لو Status Code = 422
معناها: في validation error
شوف الـ response وهيقول لك إيه الغلط

## 6. لو Status Code = 500
معناها: في مشكلة في الـ Backend

## 7. لو مفيش request أصلاً
معناها: في مشكلة في الـ Frontend

---

## الحل البديل: تسجيل دخول مباشر من Console

افتح Console (F12) واكتب:

```javascript
// تسجيل دخول مباشر
fetch('/proxy-api/api/v1/subscriber/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  body: JSON.stringify({
    phone: '502223345',
    password: '12345678',
    slug: 'go2'
  })
})
.then(async r => {
  const data = await r.json();
  console.log('Status:', r.status);
  console.log('Response:', data);
  
  if (r.ok && data.data?.token) {
    // حفظ التوكن
    const store = JSON.parse(localStorage.getItem('opticflow-app-store') || '{}');
    store.state = store.state || {};
    store.state.adminToken = data.data.token;
    store.state.adminUser = data.data.user;
    localStorage.setItem('opticflow-app-store', JSON.stringify(store));
    
    console.log('✅ تم تسجيل الدخول!');
    window.location.href = '/admin/dashboard';
  }
})
.catch(err => console.error('❌ خطأ:', err));
```

---

## جرب أرقام جوال مختلفة:

```javascript
// بصفر
phone: '0502223345'

// بدون صفر
phone: '502223345'

// مع كود السعودية
phone: '+966502223345'

// مع 00966
phone: '00966502223345'
```
