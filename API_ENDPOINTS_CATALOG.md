# API Endpoints Catalog

## Classification

### Public Endpoints (No Authentication Required)
- `POST /subscriber/auth/login` - Admin login
- `POST /subscriber/auth/password/otp` - Request password reset OTP
- `POST /subscriber/auth/password/verify` - Verify OTP
- `POST /subscriber/auth/password/reset` - Reset password
- `POST /subscriber/auth/signup/account` - Signup step 1 (OTP)
- `POST /subscriber/auth/signup/organization` - Signup step 2
- `POST /subscriber/auth/signup/branch` - Signup step 3
- `GET /subscriber/auth/signup/slug-available` - Check slug availability
- `POST /admin/auth/login` - Super admin login
- `POST /admin/auth/two-factor` - Super admin 2FA
- `GET /admin/health` - System health check (may require auth)

### Protected Endpoints - Super Admin
All endpoints starting with `/admin/` (except auth endpoints above)

#### Dashboard
- `GET /admin/dashboard`

#### Subscribers Management
- `GET /admin/subscribers`
- `POST /admin/subscribers`
- `GET /admin/subscribers/:id`
- `PUT /admin/subscribers/:id`
- `DELETE /admin/subscribers/:id`
- `GET /admin/subscribers/:id/usage`
- `GET /admin/subscribers/:id/audit-logs`
- `POST /admin/subscribers/:id/credits`
- `POST /admin/subscribers/:id/owner-reset`
- `POST /admin/subscribers/:id/impersonate`
- `POST /admin/subscribers/:id/plan`
- `POST /admin/subscribers/:id/status`

#### Plans Management
- `GET /admin/plans`
- `POST /admin/plans`
- `GET /admin/plans/:id`
- `PUT /admin/plans/:id`
- `PATCH /admin/plans/:id`

#### Billing
- `GET /admin/billing`
- `GET /admin/billing/invoices`
- `GET /admin/billing/failed-payments`
- `POST /admin/billing/invoices/:id/retry`
- `POST /admin/billing/invoices/:id/payment-link`
- `GET /admin/coupons`
- `POST /admin/coupons`

#### Support
- `GET /admin/support/tickets`
- `GET /admin/support/tickets/:id`
- `POST /admin/support/tickets/:id/assign`
- `POST /admin/support/tickets/:id/replies`
- `POST /admin/support/tickets/:id/close`

#### Team Management
- `GET /admin/team`
- `GET /admin/team/roles`
- `POST /admin/team`
- `PUT /admin/team/:id`
- `POST /admin/team/:id/suspend`

#### System Configuration
- `GET /admin/settings`
- `PUT /admin/settings/general`
- `PUT /admin/settings/providers`
- `GET /admin/health`
- `POST /admin/health/:checkKey/run`

#### Master Data
- `GET /admin/cities`
- `POST /admin/cities`
- `PUT /admin/cities/:id`
- `DELETE /admin/cities/:id`
- `GET /admin/areas`
- `POST /admin/areas`
- `PUT /admin/areas/:id`
- `DELETE /admin/areas/:id`
- `GET /admin/insurers`
- `POST /admin/insurers`
- `GET /admin/insurers/:id`
- `PUT /admin/insurers/:id`
- `DELETE /admin/insurers/:id`
- `GET /admin/announcements`
- `POST /admin/announcements`

### Protected Endpoints - Admin (Subscriber)
All endpoints starting with `/subscriber/` (except auth/signup endpoints above)

#### Dashboard
- `GET /subscriber/dashboard`
- `GET /subscriber/dashboard/sales`

#### Customers
- `GET /subscriber/customers`
- `POST /subscriber/customers`
- `GET /subscriber/customers/:id`
- `PUT /subscriber/customers/:id`
- `DELETE /subscriber/customers/:id`
- `GET /subscriber/customers/lookup`

#### Appointments
- `GET /subscriber/appointments`
- `POST /subscriber/appointments`
- `GET /subscriber/appointments/:id`
- `PATCH /subscriber/appointments/:id`
- `GET /subscriber/appointments/slots`

#### Prescriptions (Eye Exams)
- `GET /subscriber/prescriptions`
- `POST /subscriber/prescriptions`
- `GET /subscriber/prescriptions/:id`
- `PATCH /subscriber/prescriptions/:id`
- `POST /subscriber/prescriptions/:id/amend`
- `GET /subscriber/prescriptions/:id/print`
- `GET /subscriber/prescriptions/create`

#### Follow-ups
- `GET /subscriber/follow-ups`
- `POST /subscriber/follow-ups/:id/start-sale`
- `POST /subscriber/follow-ups/:id/close`

#### Inventory
- `GET /subscriber/inventory`
- `GET /subscriber/products`
- `POST /subscriber/products`
- `GET /subscriber/products/:id`
- `PUT /subscriber/products/:id`
- `DELETE /subscriber/products/:id`
- `GET /subscriber/products/generate-sku`

#### POS & Sales
- `GET /subscriber/pos/products`
- `GET /subscriber/pos/customers`
- `POST /subscriber/sales`
- `GET /subscriber/sales/holds`
- `POST /subscriber/sales/holds`
- `DELETE /subscriber/sales/holds/:id`

#### Orders
- `GET /subscriber/orders`
- `GET /subscriber/orders/:id`
- `PATCH /subscriber/orders/:id/stage`
- `POST /subscriber/orders/:id/notify`
- `POST /subscriber/orders/:id/deliver`

#### Invoices
- `GET /subscriber/invoices`
- `GET /subscriber/invoices/:id`
- `GET /subscriber/invoices/:id/return`
- `GET /subscriber/invoices/:id/credit-notes`

#### Reports
- `GET /subscriber/reports/sales`
- `GET /subscriber/reports/vat`
- `GET /subscriber/reports/staff`
- `GET /subscriber/reports/stock`
- `GET /subscriber/reports/export`

#### Team & Roles
- `GET /subscriber/team`
- `POST /subscriber/team`
- `GET /subscriber/team/:id`
- `PUT /subscriber/team/:id`
- `POST /subscriber/team/:id/suspend`
- `POST /subscriber/team/:id/activate`
- `POST /subscriber/team/:id/password`
- `POST /subscriber/team/:id/logout-all`
- `GET /subscriber/roles`
- `POST /subscriber/roles`
- `PUT /subscriber/roles/:id`
- `DELETE /subscriber/roles/:id`

#### Master Data
- `GET /subscriber/branches`
- `GET /subscriber/categories`
- `POST /subscriber/categories`
- `GET /subscriber/categories/:id`
- `PUT /subscriber/categories/:id`
- `DELETE /subscriber/categories/:id`
- `GET /subscriber/brands`
- `POST /subscriber/brands`
- `GET /subscriber/brands/:id`
- `PUT /subscriber/brands/:id`
- `DELETE /subscriber/brands/:id`
- `GET /subscriber/insurers`
- `POST /subscriber/insurers`
- `GET /subscriber/insurers/:id`
- `PUT /subscriber/insurers/:id`
- `DELETE /subscriber/insurers/:id`
- `GET /subscriber/examiners`
- `POST /subscriber/examiners`
- `PUT /subscriber/examiners/:id`
- `DELETE /subscriber/examiners/:id`
- `GET /subscriber/labs`
- `GET /subscriber/suppliers`
- `POST /subscriber/suppliers`
- `GET /subscriber/suppliers/:id`
- `PUT /subscriber/suppliers/:id`
- `DELETE /subscriber/suppliers/:id`

#### Staff Schedules
- `GET /subscriber/staff-schedules`
- `POST /subscriber/staff-schedules`
- `PUT /subscriber/staff-schedules/:id`
- `DELETE /subscriber/staff-schedules/:id`

#### Account
- `POST /subscriber/auth/logout`

## Total Count
- **Public Endpoints:** 11
- **Super Admin Protected:** ~60
- **Admin Protected:** ~90
- **Total:** ~161 endpoints
