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

Requires Node.js 22+ and npm.

Copy the example configuration:

```bash
cp .env.example .env
```

Configure service endpoints, credentials, and bot settings in `.env`.

Install dependencies, build, and start:

```bash
npm ci
npm run build
npm start
```

## Docker

```bash
docker build -t shelt-user-tg-bot .
docker run --env-file .env -e IS_DOCKER=true shelt-user-tg-bot
```

## License

[SheltNet Personal Use License 1.0](LICENSE).
