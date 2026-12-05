export type MailboxProvider = "microsoft-graph";

export type MailboxConnectionStatus =
  | "not_configured"
  | "authorisation_required"
  | "connected"
  | "paused"
  | "error";

export interface MailboxMessageSummary {
  providerMessageId: string;
  internetMessageId?: string;
  receivedAt: string;
  senderAddress: string;
  subject: string;
  hasAttachments: boolean;
}

export interface MailboxMessage extends MailboxMessageSummary {
  bodyText: string;
  attachmentIds: string[];
}

export interface MailboxCursor {
  deltaLink?: string;
  subscriptionId?: string;
  subscriptionExpiresAt?: string;
}

export interface MailboxConnector {
  readonly provider: MailboxProvider;
  getConnectionStatus(): Promise<MailboxConnectionStatus>;
  listNewMessages(cursor?: MailboxCursor): Promise<{
    messages: MailboxMessageSummary[];
    nextCursor?: MailboxCursor;
  }>;
  getMessage(providerMessageId: string): Promise<MailboxMessage>;
}

/**
 * Connector implementations must not persist message bodies or attachment
 * contents beyond the configured processing window. Logs must contain
 * correlation IDs and outcome codes, not customer email content.
 */
