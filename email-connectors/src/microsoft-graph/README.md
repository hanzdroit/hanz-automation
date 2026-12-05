# Microsoft Graph mailbox connector

This directory is the implementation boundary for the Microsoft 365 mailbox connector.

## Intended authorisation

- OAuth 2.0 authorisation-code flow for a work or school account.
- Delegated Microsoft Graph permission: `Mail.Read`.
- Request only the signed-in user's mailbox.
- No application-wide mailbox permission and no send or modify-mail permission in the initial release.
- Store refresh/access tokens only in a server-side encrypted secret store; never in browser storage, Git, logs or the frontend.

## Monitoring

Use Microsoft Graph change notifications for new message events where a public HTTPS webhook endpoint is available. Maintain the subscription before expiry and validate the notification handshake and client state. Notifications are triggers, not the source of truth: fetch the message from Graph and use a delta/synchronisation cursor to recover missed events.

## Crown enquiry processing

1. Receive a notification or scheduled sync trigger.
2. Fetch the minimal message properties needed for classification.
3. Apply configurable Crown sender/subject/routing rules.
4. Fetch body and permitted attachments only for a likely enquiry.
5. Create an idempotent workflow job using the provider message ID.
6. Extract required quotation fields and send the job to operator review.
7. Delete transient message/attachment payloads after processing according to the approved retention policy.

## Not implemented yet

This folder is a design boundary only. OAuth routes, token storage, Graph API calls, webhook validation, subscription renewal, delta sync, attachment retrieval and production tests still need implementation. Do not show the mailbox as connected until a real token has been validated against Microsoft Graph.
