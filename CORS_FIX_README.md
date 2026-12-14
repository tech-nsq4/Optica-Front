# ✅ CORS Issue - Fixed

## 🔥 المشكلة الأساسية

البلد القديم كان بيستخدم `/proxy-api/api/v1/` وده **بيشتغل بس في Development**.  
لما البلد يتنشر على السيرفر (`optic-front.nasaq4.com`)، الـ proxy مش موجود → **CORS error**.

---

## 🛠️ الحل

### 1. إنشاء `.env.production`
```env
VITE_API_URL=https://optic-app.nasaq4.com/api/v1/
```

الآن البلد المنشور هيستخدم الرابط المباشر للباك إند.

### 2. تعديل `api.ts`
منعنا إرسال `Authorization` header مع طلبات الـ login/register/password.

### 3. تحسين Error Handling
الكود دلوقتي بيفرّق بين:
- **Network/CORS error** → "فشل الاتصال..."
- **401/422** → "بيانات خاطئة"
- **500** → "خطأ في الخادم"

---

## 📋 ملفات التغييرات

| الملف | التغيير |
|-------|---------|
| `.env.production` | ✅ جديد - رابط API المباشر |
| `.env` | ✅ تحديث - توضيح للتطوير |
| `.env.example` | ✅ تحديث - أمثلة |
| `src/shared/services/api.ts` | ✅ منع Authorization مع login + error handling |
| `src/admin/hooks/useAdminAuth.ts` | ✅ تحسين رسائل الأخطاء |

---

## 🚀 النشر

### Development (محلي):
```bash
npm run dev
# بيستخدم /proxy-api (Vite proxy)
```

### Production (نشر):
```bash
npm run build
# بيستخدم https://optic-app.nasaq4.com/api/v1/
# ارفع محتويات dist/ على optic-front.nasaq4.com
```

---

## ⚠️ الباك إند لازم يعمل إيه؟

الباك إند لازم **يسمح بـ CORS** من:
```
Origin: https://optic-front.nasaq4.com
```

### Laravel مثلاً:
```php
// config/cors.php
'allowed_origins' => ['https://optic-front.nasaq4.com'],
'allowed_headers' => ['Content-Type', 'Accept', 'Authorization'],
'supports_credentials' => true,
```

### Express مثلاً:
```javascript
app.use(cors({
  origin: 'https://optic-front.nasaq4.com',
  credentials: true,
}));
```

---

## 📄 ملف للباك إند

ابعت ملف `CORS_FRONTEND_SUMMARY.md` لفريق الباك إند.  
فيه كل التفاصيل بالإنجليزي.

---

## ✅ Checklist

- [x] إنشاء `.env.production`
- [x] منع Authorization header مع login
- [x] تحسين error handling
- [x] بناء production build جديد
- [ ] نشر البلد الجديد
- [ ] الباك إند يظبط CORS
- [ ] اختبار login من المتصفح

---

## 🔗 روابط مفيدة

- [MDN: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [Vite: Env Variables](https://vite.dev/guide/env-and-mode.html)
- [Laravel CORS](https://laravel.com/docs/cors)
