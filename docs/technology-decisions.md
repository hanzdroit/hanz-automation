# Initial Technology Decisions

## Decision 001 — Small TypeScript backend

**Status:** Accepted for the V1 prototype

### Choice

- Node.js 22 or newer
- TypeScript with strict type checking
- Node's built-in HTTP server for the first API routes
- tsx for local development
- PostgreSQL and a durable queue will be evaluated when persistence and job execution are added

### Why

The first milestone is to establish a simple, testable API without committing early to a large framework or cloud provider. Keeping the initial API dependency-light makes it easier to run locally and deploy later.

### Current boundaries

- The API currently exposes health and workflow-catalogue read endpoints.
- The Crown workflow is listed as planned, not executable.
- There is no real mailbox connection, browser automation, user authentication, database, or durable queue yet.
- The workflow-engine contracts are definitions only; they do not execute jobs.

## Decision 002 — Free-tier-first deployment

**Status:** Accepted as a design constraint; no cloud deployment authorised yet

### Choice

- Keep GitHub Pages as a static dashboard preview.
- Use Google Cloud Run as the leading API hosting candidate, with request-based billing and scale-to-zero.
- Keep the API, browser worker, database and queue as separate deployable concerns.
- Use mock data and local development until the API and workflow behaviour are tested.
- Evaluate persistence and durable queue choices only after the workflow lifecycle is defined.

### Why

The initial operating-cost target is RM0/month. Cloud Run has a published monthly free usage allowance, but free-tier eligibility and charges vary by service, region and usage. The design must therefore minimise always-on resources and avoid adding paid managed services prematurely.

### Constraints

- No always-on VM, minimum Cloud Run instances, paid database, paid queue, load balancer, NAT gateway or paid API without explicit owner approval.
- Use a dedicated Hanz Automation cloud project, separate from Badminton AI Coach.
- Set conservative resource limits and maximum instance counts.
- Review current regional pricing before deployment.
- Configure billing visibility and appropriate alerts before enabling workloads. Alerts-only budgets do not cap spending; evaluate enforceable spend caps where supported.
- Any deployment that could incur charges requires an approval summary first.

See [Free-tier and cost-control policy](free-tier-and-cost-control.md).

### Next decision

Choose a persistence and queue design only after a mock workflow demonstrates the required job lifecycle, retry, idempotency and audit behaviour.
