# Quick Testing Guide - Phase 1

**Dev Server:** http://localhost:5174/  
**Login URL:** http://localhost:5174/admin/login  

---

## 🚀 Quick Start

### Before Testing

1. ✅ Dev server running: http://localhost:5174/
2. ✅ Browser DevTools ready (F12)
3. ✅ Test accounts prepared (don't share in chat)

---

## 🔴 Test 1: Permissions (15 min)

### Owner Test (5 min)

```
1. Login as Owner
2. Console: JSON.parse(localStorage.getItem('opticflow-app-store')).state.adminUser
3. Check: is_owner === true OR permissions === ["*"]
4. Count sidebar items (should be 19)
5. Navigate to /admin/employees
6. Find owner in table - should show "محمي"
✓ PASS if all true
```

### Manager Test (5 min)

```
1. Logout, login as Manager  
2. Console: check permissions (should be 13 items, NOT "*")
3. Count sidebar items (should be ~14, NOT 19)
4. Try to visit: /admin/roles
5. Should redirect to /admin/dashboard
✓ PASS if redirected
```

### Cashier Test (5 min)

```
1. Logout, login as Cashier
2. Check permissions (should be 7 items)
3. Sidebar should show ~8 items
4. Should NOT see: نظرة عامة، الموظفون، التقارير
5. POS should work
✓ PASS if limited access confirmed
```

---

## 🔴 Test 2: Blob Downloads (10 min)

### PDF Test (5 min)

```
1. Login (any user with prescriptions.view)
2. Go to: /admin/eye-exams
3. Click any prescription
4. Open Network tab (F12)
5. Click "طباعة"
6. Check: Status 200, file downloads
7. Open PDF - should be valid
✓ PASS if PDF downloads and opens
```

### Excel Test (5 min)

```
1. Go to: /admin/reports
2. Select date range
3. Network tab ready
4. Click "تصدير"
5. Check: Status 200, file downloads
6. Open Excel/CSV - should contain data
✓ PASS if file valid
```

---

## ⚡ Console Commands Quick Reference

### Check Permissions
```javascript
// Get user data
const user = JSON.parse(localStorage.getItem('opticflow-app-store')).state.adminUser;

// Check owner
console.log('Is Owner?', user.role?.is_owner);

// Check permissions
console.log('Permissions:', user.permissions || user.role?.permissions || 'fallback');

// Count permissions
console.log('Count:', (user.permissions || user.role?.permissions || []).length);
```

### Check Role
```javascript
const user = JSON.parse(localStorage.getItem('opticflow-app-store')).state.adminUser;
console.log('Role Key:', user.role?.key);
console.log('Role Name:', user.role?.name);
```

---

## 📸 Required Screenshots

### For Permissions Test:
- [ ] Owner: Console showing is_owner=true or permissions=["*"]
- [ ] Owner: Full sidebar (19 items)
- [ ] Owner: Employees page with "محمي" label
- [ ] Manager: Console showing 13 permissions
- [ ] Manager: Redirect from /admin/roles
- [ ] Cashier: Console showing 7 permissions
- [ ] Cashier: Limited sidebar (~8 items)

### For Blob Test:
- [ ] Network tab: Prescription download (200 OK)
- [ ] Downloaded PDF file properties
- [ ] Opened PDF showing content
- [ ] Network tab: Report export (200 OK)
- [ ] Downloaded Excel/CSV file
- [ ] Opened Excel showing data

---

## ✅ Pass Criteria

**Test 1 - Permissions:**
- Owner has wildcard (*) OR all items visible
- Manager sees ~14 items, cannot access /admin/roles
- Cashier sees ~8 items, no admin access
- "محمي" appears for owner in employees table

**Test 2 - Downloads:**
- Prescription PDF downloads (200 OK)
- PDF file opens and shows correct content
- Report export downloads (200 OK)  
- Excel/CSV opens with correct data

---

## ❌ Fail Indicators

**Red Flags:**
- 🚨 Owner cannot access some pages
- 🚨 Manager CAN access /admin/roles (should redirect)
- 🚨 Cashier sees all sidebar items
- 🚨 No "محمي" label for owner
- 🚨 Download returns 401/403/404
- 🚨 Downloaded file is 0 KB or corrupted
- 🚨 PDF/Excel won't open
- 🚨 Download returns JSON instead of file

---

## 🔧 Troubleshooting

### "Cannot read localStorage"
```javascript
// Check if logged in
localStorage.getItem('opticflow-app-store')
// Should return JSON string, not null
```

### "Sidebar items count wrong"
```javascript
// Count manually in browser
document.querySelectorAll('nav li').length
```

### "Download not starting"
```
1. Check Network tab for request
2. Look for error in Console  
3. Verify Authorization header present
4. Check response status code
```

---

## 📝 Test Result Format

After each test, fill in `PHASE_1_FUNCTIONAL_TEST_RESULTS.md`:

```
Test Case X.X: [Name]
Status: ☐ Pass ☐ Fail ☐ Blocked
Actual Result: [What you observed]
Evidence: [Screenshot filename]
Notes: [Any observations]
```

---

## ⏱️ Estimated Time

- **Permissions Test:** 15 minutes
- **Blob Downloads Test:** 10 minutes  
- **Documentation:** 5 minutes
- **Total:** ~30 minutes

---

## 🎯 Success Criteria

**Phase 1 can be approved if:**
- ✅ All 4 permission test cases PASS
- ✅ Both blob download tests PASS (PDF + Excel)
- ✅ No critical failures
- ⚠️ Blocked tests acceptable if documented

**Phase 1 must be rejected if:**
- ❌ Owner doesn't have full access
- ❌ Permissions not working (everyone sees everything OR nothing)
- ❌ Downloads consistently fail (not network issue)
- ❌ Files corrupted or empty

---

## 📞 Support

If you encounter issues:

1. **Check dev server:** http://localhost:5174/ should load
2. **Check console errors:** F12 > Console tab
3. **Check network errors:** F12 > Network tab
4. **Check localStorage:** Should have opticflow-app-store key
5. **Re-login:** Clear localStorage and login again

---

**Ready to test?**

1. ✅ Read this guide
2. ✅ Prepare test accounts
3. ✅ Open `PHASE_1_FUNCTIONAL_TEST_RESULTS.md`
4. ✅ Open browser to http://localhost:5174/admin/login
5. ✅ Start Test 1: Permissions
