# SheltNet User Telegram Bot

Telegram bot for managing SheltNet user accounts and subscriptions.

## Features

- User registration and profile management
- Subscription management and access keys
- Payments via Telegram Stars
- Notification settings and real-time events

## Stack

TypeScript, Node.js, Telegram Bot API, WebSocket, Docker.

## Getting Started

Configure the environment variables in a `.env` file, including `BOT_TOKEN`, `API_KEY`, `API_URL`, `SUB_URL`, `WS_URL`, `APPS_URL`, and `ADMIN_IDS`.

```bash
npm ci
npm run build
npm start
```

## Docker

```bash
docker build -t shelt-user-tg-bot .
docker run --env-file .env shelt-user-tg-bot
```

## License

[SheltNet Personal Use License 1.0](LICENSE).
