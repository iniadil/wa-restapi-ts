import "dotenv/config";

export const config = {
  port: parseInt(process.env.PORT || "3000"),
  host: process.env.HOST || "0.0.0.0",
  databasePath: process.env.DATABASE_PATH || "./data/sessions.db",
  apiKey: process.env.API_KEY || "",
  webhookUrl: process.env.WEBHOOK_URL || "",
};
