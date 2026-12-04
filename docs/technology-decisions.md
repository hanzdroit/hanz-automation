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

### Next decision

Select the persistence and job-queue design before implementing real workflow runs. The choice must support retries, idempotency, audit history, and multi-user access.
