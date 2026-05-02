export const ENV = {
  cookieSecret: process.env.JWT_SECRET ?? "change-me-in-production",
  databaseUrl: process.env.DATABASE_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  // Admin email: first user to register with this email gets admin role
  adminEmail: process.env.ADMIN_EMAIL ?? "",
  isProduction: process.env.NODE_ENV === "production",
  // Optional: OpenAI-compatible API for AI chat feature
  openaiApiUrl: process.env.OPENAI_API_URL ?? "",
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",
  // Optional: S3-compatible storage for product images
  s3Bucket: process.env.S3_BUCKET ?? "",
  s3Region: process.env.S3_REGION ?? "us-east-1",
  // Optional: Webhook URL for owner notifications (e.g. Slack/Discord/Telegram)
  notifyWebhookUrl: process.env.NOTIFY_WEBHOOK_URL ?? "",
  // Optional: Google OAuth (enter keys to enable Google login)
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  // Optional: Facebook OAuth (enter keys to enable Facebook login)
  facebookAppId: process.env.FACEBOOK_APP_ID ?? "",
  facebookAppSecret: process.env.FACEBOOK_APP_SECRET ?? "",
  // Base URL for OAuth callbacks (e.g. https://yourdomain.com)
  baseUrl: process.env.BASE_URL ?? "http://localhost:3000",
};
