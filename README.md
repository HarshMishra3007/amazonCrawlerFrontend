# Amazon Product Intelligence UI

React dashboard for the [Amazon Product Intelligence API](https://github.com/HarshMishra3007/amazonCrawlerBackend) backend.

**Production API:** `https://amazoncrawlerbackend.onrender.com`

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

## Production deployment (Vercel / Netlify)

### 1. Environment variable (required at build time)

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://amazoncrawlerbackend.onrender.com` |

### 2. Backend CORS

On Render, set `CORS_ALLOWED_ORIGINS` to your frontend URL, e.g.:

```
https://your-app.vercel.app,http://localhost:5173
```

### 3. Build settings

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Output directory | `dist` |

SPA routing is configured via `vercel.json` (Vercel) and `public/_redirects` (Netlify).

### 4. Verify locally against production API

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
