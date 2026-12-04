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

## Architecture principles

- Cloud-first: no dependency on a team member's personal laptop or open browser.
- Connector-independent: workflows should not depend on one email access method.
- Security-first: use approved OAuth/API access or other explicitly authorised integration methods. Never copy browser cookies, session tokens or Work Profile credentials into the service.
- Human-in-the-loop: do not bypass CAPTCHA, MFA, access controls or anti-bot protections.
- Auditable: record who triggered a workflow, what ran, and its outcome.
- Secret-safe: credentials and tokens belong in a managed secrets store, never in Git.

## Repository layout

```text
frontend/             Shared team portal
backend/              API and authentication boundary
workflow-engine/      Workflow definitions and orchestration
email-connectors/     Pluggable email provider adapters
browser-automation/   Cloud browser workers
docs/                 Architecture, roadmap and decisions
```

## Development status

This repository currently contains the project foundation and design documents. No production integrations or credentials are configured yet.

See [Architecture](docs/architecture.md), [Roadmap](docs/roadmap.md), and [Security principles](docs/security-principles.md).
