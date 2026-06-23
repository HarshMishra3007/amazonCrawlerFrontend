# Amazon Product Intelligence UI

React dashboard for the [Amazon Product Intelligence API](https://github.com/HarshMishra3007/amazonCrawlerBackend) backend.

## Live demo

| | URL |
|---|-----|
| **Live app** | https://amazoncrawler.netlify.app |
| **Backend API** | https://amazoncrawlerbackend.onrender.com |
| **Frontend repo** | https://github.com/HarshMishra3007/amazonCrawlerFrontend |
| **Backend repo** | https://github.com/HarshMishra3007/amazonCrawlerBackend |
| **Project overview** | [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) (architecture + why crawls may fail in prod) |

## Features

- **Product list** — tracked products with current price and crawl status
- **Product detail** — images, description, price history chart, competitor comparison
- **Admin panel** — bulk add/edit/delete, manual crawl, crawl status

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Leave `VITE_API_URL` empty — Vite proxies `/api` to `localhost:8080`.

Set `CORS_ALLOWED_ORIGINS=http://localhost:5173` on the backend for local dev.

## Production deployment (Netlify)

1. Import **amazonCrawlerFrontend** from GitHub on [Netlify](https://netlify.com)
2. Build settings are in `netlify.toml` (or use: build `npm run build`, publish `dist`)
3. **Environment variable** (required):

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://amazoncrawlerbackend.onrender.com` |

4. On **Render** (backend), set `CORS_ALLOWED_ORIGINS`:

```
https://amazoncrawler.netlify.app,http://localhost:5173
```

SPA routing: `public/_redirects` and `netlify.toml`.

### Vercel (alternative)

Same `VITE_API_URL`; use `vercel.json` for SPA rewrites.

### Verify locally against production API

```bash
VITE_API_URL=https://amazoncrawlerbackend.onrender.com npm run build
npm run preview
```

## Admin login

Use the credentials set in Render (`ADMIN_USERNAME` / `ADMIN_PASSWORD`).

## Routes

| Route | Description |
|-------|-------------|
| `/` | List own products |
| `/products/:id` | Product detail + chart + competitors |
| `/admin` | Admin panel (HTTP Basic Auth) |

## Tech stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Axios, Recharts

## Known production limitations

### Intermittent crawl failures (timeouts)

On cloud hosting (Render), crawls may fail with:

`Timeout exceeded waiting for #productTitle`

**Why:**

1. **Amazon anti-bot** — Datacenter IPs are often flagged. Amazon may serve CAPTCHA or non-product pages without the expected title selector.
2. **Heavy pages** — Amazon loads slowly in headless Chromium, especially on limited cloud memory.
3. **Web scraping** — This project uses Playwright, not Amazon’s official API. Scraping breaks when Amazon changes HTML or blocks bots.
4. **Retries** — Backend retries up to 3 times; some products succeed on retry, others stay `FAILED` until the next scheduled crawl.

The dashboard shows `PENDING` / `SUCCESS` / `FAILED` accordingly. Occasional failures in production are expected for this architecture.

**Production hardening (out of scope for demo):** residential proxy, Amazon SP-API, dedicated crawler workers with more RAM.
