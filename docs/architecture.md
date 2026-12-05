# Hanz Automation — Initial Architecture

## Product objective

Provide a shared automation service that continues running when any individual user's laptop is shut down and browser is closed. Team members can start workflows manually, while configured event sources can trigger workflows automatically.

## High-level components

1. **Team portal** — authenticated interface for workflow catalogue, manual runs, approvals, status and history.
2. **Backend API** — user/session management, workflow configuration, permissions and API boundary.
3. **Workflow engine** — validates triggers, creates jobs, coordinates steps and handles retries/timeouts.
4. **Queue and workers** — durable asynchronous execution so web requests do not need to remain open.
5. **Email connector interface** — provider-neutral contract for searching messages, retrieving message content and listing permitted attachments.
6. **Browser worker** — isolated cloud browser for approved website workflows; not tied to a user's local browser.
7. **Database and object storage** — workflow configuration, job state, audit events and approved attachment storage.
8. **Observability** — structured logs, metrics, error reporting and operator notifications.

## Email integration strategy

Evaluate connectors in this order:

- **Microsoft Graph with approved delegated OAuth permissions** — preferred for reliable background monitoring of the signed-in user's mailbox. The initial permission target is read-only `Mail.Read`; do not request tenant-wide application access for the first workflow.
- **An organisation-approved forwarding or notification route** — alternative if Graph access is unavailable.
- **Manual message/attachment submission** — fallback for development and workflows where automated mailbox access is not authorised.

A browser session on a cloud worker is not automatically authorised to access a company mailbox. Do not copy cookies, refresh tokens, passwords or authentication state from a company laptop or managed phone. Any unattended browser sign-in must be explicitly permitted and securely provisioned.

## Team authentication and access control

The initial team portal will use **application-managed username/password accounts**, with no email address or Microsoft Entra sign-in requirement. Accounts are created by an administrator; there is no public self-registration or email-based password reset. Store passwords using a modern password-hashing algorithm (prefer Argon2id), enforce login throttling, use secure HTTP-only same-site session cookies, protect state-changing requests against CSRF, and enforce roles on every protected API route. Provide an administrator-controlled password reset/revocation process. Never store plaintext passwords.

A non-public URL is not an access-control mechanism. The portal and API must require authentication even if the URL is shared accidentally. GitHub Pages remains a public demo and must not host the real authenticated portal. Microsoft Entra sign-in is deferred; see [Microsoft Entra ID Authentication Plan](entra-id-authentication.md) for the deferred option.

The GitHub Pages dashboard is a public prototype and must not be treated as a protected portal. Real team access requires hosting that enforces authentication on protected pages and API routes. Do not place secrets or tokens in frontend code.

## Outlook mailbox monitoring

The dashboard will show mailbox connection and monitoring status. The planned connector uses server-side OAuth authorisation-code flow with PKCE, Microsoft Graph change notifications, subscription renewal and delta synchronisation for recovery. Webhook notifications enqueue work; the worker fetches the message from Graph, applies Crown enquiry filters and creates an idempotent review job. Message bodies and attachments are retrieved only for likely matches and are not retained beyond the approved processing window. See [Microsoft Graph mailbox integration plan](microsoft-graph-mailbox-integration.md).

## Workflow execution model

1. A scheduled/event trigger or authorised user creates a run.
2. API validates the user's permission and workflow inputs.
3. Engine creates a durable job and idempotency key.
4. Worker claims the job and records each step.
5. Connector retrieves only the data required for the workflow.
6. Browser worker performs approved website actions.
7. If MFA, CAPTCHA or another protected challenge appears, execution pauses for an authorised human.
8. Worker records completion, failure or pending-human status.
9. Portal shows the result and supports safe retry where appropriate.

## Reliability requirements

- Durable queue and persisted job state.
- Idempotency to prevent duplicate processing/submission.
- Bounded retries with backoff for transient errors.
- Dead-letter handling for jobs that repeatedly fail.
- Explicit workflow timeouts and cancellation.
- Per-step audit events and correlation IDs.
- Duplicate-email detection and configurable processing windows.

## Proposed technology direction

Keep the first implementation deliberately small and replaceable:

- TypeScript for the API and workflow services.
- A relational database such as PostgreSQL for users, workflows, jobs and audit records.
- A durable queue backed by a managed queue service or PostgreSQL initially.
- Playwright for isolated cloud browser automation where permitted.
- Object storage for short-lived, access-controlled attachments.
- Managed secrets and workload identity for service credentials.

The final cloud provider and deployment topology should be selected after confirming budget, data residency, and available hosting permissions.

## Initial deployment boundary

No connection to the company mailbox or production quotation website should be enabled until the required access is authorised and secrets are provisioned safely.
