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

**Milestone 1 — API foundation**

- [x] Initial TypeScript backend structure
- [x] API health endpoint at GET /health
- [x] Workflow catalogue endpoint at GET /api/v1/workflows
- [x] Shared workflow and run-state contracts
- [x] Automated API route tests and CI
- [ ] Persistent database and durable queue
- [ ] Administrator-provisioned username/password authentication and team roles (no email/Entra dependency)
- [ ] Frontend portal

The Crown workflow is currently listed as planned and cannot be triggered yet. No production mailbox or quotation website is connected.

## Run the API locally

Requirements: Node.js 22 or newer and npm.

```bash
cd backend
npm install
npm run dev
```

The API listens on port 3000 by default.

- Health: http://localhost:3000/health
- Workflow catalogue: http://localhost:3000/api/v1/workflows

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
