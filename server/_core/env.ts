export const ENV = {
  cookieSecret: process.env.JWT_SECRET ?? "change-me-in-production",
  databaseUrl: process.env.DATABASE_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  // Optional: OpenAI-compatible API for AI chat feature
  openaiApiUrl: process.env.OPENAI_API_URL ?? "",
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",
  // Optional: S3-compatible storage for product images
  s3Bucket: process.env.S3_BUCKET ?? "",
  s3Region: process.env.S3_REGION ?? "us-east-1",
  // Optional: Webhook URL for owner notifications (e.g. Slack/Discord/Telegram)
  notifyWebhookUrl: process.env.NOTIFY_WEBHOOK_URL ?? "",
};
