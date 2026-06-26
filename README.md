# Telegram Group Management Bot

A production-ready Telegram bot that can be added to any group, tracks every group it joins/leaves, notifies an administrator of group activity, and exposes a small REST dashboard API for monitoring. Built with **Telegraf**, **PostgreSQL**, **Prisma**, and **Express**.

## Features

- Deep-link "Add to Group" button (`?startgroup=true`)
- **No command ever responds inside a group, for anyone — including the admin.** Groups are monitored entirely passively, through Telegram update listeners (not commands). All bot interaction happens in the bot's private chat.
- Detects bot join/leave/promotion/demotion via `my_chat_member`
- Detects other members' admin promotions/demotions via `chat_member`
- Detects group title changes via `new_chat_title`
- Sends a welcome message to newly joined groups, and notifies the admin
- Full audit trail in the `EventLog` table (`BOT_ADDED`, `BOT_REMOVED`, `TITLE_CHANGED`, `ADMIN_CHANGED`, `PERMISSIONS_CHANGED`, ...)
- `/start` is the only command non-admins can use (private chat only) — it shows the "Add Bot To Group" link. Everything else is admin-only.
- Group whitelist/blacklist (blacklisted groups cause the bot to auto-leave)
- CSV / Excel export of all tracked groups
- Daily summary report sent to the admin via cron
- Per-user rate limiting + per-command cooldown
- API-key-protected REST dashboard (`/health`, `/stats`, `/groups`, `/groups/:id`, `/events`)
- Winston logging to `logs/error.log` and `logs/combined.log`
- Docker, Docker Compose, and PM2 deployment configs

## Project Structure

```
src/
  bot/
    commands/       /start, /help, /ping, /status, admin + bonus commands (all private-chat only)
    handlers/        my_chat_member, chat_member, new_chat_members, new_chat_title
    index.js         Telegraf bot assembly + launch
  middlewares/        adminOnly, rateLimiter, cooldown, errorHandler, apiKeyAuth, requestLogger
  services/           groupService, userService, eventLogService, broadcastService,
                       statsService, exportService, schedulerService, notifyAdminService
  database/           Prisma client singleton
  controllers/        Express route handlers (health, stats, groups, events)
  routes/             Express routers
  config/             env loader + constants
  utils/              logger (Winston), validators, formatters, CSV/Excel exporters
  app.js              Express app assembly
  server.js           Entrypoint: boots DB, bot, scheduler, and HTTP server
prisma/
  schema.prisma       Group, User, EventLog models
logs/                  error.log / combined.log (created at runtime)
Dockerfile
docker-compose.yml
ecosystem.config.js
```

## 1. Prerequisites

- Node.js 22+
- PostgreSQL 14+ (or use the bundled Docker Compose service)
- A Telegram bot token from [@BotFather](https://t.me/BotFather)

## 2. BotFather Setup

1. Open [@BotFather](https://t.me/BotFather) and run `/newbot`, follow the prompts. Save the **token**.
2. Run `/setjoingroups` → **Enable** (allows the bot to be added to groups).
3. Run `/setprivacy` → **Disable**. This is required so the bot receives all group messages, not just commands and replies — without this, the bot will still receive `my_chat_member`/`chat_member` updates (membership changes always bypass privacy mode) but will **not** see plain text messages or `new_chat_members`/`new_chat_title` updates reliably.
4. Note your bot's `@username` for `BOT_USERNAME`.
5. Get your own numeric Telegram user id from [@userinfobot](https://t.me/userinfobot) for `ADMIN_ID`.

## 3. Local Development

```bash
git clone <this-repo>
cd telegram-group-management-bot
npm install
cp .env.example .env
# edit .env: BOT_TOKEN, BOT_USERNAME, ADMIN_ID, DATABASE_URL, API_KEY
```

### PostgreSQL setup

Either install PostgreSQL locally and create a database:

```bash
createdb group_monitor_bot
```

Or start just the database via Docker:

```bash
docker compose up -d postgres
```

### Prisma migration

```bash
npx prisma migrate dev --name init
npx prisma generate
```

This creates the `groups`, `users`, and `event_logs` tables and generates the Prisma client. `npm run prisma:studio` opens a GUI to browse the database.

### Run the bot

```bash
npm run dev     # nodemon, auto-restart on file changes
# or
npm start       # plain node
```

You should see `Bot launched as @your_bot_username` and `Dashboard API listening on port 3000` in the console/logs.

## 4. Environment Variables

| Variable | Description |
|---|---|
| `BOT_TOKEN` | Token from BotFather |
| `BOT_USERNAME` | Bot's username, no `@` |
| `ADMIN_ID` | Your numeric Telegram user id; receives notifications and can run admin commands |
| `DATABASE_URL` | Postgres connection string |
| `PORT` | Express dashboard API port (default `3000`) |
| `API_KEY` | Required `x-api-key` header value for the dashboard API |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX_REQUESTS` | Per-user sliding window rate limit |
| `COMMAND_COOLDOWN_MS` | Minimum delay between repeated uses of the same command by the same user |
| `DAILY_SUMMARY_CRON` | Cron expression for the daily admin summary (default `0 9 * * *`) |
| `ENABLE_DAILY_SUMMARY` | Set `false` to disable the daily summary job |
| `LOG_LEVEL` | Winston log level: `error`, `warn`, `info`, `debug` |
| `NODE_ENV` | `development` / `production` |

## 5. Commands

No command ever responds inside a group — not even for the admin. Groups are
monitored passively through Telegram update listeners (`my_chat_member`,
`chat_member`, `new_chat_members`, `new_chat_title`), which keep working
regardless. All commands below only work in the bot's **private chat**.

### Everyone (private chat only)
| Command | Description |
|---|---|
| `/start` | Main menu. Non-admins only see **Add Bot To Group** and **Help** |
| `/help` | Non-admins get a one-line explanation; the admin gets the full command list |

### Admin only (`ADMIN_ID`, private chat only)
| Command | Description |
|---|---|
| `/ping` | Replies `Pong` |
| `/status` | Bot uptime, DB connectivity, active/total group counts |
| `/groups` | List all tracked groups |
| `/group <group_id>` | Detailed info + recent events for one group |
| `/stats` | Total/active/inactive groups, total users, total events |
| `/broadcast <message>` | Send an HTML message to every active group |
| `/removegroup <group_id>` | Delete a group and its event history |
| `/whitelist <group_id> [on\|off]` | Whitelist a group |
| `/blacklist <group_id> [on\|off]` | Blacklist a group — the bot leaves immediately and auto-leaves if re-added |
| `/exportcsv` | Download all groups as CSV |
| `/exportexcel` | Download all groups as Excel (.xlsx) |

## 6. Dashboard API

All routes require an `x-api-key` header matching `API_KEY`.

```
GET /health             -> { status, uptimeSeconds, timestamp, database }
GET /stats              -> { totalGroups, activeGroups, inactiveGroups, totalUsers, totalEvents }
GET /groups             -> { count, groups[] }   (?activeOnly=true&limit=100)
GET /groups/:id         -> single group + its 20 most recent events
GET /events             -> { count, events[] }   (?groupId=-100123&limit=100)
```

Example:

```bash
curl -H "x-api-key: $API_KEY" http://localhost:3000/stats
```

## 7. Deployment

### Docker Compose (recommended — includes PostgreSQL)

```bash
cp .env.example .env   # fill in BOT_TOKEN, BOT_USERNAME, ADMIN_ID, API_KEY
docker compose up -d --build
docker compose logs -f bot
```

The `bot` container runs `prisma migrate deploy` automatically on every start before launching the server, so schema updates are applied on each deploy.

### Docker only (external Postgres)

```bash
docker build -t group-monitor-bot .
docker run -d --name group-monitor-bot \
  --env-file .env \
  -p 3000:3000 \
  -v $(pwd)/logs:/usr/src/app/logs \
  group-monitor-bot
```

### PM2

```bash
npm install -g pm2
npm install
npx prisma migrate deploy
npx prisma generate
pm2 start ecosystem.config.js
pm2 save
pm2 startup   # configure PM2 to start on boot
```

Useful PM2 commands: `pm2 logs group-monitor-bot`, `pm2 restart group-monitor-bot`, `pm2 monit`.

### Ubuntu Server (bare metal / VPS)

```bash
# 1. Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib
sudo -u postgres createuser --pwprompt bot_user
sudo -u postgres createdb -O bot_user group_monitor_bot

# 3. Clone & configure
git clone <this-repo> /opt/group-monitor-bot
cd /opt/group-monitor-bot
npm install
cp .env.example .env   # edit values; DATABASE_URL uses bot_user above
npx prisma migrate deploy
npx prisma generate

# 4. Run with PM2 (see above) or systemd
sudo npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd
```

Open the dashboard port in the firewall if you need external access:

```bash
sudo ufw allow 3000/tcp
```

For production, put Nginx (or Caddy) in front of port 3000 with TLS, and keep the API key secret — it is the only thing protecting the dashboard endpoints.

## 8. Troubleshooting

| Symptom | Likely cause |
|---|---|
| Bot doesn't respond to commands in groups | This is intentional, not a bug — see Features above. Message the bot's private chat instead |
| Bot doesn't track joins/leaves/title changes | Privacy mode still enabled — run `/setprivacy` → Disable in BotFather, then remove and re-add the bot |
| `my_chat_member` events never fire | Make sure `bot.launch({ allowedUpdates: [...] })` includes it (already configured in `src/bot/index.js`) — if you changed the webhook/polling setup, double check `ALLOWED_UPDATES` |
| `chat_member` events for other users never fire | The bot must be a group **administrator** to receive these updates from Telegram |
| Prisma errors on startup | Check `DATABASE_URL`, that Postgres is reachable, and that migrations have been applied (`npx prisma migrate deploy`) |
| `Missing required environment variables` on boot | Copy `.env.example` to `.env` and fill in `BOT_TOKEN`, `BOT_USERNAME`, `ADMIN_ID`, `DATABASE_URL`, `API_KEY` |
| Dashboard API returns 401 | Missing or wrong `x-api-key` header |
| `EADDRINUSE` on port 3000 | Another process is using the port — change `PORT` in `.env` |
| Broadcast marks groups inactive unexpectedly | This happens automatically when Telegram returns a 403 (bot was removed) — check `/group <id>` event history to confirm |

## 9. Notes on Design Decisions

- Group/user Telegram ids are stored as `BigInt` in Postgres (Telegram chat ids can exceed 32-bit range). `BigInt.prototype.toJSON` is patched once in `src/database/prismaClient.js` so the dashboard API can `JSON.stringify` them safely.
- `chat_member` updates (used for the admin-activity-log bonus feature) are only delivered by Telegram while the bot is an administrator in that chat.
- `/removegroup` performs a hard delete; `EventLog` rows cascade-delete with it (`onDelete: Cascade` in `prisma/schema.prisma`).
- Blacklisting an active group makes the bot leave it immediately; if a blacklisted group later re-adds the bot, `my_chat_member` detects it and the bot leaves again automatically.
- Commands are gated by `privateOnly` (chat must be private) and `adminOnly` (sender must be `ADMIN_ID`), in that order — see `src/middlewares/`. `/info` was removed entirely rather than reworked, since its only purpose (showing the *current* group's info when typed inside it) became impossible once groups stopped accepting commands; `/group <group_id>` from private chat covers the same data and more.
