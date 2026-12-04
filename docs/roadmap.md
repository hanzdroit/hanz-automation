# Hanz Automation — Roadmap

## V1 foundation

- [x] Repository and architecture baseline
- [x] Initial backend API skeleton and health endpoint
- [x] Initial workflow and run-state contracts
- [ ] Define user roles: administrator, operator, viewer
- [ ] Database schema for users, workflows, runs and audit events
- [ ] Durable job queue and worker lifecycle
- [ ] Team portal shell
- [ ] Workflow catalogue and manual trigger
- [ ] Run status, logs, cancellation and retry
- [ ] Automated tests and continuous integration

## V1 email capability

- [ ] Define provider-neutral email connector interface
- [ ] Implement local/mock email connector for development
- [ ] Assess Microsoft Graph delegated/application permission options
- [ ] Validate organisation-approved authentication path
- [ ] Search by sender, subject, received date and unread status
- [ ] Read message body and permitted attachments
- [ ] Automatic event/polling trigger with duplicate protection

## V1 browser capability

- [ ] Isolated cloud browser worker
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
- Do not store production passwords, tokens or mailbox contents in source control.
- Do not deploy unattended access until the access method is authorised.
- Test retries, duplicate triggers, worker restarts and human handoff before production.
