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

- **Microsoft Graph with approved OAuth permissions** — preferred for reliable background monitoring and mailbox access.
- **An organisation-approved forwarding or notification route** — alternative if Graph access is unavailable.
- **Manual message/attachment submission** — fallback for development and workflows where automated mailbox access is not authorised.

A browser session on a cloud worker is not automatically authorised to access a company mailbox. Do not copy cookies, refresh tokens, passwords or authentication state from a company laptop or managed phone. Any unattended browser sign-in must be explicitly permitted and securely provisioned.

## Team authentication and access control

The initial team portal will use Microsoft Entra ID (work or school accounts) with a single-tenant OpenID Connect sign-in flow. The backend, not the browser, validates the identity and manages the application session. Internal roles (administrator, operator and viewer) are assigned separately; successful sign-in alone does not grant permission to run workflows. See [Microsoft Entra ID Authentication Plan](entra-id-authentication.md).

The GitHub Pages dashboard is a public prototype and must not be treated as a protected portal. Real team access requires hosting that enforces authentication on protected pages and API routes. Do not place secrets or tokens in frontend code.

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
