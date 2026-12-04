# Deferred Option: Microsoft Entra ID Authentication

## Status

**Deferred — not part of the initial login implementation.** The user cannot access App registrations in the company tenant and prefers not to involve company IT for basic portal access. The initial portal will therefore use administrator-provisioned application accounts with username/password authentication. No email address or Microsoft Entra sign-in is required.

Revisit Entra only if organisation-managed single sign-on or direct Microsoft 365 mailbox integration becomes necessary and an approved registration/consent path is available.

## Important deployment boundary

The current dashboard is hosted on GitHub Pages, which serves public static files. Adding a sign-in button to that page would not make the page or its assets private. GitHub Pages remains a demo only. Before enabling real team access, move the portal behind an authenticated hosting boundary or serve it through an application that enforces authentication on every protected request.

Never put a client secret, certificate private key, access token or refresh token in frontend code, GitHub Pages, or this public repository.

## Intended sign-in flow

1. A user opens the hosted portal.
2. The backend starts an OpenID Connect authorization-code flow with PKCE and validates state and nonce.
3. Microsoft Entra ID authenticates the user.
4. The backend validates the returned identity and issues a secure, HTTP-only, same-site session cookie.
5. The backend maps the Entra tenant and immutable user object ID to an internal user record and role.
6. Every protected API request validates the session and checks the user's role.
7. Sign-out invalidates the server-side session and clears the cookie.

Use a maintained Microsoft identity library and standard OIDC validation. Do not implement token signature validation manually. Use HTTPS in deployed environments. Production sessions must be stored server-side in a shared store; do not rely on in-memory sessions when multiple instances or restarts are possible.

## Initial roles

- **Administrator:** manage workspace membership, role assignments and workflow configuration.
- **Operator:** view workflows and start, monitor, cancel or retry permitted runs.
- **Viewer:** view workflow status and run history without starting jobs.

Apply least privilege and deny access by default. Role assignment must be controlled by an administrator; a successful Microsoft sign-in alone does not grant workflow permissions.

## Entra app registration prerequisites

An organisation-authorised Entra administrator or app-registration owner must:

1. Confirm the organisation's Entra tenant and whether user consent or admin consent is required.
2. Register a single-tenant web application for Hanz Automation.
3. Add the exact HTTPS callback URI after the backend hosting URL is selected.
4. Provide the application (client) ID and directory (tenant) ID through an approved secure channel.
5. Configure a certificate or client secret if required by the selected confidential-client flow. Store it only in a managed secrets store; never send it in chat or commit it to Git.
6. Review and approve only the minimum Microsoft Graph permissions needed later for the separately scoped Outlook integration. Sign-in itself should not request mailbox access.

The exact redirect URI and hosting configuration are intentionally not set yet because the production hosting target has not been approved.

## Revisit conditions

- The team requests organisation-managed single sign-on.
- An approved app-registration and consent path is available.
- A hosting target and exact callback URI have been selected.

## Security and privacy requirements

- Never copy company browser cookies, Work Profile credentials, passwords or existing session tokens.
- Do not request Outlook mailbox permissions as part of basic portal sign-in.
- Do not log ID tokens, access tokens, session cookies, mailbox content or attachments.
- Use secure, HTTP-only cookies; protect state-changing requests against CSRF.
- Validate issuer, audience, tenant, signature, expiry, state and nonce.
- Enforce tenant allow-listing and internal role checks on every protected endpoint.
- Provide session expiry, revocation and administrator offboarding.
- Keep authentication and audit events, but minimise personal data in logs.

## Current status

No Entra application has been registered and no Entra credentials exist. This integration is deferred. The GitHub Pages dashboard remains a public demo; it is not suitable for private team data or authenticated production use.
