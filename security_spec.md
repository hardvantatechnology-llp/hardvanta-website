# Security Specification — Hardvanta Technologies LLP CMS & Enquiries

## 1. Data Invariants

1. **Default-Deny Baseline**: Every unspecified Firestore path denies all reads and writes.
2. **Admin Identity Integrity**: Administrative writes to `site_sections` and reads/writes to `contact_submissions` and `admins` require `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped owner email (`hardvantatechnology@gmail.com`) or a matching document in `/admins/$(request.auth.uid)`.
3. **CMS Write Attribution**: Every write to `/site_sections/{sectionId}` must record `updatedByUid == request.auth.uid` and `updatedAt == request.time`.
4. **PII Isolation on Contact Submissions**: Visitors may create a valid `ContactSubmission` with `status == 'new'`, `consentAccepted == true`, valid 10-digit Indian mobile number, and `createdAt == request.time`, but cannot read, list, update, or delete any submission.
5. **Path Hardening**: All document IDs (`sectionId`, `submissionId`, `adminUid`) must match `^[a-zA-Z0-9_-]+$` and be at most 128 characters.
6. **Strict Key & Size Bounds**: Every collection enforces `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, and explicit `.size()` bounds on every string field.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)

1. Unauthenticated `setDoc` on `/site_sections/main` (Identity Spoofing).
2. Authenticated non-admin user (`other@example.com`, `email_verified: true`) attempting `updateDoc` on `/site_sections/main` (Privilege Escalation).
3. Spoofed admin email (`hardvantatechnology@gmail.com`, `email_verified: false`) attempting `setDoc` on `/site_sections/main` (Email Spoofing).
4. Admin attempting `setDoc` on `/site_sections/main` with `updatedByUid` set to another UID (Attribution Spoofing).
5. Admin attempting `setDoc` on `/site_sections/main` with an extra shadow field `isSuperAdmin: true` (Shadow Update).
6. Admin attempting `setDoc` on `/site_sections/main` with client-forged `updatedAt` instead of `request.time` (Temporal Integrity Bypass).
7. Unauthenticated user attempting `getDoc` or `getDocs` on `/contact_submissions` (PII Blanket Read).
8. Authenticated non-admin user attempting `getDocs` on `/contact_submissions` (PII Leak).
9. Visitor attempting `addDoc` on `/contact_submissions` with `status: 'reviewed'` instead of `'new'` (State Shortcutting).
10. Visitor attempting `addDoc` on `/contact_submissions` with `consentAccepted: false` (Compliance Bypass).
11. Visitor attempting `addDoc` on `/contact_submissions` with a 1MB `message` string or invalid `phone` (Resource Poisoning / Validation Bypass).
12. Authenticated non-admin user attempting `setDoc` on `/admins/selfUid` (Self-Assigned Admin Role).
