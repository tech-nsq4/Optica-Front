// افتح Console (F12) والصق الكود ده واضغط Enter

const token = "80|3uuqqliPg6dnIvBoEoHXK2JUWCPBKbamv3XEEgHTb0ec25e3";

const user = {
  "id": 5,
  "name": "‪Yousef Mamdouh‬",
  "phone": "502223345",
  "email": null,
  "title": "Owner",
  "employee_no": null,
  "all_branches": true,
  "default_branch_id": 5,
  "role_id": 19,
  "role": {
    "id": 19,
    "key": "owner",
    "name": "مالك المحل",
    "description": "كل الصلاحيات",
    "is_system": true,
    "is_owner": true,
    "permissions": ["dashboard.view", "dashboard.all_branches", "sales.create", "sales.hold", "sales.discount", "sales.discount_override", "sales.price_edit", "sales.credit", "followups.view", "followups.close", "cash.drawer", "returns.create", "returns.approve", "returns.cash_refund", "orders.view", "orders.update_stage", "orders.send_back", "orders.deliver", "orders.cancel", "appointments.view", "appointments.manage", "appointments.all_staff", "customers.view", "customers.manage", "customers.view_pii", "customers.merge", "customers.export", "prescriptions.view", "prescriptions.create", "prescriptions.amend", "prescriptions.send", "inventory.view", "inventory.view_cost", "inventory.manage", "inventory.price", "inventory.receive", "inventory.count", "inventory.import", "transfers.create", "transfers.receive", "labs.view", "labs.manage", "invoices.view", "invoices.reprint", "invoices.debit_note", "invoices.export", "insurance.view", "insurance.submit", "insurance.payment", "insurance.eligibility", "zatca.view", "zatca.retry", "zatca.manage", "reports.sales", "reports.profit", "reports.vat", "reports.staff", "team.manage", "roles.manage", "branches.manage", "settings.manage", "billing.manage"],
    "limits": {
      "max_discount_pct": 100,
      "max_return_amount": 0,
      "invoice_days": 0
    }
  },
  "permissions": ["*"],
  "must_change_password": false,
  "is_active": true,
  "last_login_at": "2026-12-14T13:29:13+00:00",
  "subscriber": {
    "id": 5,
    "name": "go2",
    "slug": "go2",
    "status": "trial"
  },
  "created_at": "2026-12-02T15:11:16+00:00",
  "updated_at": "2026-12-14T13:29:13+00:00"
};

// حفظ في localStorage
localStorage.setItem('opticflow-app-store', JSON.stringify({
  state: {
    adminToken: token,
    adminUser: user,
    selectedBranchId: 5,
    theme: "system",
    sidebarOpen: true,
    brandColor: "#6366f1"
  },
  version: 0,
}));

console.log('✅ تم تسجيل الدخول بنجاح!');
console.log('🔄 جاري التوجيه للوحة التحكم...');

// إعادة توجيه
window.location.href = '/admin/dashboard';
