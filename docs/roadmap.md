# Hanz Automation — Roadmap

## V1 foundation

- [x] Repository and architecture baseline
- [x] Initial backend API skeleton and health endpoint
- [x] Initial workflow and run-state contracts
- [x] Define free-tier-first cost policy and deployment approval gate
- [x] Define initial user roles: administrator, operator, viewer
- [x] Choose application-managed username/password login for the initial portal (no email or Entra dependency)
- [ ] Implement administrator-provisioned accounts; no public self-registration
- [ ] Implement secure password hashing, login throttling, session cookies, CSRF protection and role enforcement
- [ ] Implement administrator password reset, account disablement and session revocation
- [ ] Move the public GitHub Pages prototype to an authenticated hosting boundary before real team access
- [ ] Keep Microsoft Entra sign-in as a deferred optional integration, only if needed later
- [ ] Database schema for users, workflows, runs and audit events
- [ ] Durable job queue and worker lifecycle
- [ ] Team portal shell
- [ ] Workflow catalogue and manual trigger
- [ ] Run status, logs, cancellation and retry
- [x] Automated API route tests and continuous integration
- [ ] Local end-to-end mock workflow test

## V1 cloud foundation

- [ ] Confirm a dedicated Hanz Automation Google Cloud project, separate from Badminton AI Coach
- [ ] Review billing account access and current regional pricing
- [ ] Configure budget notifications and verify whether an enforceable spend cap is available
- [ ] Deploy API to Cloud Run only after owner approval
- [ ] Verify scale-to-zero, conservative resource limits and maximum instance count
- [ ] Verify health endpoint from office network

## V1 email capability

- [x] Define provider-neutral email connector interface
- [ ] Implement local/mock email connector for development
- [x] Assess Microsoft Graph delegated/application permission options
- [ ] Validate organisation-approved authentication path (requires Microsoft 365 tenant policy confirmation)
- [ ] Search by sender, subject, received date and unread status
- [ ] Read message body and permitted attachments
- [ ] Automatic event/polling trigger with duplicate protection

## V1 browser capability

- [ ] Isolated cloud browser worker proof of concept
- [ ] Measure browser runtime, CPU, memory and networking cost
- [ ] Secure per-workflow browser configuration
- [ ] Approved sign-in and session lifecycle
- [ ] Form filling and result capture
- [ ] Human handoff for CAPTCHA, MFA and protected challenges
- [ ] Screenshots and step-level execution logs with sensitive-data redaction

## First workflow: Crown quotation

- [ ] Confirm email matching rules
- [ ] Map email fields to quotation form fields
- [ ] Validate required fields before browser execution
- [ ] Add duplicate-submission protection
- [ ] Add success/failure reporting
- [ ] Test with non-production or approved test cases

## Release principles

- Keep Badminton AI Coach completely separate.
- Do not deploy billable cloud resources without explicit owner approval.
- Do not store production passwords, tokens or mailbox contents in source control.
- Do not deploy unattended access until the access method is authorised.
- Test retries, duplicate triggers, worker restarts and human handoff before production.
