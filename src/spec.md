# Specification

## Summary
**Goal:** Allow authenticated users to become admins by logging in with an admin email and password (while still using Internet Identity for underlying identity).

**Planned changes:**
- Add backend storage for an admin email and a non-plaintext password verifier, and ensure it is upgrade-safe.
- Add a backend admin-only (or bootstrap) method to set/replace the admin email/password credential.
- Add a backend method to verify email/password for a non-anonymous caller and persistently grant admin role to that caller principal, returning clear errors for invalid credentials.
- Update `frontend/src/pages/AdminAccessPage.tsx` to include an authenticated-user “Admin login” form (email + password), call the backend elevation method, and display loading/success/error states in English.

**User-visible outcome:** A signed-in user can enter an admin email and password on the Admin Access page to become an admin when the credentials are valid, and see clear success or error messages.
