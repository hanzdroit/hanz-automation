# Security and Access Principles

## Identity and permissions

- Require individual user accounts; do not share a single operator login.
- Apply role-based access control and least privilege.
- Record the actor for every manual trigger, approval and administrative change.
- Use managed identity or a secrets manager for service-to-service credentials.

## Company mailbox data

- Access company email only through an organisation-approved integration and permission model.
- Prefer the minimum required read permissions.
- Do not copy or replay browser cookies, session tokens, passwords, MFA secrets or Android Work Profile credentials.
- Do not attempt to evade Conditional Access, Intune, device compliance or other organisation controls.
- Minimise retained email content and attachments; define retention and deletion rules before production.

## Browser automation

- Use isolated workers and approved accounts.
- Do not bypass CAPTCHA, MFA, bot detection, rate limits or website access controls.
- Pause and request an authorised human when a protected challenge appears.
- Keep secrets out of screenshots, logs and source code.
- Respect the target website's terms and permitted automation methods.

## Auditability

Record workflow ID, run ID, initiating user or trigger, timestamps, step outcomes, retries and human approvals. Avoid logging full email bodies or sensitive attachment contents by default.

## Incident readiness

Provide a way to disable a connector, revoke its credentials, stop queued jobs and review recent execution history.
