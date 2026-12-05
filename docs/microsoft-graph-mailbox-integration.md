# Microsoft Graph mailbox integration plan

## Goal

The Hanz Automation dashboard monitors the authorised user's Outlook mailbox and creates Crown quotation jobs automatically. The user's laptop and browser do not need to remain open after a durable cloud deployment exists.

## Initial permission boundary

Use Microsoft Graph delegated OAuth for a work or school account. Start with the least privilege that supports the actual workflow:

- `Mail.Read` delegated: read the signed-in user's mailbox, including message body and attachments.
- Do not request `Mail.ReadWrite`, `Mail.Send`, or tenant-wide application permissions for the initial Crown intake workflow.
- If the organisation blocks user consent or requires administrator approval, stop and request the approved process. Do not work around Conditional Access or company device policy.

Microsoft documents that message change notifications require a read permission such as `Mail.Read`. Delegated subscriptions are limited to folders in the signed-in user's mailbox. See [Outlook change notifications](https://learn.microsoft.com/en-us/graph/outlook-change-notifications-overview) and [Microsoft Graph permissions](https://learn.microsoft.com/en-us/graph/permissions-reference).

## Proposed flow

1. An administrator configures the Microsoft Entra app registration and approved redirect URI.
2. A user selects **Connect Outlook** in the authenticated Hanz Automation portal.
3. The backend starts OAuth authorisation-code flow with state and PKCE, then handles the callback server-side.
4. The backend validates the account and performs a minimal Graph read test.
5. The backend creates a message-created subscription for the user's Inbox and stores the subscription metadata.
6. A validated webhook notification enqueues a sync task. The worker fetches the message from Graph and applies Crown enquiry rules.
7. A delta/sync cursor recovers changes missed during webhook outages. Subscription renewal is scheduled before expiry.
8. Matching messages create idempotent Crown quotation jobs for operator review.

## Data minimisation

- Do not store full mailbox copies.
- Do not log message bodies, customer contact details, attachment contents or OAuth tokens.
- Keep only the provider message ID, received timestamp, sender/subject metadata needed for triage, workflow status and audit correlation.
- Retrieve body and attachments only after a message passes the Crown enquiry filter.
- Process attachment bytes in short-lived memory or encrypted temporary storage; delete them after extraction unless a documented business retention rule requires otherwise.
- Provide disconnect/revoke controls and stop new jobs when disconnected.

## Deployment requirements

- A stable public HTTPS callback and webhook URL.
- Server-side encrypted token storage and secret management.
- A durable queue or database-backed job table.
- Webhook validation, notification client-state validation, rate limiting and request-size limits.
- Subscription renewal, retry/backoff, delta recovery and idempotency.
- A production host with authentication on every portal/API route.

GitHub Pages is a public static demo and cannot host this integration. No cloud resources should be deployed and no billing enabled until the owner explicitly approves the cost and deployment plan.

## Build sequence

1. Connector contracts and dashboard connection state.
2. OAuth start/callback with PKCE and secure server-side token storage.
3. Graph mailbox self-test and connection health.
4. Webhook endpoint and subscription lifecycle.
5. Delta sync fallback and duplicate protection.
6. Crown email classifier, extraction and attachment handling.
7. Operator review queue and end-to-end tests with approved test emails.

## Open dependencies

- Microsoft Entra app registration (client ID, tenant policy, redirect URI).
- Whether user consent for delegated `Mail.Read` is allowed by the organisation.
- A stable HTTPS hosting endpoint.
- Approval for mailbox processing and the retention policy.
