import { ENV } from "./env";

export type NotificationPayload = {
  title: string;
  content: string;
};

/**
 * Notify the project owner about important events.
 * Sends to a webhook URL if configured (Slack/Discord/Telegram),
 * otherwise logs to console.
 */
export async function notifyOwner(
  payload: NotificationPayload
): Promise<boolean> {
  const { title, content } = payload;

  if (!title?.trim() || !content?.trim()) {
    console.warn("[Notification] Empty title or content, skipping");
    return false;
  }

  console.log(`[Notification] ${title}\n${content}`);

  if (!ENV.notifyWebhookUrl) {
    return true;
  }

  try {
    const response = await fetch(ENV.notifyWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `${title}\n${content}`,
        content: `**${title}**\n${content}`,
      }),
    });

    if (!response.ok) {
      console.warn(`[Notification] Webhook failed (${response.status})`);
      return false;
    }

    return true;
  } catch (error) {
    console.warn("[Notification] Webhook error:", error);
    return false;
  }
}
