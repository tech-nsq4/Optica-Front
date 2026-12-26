# فلتر الفرع `branch_id` — دليل الفرونت (React)

تاريخ: 2026-12-21  
المشروع: Laravel Optic-app (API v1)  
Base URL: `{base_url}api/v1/subscriber`، مثال محلي: `http://optic-app.test/api/v1/subscriber`  
شاشات التصميم: **لوحة التحكم**، **التقارير**، **الفواتير**، **لوحة الطلبات**

---

## 1) الجديد باختصار

| الشاشة | قبل | دلوقتي |
|---|---|---|
| لوحة التحكم `GET /dashboard` | بتقرأ `branch` بس، و`branch_id` **كان بيتجاهل** فبترجع كل الفروع | بتقرأ **`branch_id`**، و`branch` لسه شغال للتوافق |
| مبيعات لوحة التحكم `GET /dashboard/sales` | `branch` بس | **`branch_id`** أو `branch` |
| `data.greeting.branch_name` | دايمًا اسم الفرع الافتراضي | اسم **الفرع المختار**، ولو مفيش فرع مختار يبقى الافتراضي |
| `data.greeting.sales_today_count` | مش بيتأثر بالفرع | بيتحسب للفرع المختار |
| التقارير والفواتير ولوحة الطلبات | شغالين صح بـ `branch_id` | **زي ما هم** |

**القاعدة:** ابعت `branch_id` في كل الشاشات. متستخدمش `branch` في أي كود جديد.

---

## 2) الـ Endpoints اللي بتقبل `branch_id`

| الشاشة | Endpoint | مثال |
|---|---|---|
| لوحة التحكم | `GET /dashboard` | `/dashboard?branch_id=6` |
| منحنى المبيعات | `GET /dashboard/sales` | `/dashboard/sales?days=30&branch_id=6` |
| التقارير | `GET /reports/{tab}` | `/reports/sales?preset=month&branch_id=6` |
| تصدير التقارير | `POST /reports/export` | `branch_id` في الـ body |
| الفواتير | `GET /invoices` | `/invoices?branch_id=6` |
| لوحة الطلبات | `GET /orders` | `/orders?branch_id=6` |

> **مهم:** مفيش endpoint اسمه `/orders/board`. لوحة الطلبات هي `GET /orders`. لو بعت `/orders/board` الطلب هيروح لـ `GET /orders/{order}` (تفاصيل طلب واحد) ومش هيرجع اللوحة.

**من غير `branch_id`:**
- المالك أو مستخدم "كل الفروع": البيانات بترجع **مجمّعة لكل الفروع**.
- مستخدم مقيّد بفروع: السيرفر بيطبّق فرع اليوم بتاعه تلقائي.

---

## 3) نوعين مستخدمين

استخدم `GET /auth/branch`. نفس الـ object بيرجع كمان في `data.branch_session` بعد اختيار الفرع:

```json
{
  "data": {
    "branch_session": {
      "all_branches": true,
      "is_system_admin": false,
      "requires_selection": false,
      "date": "2026-12-21",
      "working_branch": { "id": 5, "code": "B1", "name": "go" },
      "branches": [
        { "id": 5, "code": "B1", "name": "go" },
        { "id": 6, "code": "B2", "name": "المدينة" }
      ]
    }
  }
}
```

| `all_branches` | السلوك في الفرونت |
|---|---|
| `true` (المالك أو كل الفروع) | اعرض dropdown فيه **"كل الفروع"** وبعده `branches`. لما يختار فرع ابعت `branch_id`، ولما يختار "كل الفروع" **متبعتش** `branch_id` خالص. |
| `false` (مقيّد) | متعرضش الـ dropdown، أو اعرض فرع اليوم بس. السيرفر بيفلتر لوحده. |

لو `requires_selection = true` يبقى لازم المستخدم يختار فرع اليوم الأول بـ `POST /auth/branch`:

```json
{ "branch_id": 6 }
```

---

## 4) قواعد الإرسال

- ابعت الرقم بس: `branch_id=6`. متبعتش `branch_id=` فاضي ولا `branch_id=null` ولا `branch_id=all`. لو اختار "كل الفروع" شيل الـ param خالص.
- **غيّر الـ query key** بتاع React Query / SWR لما الفرع يتغير، عشان متعرضش response قديم من الكاش:

```ts
useQuery({
  queryKey: ['invoices', { ...filters, branchId }],
  queryFn: () =>
    api.get('/invoices', {
      params: { ...filters, ...(branchId ? { branch_id: branchId } : {}) },
    }),
});
```

- خلّي الفرع المختار في state مشترك (context/store) عشان كل الشاشات تبعت نفس `branch_id`.

---

## 5) الأخطاء

| الكود | السبب | الحقل / الرسالة |
|---|---|---|
| 409 `code: branch_selection_required` | مستخدم مقيّد ولسه مختارش فرع اليوم | `data.branch_session` جوه الـ response. افتح شاشة اختيار الفرع |
| 403 | مستخدم مقيّد بعت `branch_id` لفرع مش بتاعه | `You do not have access to this branch.` |
| 422 `errors.branch_id` | `/invoices` أو `/orders` أو `/reports`: الفرع مش موجود أو مش تبع المحل | `The selected branch id is invalid.` أو `The selected branch is invalid.` |
| 422 `errors.branch` | `/dashboard` أو `/dashboard/sales`: الفرع مش موجود أو مش تبع المحل | `The selected branch is invalid.` |

> في الـ dashboard، خطأ الفرع بيرجع على `errors.branch` حتى لو انت باعت `branch_id`. اقرأ الحقلين.

---

## 6) ملاحظات على لوحة التحكم

- `data.branches` (مقارنة الفروع آخر 30 يوم) بتعرض **كل الفروع** المسموحة للمستخدم دايمًا، حتى لو فيه `branch_id`. ده مقصود عشان المقارنة.
- كل الباقي (`kpis`، `sales_series`، `ready_orders`، `appointments_today`، `alerts`، `greeting.sales_today_count`) بيتفلتر بالفرع المختار.
- الفرع اللي مفهوش بيانات بيرجع **أصفار وقوائم فاضية**، مش بيانات فرع تاني. لو شفت بيانات فرع تاني يبقى `branch_id` مش واصل في الطلب. راجع الـ Network tab.

---

## 7) Checklist

- [ ] كل الشاشات الأربعة بتبعت `branch_id`، ومحدش بيبعت `branch`.
- [ ] لوحة الطلبات بتنادي `GET /orders`، مش `/orders/board`.
- [ ] "كل الفروع" بيشيل الـ param، مش بيبعته فاضي.
- [ ] الـ query key فيه `branchId`.
- [ ] الـ 409 بتفتح شاشة اختيار الفرع.
- [ ] أخطاء الـ 422 بتتقري من `errors.branch_id` و`errors.branch`.
