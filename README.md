# FinanceIQ

India-focused personal finance and stock market quiz as a **PWA** (progressive web app). Play with a curated built-in question bank, or enable **per-session AI-generated questions** via OpenAI behind a small Node API.

## Features

- Multiple game lengths (10 / 15 / 20 / 35 questions), timer, streaks, lifelines, results, and share card UI.
- **Optional AI mode**: each new game can request fresh MCQs from `POST /api/quiz` (same origin when you use `npm start`).
- **Rate limiting** on the quiz endpoint (per IP, configurable) to protect your OpenAI budget.
- **Offline-friendly UI** with a service worker; API calls are not cached.

## Requirements

- **Node.js 18+** (uses native `fetch` and `AbortSignal.timeout` on the server).

## Quick start

```bash
git clone <your-repo-url> financeiq
cd financeiq
npm install
cp .env.example .env
```

Edit `.env` and set **`OPENAI_API_KEY`** if you want AI-generated questions. Then:

```bash
npm start
```

Open **http://localhost:3000** (or the port shown in the terminal if `PORT` is set).

Without `OPENAI_API_KEY`, `/api/quiz` returns `503` and the app **falls back** to the built-in question set.

## Environment variables

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | Required for AI questions. Keep secret; never commit `.env`. |
| `OPENAI_MODEL` | Optional. Default `gpt-4o-mini`. |
| `PORT` | Optional. Server port (default `3000`). |
| `RATE_LIMIT_WINDOW_MS` | Optional. Rate limit window in ms (default 15 minutes). |
| `RATE_LIMIT_MAX` | Optional. Max `/api/quiz` requests per IP per window (default `20`). |
| `ALLOWED_ORIGINS` | Optional. Comma-separated CORS origins if the HTML is served from another host/port. |
| `TRUST_PROXY` | Set to `1` behind a reverse proxy so rate limits use the real client IP. |

See **`.env.example`** for a ready-to-copy template.

## Project layout

```
financeiq/
├── index.html      # App shell, styles, game logic, embedded question bank
├── manifest.json   # PWA manifest
├── sw.js           # Service worker
├── share-card.js   # Share card helper (if referenced)
├── icons/          # App icons
├── server/
│   └── server.js   # Express: static files + POST /api/quiz + OpenAI
├── package.json
├── .env.example
└── README.md
```

## Frontend configuration (optional)

In the page, before or alongside the main script, you can set:

- **`window.FINANCEIQ_API_BASE`** — Base URL for the API (e.g. `'https://api.example.com'`) when the HTML is **not** served from the same origin as `/api/quiz`.
- **`window.FINANCEIQ_USE_AI = false`** — Skip the API and always use the built-in questions.

## Deployment notes

- **Static assets** (HTML, SW, manifest, icons) can be hosted on any static host.
- The current **Express** server (`npm start`) is suitable for a VPS or platforms that run a Node process (e.g. Railway, Render, Fly.io). **Netlify** does not run this server as-is; you would use **Netlify Functions** for `/api/quiz` or host the API elsewhere and set `FINANCEIQ_API_BASE`.

## License

Private project unless you add a public license.
