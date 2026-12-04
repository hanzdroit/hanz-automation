# Hanz Automation — Application-Managed Authentication

## V1 decision

The initial portal uses application-managed username/password accounts. No email address, email verification, Microsoft Entra sign-in, or public self-registration is required.

An administrator provisions accounts and assigns one of three roles: administrator, operator, or viewer. Account recovery and password resets are administrator-managed in V1.

## Security design

- Passwords are hashed with Node.js scrypt using a unique random salt. Plaintext passwords are never stored.
- Passwords must be at least 12 characters; the API also enforces a maximum UTF-8 byte length.
- Session identifiers are cryptographically random opaque tokens. Only SHA-256 token digests are persisted.
- Session cookies are HttpOnly, SameSite=Lax, Path=/ and Secure in HTTPS deployments.
- Sessions expire and can be revoked server-side.
- Login endpoints must use generic failure messages and rate limiting before production.
- State-changing cookie-authenticated requests must use CSRF protection and origin checks.
- Every protected API endpoint must authenticate the session and enforce role permissions.
- Admin account creation, role changes, password resets and deactivation must be audited.
- No self-service signup or email-based password reset in V1.

## Persistence

The backend migration at backend/migrations/001_auth.sql defines PostgreSQL user and session tables. Production must use persistent PostgreSQL; ephemeral container storage and in-memory sessions are not acceptable for production.

## Bootstrap and operations

The first administrator must be created through a one-time, audited bootstrap command or controlled administrative setup process. Do not commit default credentials, seed passwords, or secrets. The bootstrap path must refuse to create another initial administrator once one exists.

## Deployment boundary

The GitHub Pages site is a public static demo and is not a private portal. The production frontend and API must be hosted behind the same authenticated application boundary (or an equivalently enforced boundary). A non-public URL is not a substitute for authentication.

No cloud deployment or billable database is authorised by this design. Local development and CI tests can proceed without connecting a production database.

## Deferred

Microsoft Entra single-tenant sign-in may be reconsidered later if the organisation provides an approved app-registration and consent path. It is not required for V1 portal login.
