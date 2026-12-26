/**
 * Notification dispatcher interface for outbid, closing-soon, and order alerts.
 */

export type NotificationKind = "OUTBID" | "ENDING_SOON" | "AUCTION_WON" | "ORDER_UPDATE";

export interface AlertPayload {
  userId: string;
  auctionId: string;
  kind: NotificationKind;
  message: string;
}

export interface NotificationDispatcher {
  sendAlert(payload: AlertPayload): Promise<void>;
}

export const stubNotificationDispatcher: NotificationDispatcher = {
  async sendAlert(payload) {
    if (process.env.NODE_ENV !== "test") {
      console.info(`[Notification:${payload.kind}] user=${payload.userId} ${payload.message}`);
    }
  },
};
