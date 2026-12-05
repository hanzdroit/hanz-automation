# Hanz Automation

A cloud-first, multi-user workflow automation platform designed to run independently of any individual employee's laptop or browser.

## Project goals

- 24/7 cloud execution, subject to approved integrations and service availability.
- Shared access for authorised team members.
- Both automatic triggers and manual workflow runs.
- Modular email connectors and browser automation.
- Durable job queues, retries, audit logs and execution history.
- Human handoff for MFA, CAPTCHA and other protected verification steps.

## Initial workflow

**Crown Quotation Automation** is the first planned workflow:
1. Find a matching email using configured sender, subject and date rules.
2. Extract and validate enquiry information and supported attachments.
3. Create a workflow job and track its progress.
4. Open the approved quotation website in a cloud browser.
5. Complete permitted form actions and record the outcome.
6. Pause for an authorised human when a protected verification step is required.

## Repository layout

```text
frontend/             Shared team portal
backend/              API and authentication boundary
workflow-engine/      Workflow definitions and orchestration
email-connectors/     Pluggable email provider adapters
browser-automation/   Cloud browser workers
docs/                 Architecture, roadmap and decisions
```

## Current development status

**Milestone 1 — Authentication foundation (development branch)**

- [x] TypeScript backend and API health endpoint
- [x] PostgreSQL-backed user and session repository
- [x] Administrator-provisioned username/password login (no email/Entra dependency)
- [x] Administrator, Operator and Viewer roles
- [x] Protected workflow catalogue and administrator user-management APIs
- [x] Login-first portal UI with administrator team-management screen
- [x] Automated API tests and CI
- [ ] Persistent database provisioning and migration execution
- [ ] Login rate limiting, audit history and production proxy/origin hardening
- [ ] Same-origin production hosting for the portal and API
- [ ] Persistent PostgreSQL integration tests and production security review
- [ ] Durable job queue and workflow execution

The Crown workflow is currently listed as planned and cannot be triggered yet. No production mailbox or quotation website is connected.

## Run the API locally

Requirements: Node.js 22 or newer and npm.

```bash
cd backend
npm install
npm run dev
```

The API listens on port 3000 by default. The login-first portal is in `frontend/index.html`; it expects the API to be available at the same origin under `/api/v1`. A production host must route the portal and API through one HTTPS origin so HttpOnly session cookies and same-origin protections work correctly.

- Health: http://localhost:3000/health
- Workflow catalogue: http://localhost:3000/api/v1/workflows (requires an authenticated session once auth is configured)

The static GitHub Pages site is a public demo and is not a production login host. Do not enter real credentials there. The API does not yet serve the frontend or have a production same-origin host configured.

To create a production build:

```bash
npm run build
npm start
```

Set the PORT environment variable to use a different port.

## Security principles

- Use approved OAuth/API access or other explicitly authorised integration methods.
- Never copy browser cookies, session tokens or Work Profile credentials into the service.
- Do not bypass CAPTCHA, MFA, access controls or anti-bot protections.
- Credentials and tokens belong in a managed secrets store, never in Git.
- Keep mailbox content and attachments out of logs by default.

Initial portal access will use administrator-provisioned username/password accounts; email-based registration and Microsoft Entra sign-in are not required for V1. The GitHub Pages dashboard is a public demo only and must not contain private team data or be treated as a protected portal.

See [Architecture](docs/architecture.md), [Roadmap](docs/roadmap.md), [Security principles](docs/security-principles.md), [Technology decisions](docs/technology-decisions.md), [Deferred Microsoft Entra authentication option](docs/entra-id-authentication.md), and the [Free-tier and cost-control policy](docs/free-tier-and-cost-control.md).
