require('dotenv').config();

const REQUIRED_VARS = ['BOT_TOKEN', 'BOT_USERNAME', 'ADMIN_ID', 'DATABASE_URL', 'API_KEY'];

const missing = REQUIRED_VARS.filter((key) => !process.env[key]);
if (missing.length > 0) {
  // Thrown synchronously at boot time, before the logger or any I/O exists,
  // so a plain console.error + exit is intentional here.
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in the values before starting the bot.');
  process.exit(1);
}

const adminId = Number(process.env.ADMIN_ID);
if (!Number.isInteger(adminId)) {
  console.error('ADMIN_ID must be a valid integer Telegram user id.');
  process.exit(1);
}

module.exports = {
  botToken: process.env.BOT_TOKEN,
  botUsername: process.env.BOT_USERNAME.replace(/^@/, ''),
  adminId,
  databaseUrl: process.env.DATABASE_URL,
  port: Number(process.env.PORT) || 3000,
  apiKey: process.env.API_KEY,
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
    maxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 20,
  },
  commandCooldownMs: Number(process.env.COMMAND_COOLDOWN_MS) || 3000,
  dailySummaryCron: process.env.DAILY_SUMMARY_CRON || '0 9 * * *',
  enableDailySummary: process.env.ENABLE_DAILY_SUMMARY !== 'false',
  logLevel: process.env.LOG_LEVEL || 'info',
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
};
