# Supabase Dashboard Configuration Guide

This document outlines configuration changes that must be made via the Supabase Dashboard (cannot be done via SQL migrations).

---

## ✅ Fixed via Migration (Completed)

The following issues have been resolved by the `fix_rls_performance_and_security` migration:

1. **RLS Performance Optimization** - All auth.uid() calls wrapped in SELECT subqueries
2. **Unused Index Cleanup** - Removed redundant indexes on treats table
3. **Function Search Path Security** - Fixed security definer functions to prevent schema injection

---

## ⚠️ Manual Configuration Required

### 1. Auth Connection Strategy (High Priority)

**Issue:** Auth server uses fixed connection count (10) instead of percentage-based allocation.

**Impact:** As database scales, Auth server won't benefit from increased connection pool size.

**Steps to Fix:**
1. Open Supabase Dashboard
2. Navigate to: **Project Settings** → **Database** → **Connection Pooling**
3. Find the **Auth** connection settings
4. Change from **Fixed number** to **Percentage-based**
5. Set to: **10-20%** of available connections
6. Save changes

**Recommended Value:** 15% of connection pool

---

### 2. Leaked Password Protection (High Priority)

**Issue:** Password breach checking is disabled.

**Impact:** Users may use compromised passwords that are known to attackers.

**Steps to Fix:**
1. Open Supabase Dashboard
2. Navigate to: **Authentication** → **Settings** → **Security**
3. Find **Leaked Password Protection** section
4. Enable the toggle switch
5. Save changes

**What this does:** Checks user passwords against HaveIBeenPwned.org database during registration and password changes.

---

### 3. Anonymous Access Policies (Informational - No Action Required)

**Warnings Shown:**
- Multiple warnings about tables allowing anonymous sign-ins

**Status:** ⚠️ **INTENTIONAL - DO NOT CHANGE**

**Explanation:**
- Dastardly is designed to support anonymous users as a core feature
- Anonymous users can try the app without creating an account
- They receive limited functionality (3-day trial)
- Save progress prompts encourage account creation
- This is a deliberate UX decision to reduce signup friction

**No action needed** - These warnings are expected and by design.

---

## Verification Checklist

After applying dashboard changes, verify:

- [ ] Auth connection strategy changed to percentage-based
- [ ] Leaked password protection enabled
- [ ] Anonymous access warnings acknowledged (no change needed)
- [ ] Test that Auth works correctly after connection changes
- [ ] Test that password validation rejects known breached passwords

---

## Additional Best Practices (Optional)

### Email Confirmation
Currently: Email confirmation is **disabled** to allow instant access
Consider enabling if spam/abuse becomes an issue

### Password Requirements
Current: Minimum 6 characters
Consider: Increasing to 8+ characters with complexity requirements

### MFA Support
Consider enabling multi-factor authentication for premium users

### Session Management
Review session timeout settings in Auth configuration

---

## Support Resources

- **Supabase Auth Documentation:** https://supabase.com/docs/guides/auth
- **Connection Pooling Guide:** https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pool
- **Security Best Practices:** https://supabase.com/docs/guides/database/database-advisors

---

*Last Updated: 2026-02-14*
*Prepared by: Database Security Review*
