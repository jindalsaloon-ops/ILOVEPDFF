# ILOVEPDFF

A clean, friendly, iLovePDF-style interface for **[Stirling PDF](https://github.com/Stirling-Tools/Stirling-PDF)**, built to run on your own machine in Docker and share through **Tailscale**.

- **25 everyday PDF tools** with a polished, responsive frontend
- **Private by design** — all PDF work happens in a separate engine container on an internal Docker network, with no third-party uploads and no visible engine branding
- **No signup, no tracking** — files go only to your server and are removed after processing
- **Live activity counters** — the home page shows total visits and how many people are online now, without cookies or stored IP addresses
- **ILOVEPDFF branding** — custom glossy heart logo in the header, footer, favicons and app icons
- **Tailscale ready** — the app binds to `127.0.0.1` by default, so Tailscale Serve/Funnel is the only remote path

> ILOVEPDFF is an independent interface and is not affiliated with iLovePDF. The engine behind it is not exposed or named anywhere in the public UI.

---

## What's inside

| Category | Tools |
| --- | --- |
| **Organize PDF** | Merge PDF, Split PDF, Organize PDF, Rotate PDF |
| **Optimize PDF** | Compress PDF, OCR PDF, Repair PDF |
| **Convert from PDF** | PDF to Word, PDF to JPG, PDF to PowerPoint, PDF to Excel, PDF to Text, PDF to PDF/A |
| **Convert to PDF** | JPG to PDF, Word to PDF, Excel to PDF, PowerPoint to PDF, HTML to PDF, Markdown to PDF |
| **Edit PDF** | Sign PDF, Watermark PDF, Page Numbers |
| **Secure PDF** | Protect PDF, Unlock PDF, Redact PDF |

Highlights:

- **Organize PDF** shows real page thumbnails in the browser. Drag pages or use the arrow buttons to reorder, remove pages, then save.
- **Sign PDF** runs entirely in your browser (typed or hand-drawn signatures, click-to-place, optional date). The file is never uploaded.
- **Split PDF** supports custom ranges (for example `1-3, 4-6, 8`), every N pages, a fixed number of files, or split points.
- **Watermark PDF** supports text or image/logo watermarks with opacity, rotation, colour, tiling and flattening.
- **Compress PDF** shows how much space you saved; **Protect PDF** supports passwords plus printing/copying/editing permissions.
- **White-label public UI.** The public site never mentions Stirling PDF, the engine version, or the `/studio/` workspace. The workspace proxy is off by default (visitors get a plain 404) and has no link in the UI.

---

## Architecture

```text
                    Tailscale Serve / Funnel (HTTPS)
                                 │
                                 ▼
   Browser  ───────►  ┌─────────────────────────────┐
                      │  ilovepdff-app  (port 3000) │
                      │  • React UI (static build)  │
                      │  • /api/tools/:slug proxy   │
                      │  • optional /studio proxy   │
                      └──────────────┬──────────────┘
                                     │ internal Docker network
                                     ▼
                      ┌─────────────────────────────┐
                      │  ilovepdff-engine (8080)    │
                      │  Stirling PDF 3.6.2         │
                      │  SYSTEM_ROOTURIPATH=/studio │
                      └─────────────────────────────┘
```

- `stirling` is **not published to the host**. Only the `app` container is reachable, and only on `127.0.0.1:3000` by default.
- The backend validates every tool request against a strict allow-list (file count, extensions, magic bytes, option types/ranges) before forwarding it to Stirling PDF.
- Uploads use temporary disk files, are streamed to Stirling and deleted in a `finally` block. Logs contain tool names, timings and sizes — never file contents, filenames or passwords.
- `/studio/` is **disabled by default** (`STUDIO_ENABLED=false`) and returns the same plain 404 as any unknown page, so visitors cannot tell that an engine or workspace exists behind the site. If you set `STUDIO_ENABLED=true` for admin use, the proxy forwards to Stirling PDF and blocks account, admin, storage and API-reference routes.

---

## Quick start (Docker)

Requirements: Docker Desktop (or Docker Engine + Compose v2) and about 2 GB of free RAM for the engine.

```powershell
# 1. Go to the project folder
cd D:\PDF

# 2. Optional: create your settings file
Copy-Item .env.example .env

# 3. Build and start both containers
docker compose up -d --build

# 4. Check that both services are healthy
docker compose ps
```

Open **http://localhost:3000**.

The first start takes roughly 30–60 seconds because Stirling PDF initialises its configuration in `./data/stirling/`. The `app` container waits for the engine health check before starting.

> If `docker` is not recognised in your terminal, open a new PowerShell window (Docker Desktop adds it to `PATH`), or run:
> `& "$env:LOCALAPPDATA\Programs\DockerDesktop\resources\bin\docker.exe" compose up -d --build`

Useful commands:

```powershell
docker compose logs -f app        # API + UI logs
docker compose logs -f stirling   # PDF engine logs
docker compose restart app        # restart just the web app
docker compose down               # stop everything (your data/ folder is kept)
docker compose up -d --build      # rebuild after code or config changes
```

---

## Publish with Tailscale

The app listens on `127.0.0.1:3000`, so it is not exposed to your LAN or the internet until you choose to share it.

### 1. Sign in to Tailscale (once)

```powershell
tailscale up
```

If `tailscale status` says `unexpected state: NoState`, open the **Tailscale** app from the Start menu once (it reconnects the Windows service), then check `tailscale status` again.

### 2. Share with your own devices (tailnet only — recommended)

Tailscale Serve only works after it has been switched on for your tailnet in the [admin console](https://login.tailscale.com/admin/dns) (DNS → HTTPS Certificates, and Serve enabled). If it is not enabled yet, ILOVEPDFF uses **tailnet-only HTTP on port 80**, which needs no extra setup. The helper script detects this automatically:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\tailscale-serve.ps1
```

It prints the URL, for example `http://your-pc.your-tailnet.ts.net/` (or `https://…` once HTTPS is enabled). Only devices signed in to your tailnet can open it.

Manual equivalent:

```powershell
# With HTTPS enabled on the tailnet:
tailscale serve --bg 3000
# Without HTTPS enabled yet (tailnet-only HTTP on port 80):
tailscale serve --bg --http=80 3000
tailscale serve status
```

### 3. Share with the public internet (optional — Funnel)

Funnel gives you a public HTTPS URL. Enable **Funnel** for your tailnet in the Tailscale admin console first (DNS → HTTPS Certificates, and Access Controls → Funnel for this device). Run:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\tailscale-funnel.ps1
```

If Funnel is not enabled yet, the script prints the enable link from Tailscale (for example `https://login.tailscale.com/f/funnel?node=…`) instead of waiting. Once enabled, run it again, or use:

```powershell
tailscale funnel --bg 3000
tailscale funnel status
```

To stop sharing:

```powershell
tailscale serve reset      # removes Serve and Funnel config for port 3000
```

**Before exposing publicly, read [Security notes](#security-notes).** Anyone with a Funnel URL can use the 25 tools, so keep the rate limit enabled and consider Tailscale ACLs or adding an authentication layer in front for untrusted audiences. The workspace proxy stays off by default.

### Want LAN access too?

Set `APP_BIND=0.0.0.0` in `.env` and run `docker compose up -d`. The site will then also be reachable at `http://<your-lan-ip>:3000`.

---

## Cloudflare Pages + Tunnel (frontend in the cloud, API on this PC)

The React frontend can be hosted free on Cloudflare Pages while the Express API and Stirling PDF engine keep running locally in Docker:

- **Pages project root:** `frontend`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Environment variables:** `NODE_VERSION=22`, `API_ORIGIN=<public HTTPS tunnel URL to 127.0.0.1:3000>` and optionally `VITE_SITE_URL=https://ilovepdff.pages.dev`
- **Production branch:** `main`

`frontend/functions/api/[[path]].js` is a Pages Function that streams every `/api/*` request to `API_ORIGIN`, so the browser only talks to the Pages domain. Start the local API and expose it with `powershell -ExecutionPolicy Bypass -File .\scripts\cloudflare-tunnel.ps1` (free Cloudflare quick tunnel), then put the printed `https://*.trycloudflare.com` URL into `API_ORIGIN` and redeploy. A quick-tunnel URL changes when the tunnel restarts; for a permanent backend URL use a named Cloudflare Tunnel on your own domain, or Tailscale Funnel (`https://<machine>.<tailnet>.ts.net`).

SEO files (`robots.txt`, `sitemap.xml`, Open Graph image and canonical/OG tags in `index.html`) currently point to `https://ilovepdff.pages.dev`. When a custom domain is connected, update those URLs, `VITE_SITE_URL` (or set it in Pages), and `Sitemap:` in `robots.txt`. `frontend/src/data/seo.ts` generates route-specific titles, descriptions, canonical URLs and JSON-LD at runtime.

### Legal pages, cookie consent and AdSense preparation

- **Pages:** `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`, `/cookie-policy`, `/blog` and `/blog/:slug` (10 guides). Support email: `sanjaynayak931@gmail.com`. There is no contact form because there is no message-submission backend; the page uses genuine `mailto:` links only.
- **Consent:** the first-visit banner offers Accept All, Reject Non-Essential and Cookie Settings. Preferences are stored in `localStorage` under `ILOVEPDFF_consent_v1` (the only browser storage the app writes). Optional analytics and advertising scripts stay blocked until their category is enabled; no third-party analytics service is active today. Users can reopen settings from the footer or Cookie Policy.
- **Visitor stats (cookieless):** the home page shows online now, visits today and total visits for every visitor without requiring an opt-in click. `/api/presence` accepts `{ visit }` and the server derives a temporary in-memory HMAC key from IP + user-agent + a random per-process secret; raw IP/UA and keys are never written to disk, only aggregate totals are stored. `GET /api/stats` is a read-only snapshot. Daily counts use `STATS_TIMEZONE` (default `Asia/Kolkata`). Older `ILOVEPDFF_visitor_id` values are deleted on load.
- **AdSense (publisher ID configured, loading disabled by default):** The site owner’s real publisher ID, `ca-pub-5194004014793540`, is configured in `frontend/src/lib/ads.ts` and in `frontend/public/ads.txt` (`google.com, pub-5194004014793540, DIRECT, f08c47fec0942fa0`). No advertising script loads while `VITE_ADSENSE_ENABLED=false`.
- **Consent-gated loader + Auto ads:** `frontend/src/components/AdSenseLoader.tsx` injects the same script as the AdSense snippet (`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5194004014793540`, async, `crossorigin="anonymous"`) only when `VITE_ADSENSE_ENABLED=true`, `VITE_ADSENSE_AUTO_ADS` is not `false`, and the visitor has granted Advertising consent. Withdrawing consent removes the script and visible ad nodes from the current page.
- **Manual placements (optional):** `frontend/src/components/AdSlot.tsx` renders responsive `ins.adsbygoogle` units only for valid slot IDs (`VITE_ADSENSE_SLOT_HOME`, `VITE_ADSENSE_SLOT_BLOG`, `VITE_ADSENSE_SLOT_ARTICLE`) and Advertising consent. Manual placements exist only on the home page (between sections) and blog pages, never beside upload/download/tool buttons.
- **To go live with Auto ads after AdSense approval:**
  1. In Cloudflare Pages build variables set `VITE_ADSENSE_ENABLED=true` (optionally `VITE_ADSENSE_AUTO_ADS=true`) and redeploy. `VITE_ADSENSE_CLIENT_ID` already falls back to `ca-pub-5194004014793540`.
  2. In AdSense: **Ads → By site → ilovepdff.pages.dev → Auto ads**, turn Auto ads on and choose formats (In-page is the least intrusive; Overlay/Anchor and Intent-driven formats are optional).
  3. Add a page exclusion for `/tool/` under Auto ads settings so Google does not inject ads near upload, download, merge or conversion controls.
  4. Optional: create manual ad units and add their slot IDs only if you want the extra `AdSlot` placements. Auto ads alone do not need slot IDs.
  5. Confirm the Privacy Policy and Cookie Policy match the live ad setup in the deployed build; their AdSense sections switch wording automatically based on `VITE_ADSENSE_ENABLED`.
  6. Never use placeholder or fake ads; a failed script load hides the manual slot instead of leaving an empty box.

## Configuration

Copy `.env.example` to `.env` and edit as needed. All values are optional.

| Variable | Default | Purpose |
| --- | --- | --- |
| `APP_BIND` | `127.0.0.1` | Host interface for the web app. Keep `127.0.0.1` for Tailscale-only access, or use `0.0.0.0` for LAN access. |
| `APP_PORT` | `3000` | Host port for the web app. If you change it, use the same port with `tailscale serve --bg <port>`. |
| `MAX_FILE_SIZE_MB` | `100` | Maximum size per file. Passed to both the backend and Stirling PDF. |
| `MAX_CONCURRENT_JOBS` | `3` | Number of PDF jobs processed at once. Extra jobs wait in a queue. |
| `MAX_QUEUE` | `25` | Maximum number of waiting jobs before new requests get a "server busy" message. |
| `RATE_LIMIT_PER_MIN` | `60` | Requests per minute per client IP. Set `0` to disable. |
| `STUDIO_ENABLED` | `false` | Set `true` to expose the raw `/studio/` workspace proxy for admin use. While `false`, `/studio` and every path under it return a plain 404. There is no Studio link in the UI either way. |
| `TRUST_PROXY` | `true` | Trust `X-Forwarded-For` so rate limits apply per client behind Tailscale Serve. |
| `STATS_TIMEZONE` | `Asia/Kolkata` | IANA time zone used for the “visits today” counter. |
| `STIRLING_API_KEY` | *(empty)* | Only needed if you enable login on Stirling PDF yourself. |

### Extra OCR languages

The engine image ships with English, German, French, Portuguese and Simplified Chinese OCR data, and all five are offered in the OCR tool. You can add more Tesseract `.traineddata` files to `./data/stirling/tessdata/` (mounted at `/usr/share/tessdata` inside the engine). To expose additional languages in the UI, add their codes to the `ocr-pdf` tool in `backend/src/tools.js` and `frontend/src/tools/options.tsx`, then rebuild.

---

## Local development (without rebuilding Docker)

Backend:

```powershell
cd D:\PDF\backend
npm install
$env:STIRLING_URL = "http://localhost:8080/studio"
npm run dev
```

Frontend (Vite dev server with hot reload, proxies `/api` and `/studio` to port 3000):

```powershell
cd D:\PDF\frontend
npm install
npm run dev
# open http://localhost:5173
```

For local development you need a Stirling PDF instance reachable on the host. For example:

```powershell
docker run -d --name stirling-dev -p 8080:8080 `
  -e SECURITY_ENABLELOGIN=false -e DISABLE_ADDITIONAL_FEATURES=true `
  -e SYSTEM_ROOTURIPATH=/studio stirlingtools/stirling-pdf:3.6.2
```

Production build check:

```powershell
cd D:\PDF\frontend
npm run build
```

---

## API reference (backend)

All tool endpoints accept `multipart/form-data`, return the processed file directly, and never store results.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | App + engine status (`200` when the engine is up, `503` otherwise). Engine version is not exposed. |
| `GET` | `/api/config` | Public settings: site name, UI version, file limit. |
| `GET` | `/api/stats` | Public read-only visitor counters: `{ totalVisits, visitsToday, onlineNow, day }`. Never sets a cookie or records a visitor. |
| `POST` | `/api/presence` | Cookieless heartbeat and visit count: `{ visit }` → `{ totalVisits, visitsToday, onlineNow, day }`. The server derives an ephemeral in-memory key from the request (legacy `{ visitorId }` is still accepted). Visits are de-duplicated for 30 minutes; presence uses a 50-second online window. |
| `GET` | `/api/tools` | List of server-side tools with file limits. |
| `POST` | `/api/tools/:slug` | Run a tool. Files go in repeated `fileInput` fields; options are regular form fields. |

Example — merge two PDFs:

```powershell
curl.exe -X POST "http://localhost:3000/api/tools/merge-pdf" `
  -F "fileInput=@cover.pdf" -F "fileInput=@appendix.pdf" `
  -F "generateBookmarks=true" -F "generateTocPage=false" `
  -o merged.pdf
```

Response headers include `X-Result-Name`, `X-Original-Size`, `X-Result-Size`, `X-Processing-Ms` and, for range splits, `X-Output-Count`. Errors use a consistent JSON shape:

```json
{ "error": { "code": "OWNER_PASSWORD_REQUIRED", "message": "This PDF is restricted. Enter its permissions (owner) password…" } }
```

Status codes: `400` validation, `403` forbidden (for example wrong password type), `413` file too large, `422` processing/no output, `429` rate limited, `502/503/504` engine problems.

Supported slugs and their options are defined in [`backend/src/tools.js`](backend/src/tools.js). Client-side-only tool `sign-pdf` is not part of `/api/tools`.

---

## Security notes

- **Designed for personal/team use.** Stirling PDF runs with `SECURITY_ENABLELOGIN=false` so the interface works without accounts. Anyone who can reach the site can use the 25 tools.
- **Private by default.** The app binds to `127.0.0.1`; Stirling is never published to the host. Use Tailscale Serve for tailnet-only access.
- **Engine hidden from visitors.** The public UI and API responses contain no engine name, version, container details or workspace links. `/studio` returns 404 unless you explicitly set `STUDIO_ENABLED=true` (keep it `false` on public deployments).
- **Public Funnel exposure.** If you enable Funnel, put Tailscale ACLs, a reverse-proxy login (Authelia, Cloudflare Access, basic auth, etc.) or network restrictions in front of it for untrusted audiences. Rate limiting (`RATE_LIMIT_PER_MIN`), concurrency limits and a 100 MB per-file cap are enabled by default to reduce abuse.
- **Studio proxy restrictions (only if enabled).** When `STUDIO_ENABLED=true`, `/studio/api/v1/admin`, `user`, `team`, `invite`, `auth`, `storage`, `database`, `ownership`, `connected-accounts`, `processing-folders`, `workflow`, `integration(s)`, plus Swagger and actuator paths are blocked with `403`. With the default `false`, everything under `/studio` is simply a 404.
- **Validation.** Every `/api/tools/:slug` request is checked against the tool's allow-list (file count, extension, magic bytes, option names/types/ranges) before anything is sent to the engine.
- **Temporary files.** Uploads are written to the app container's temporary directory, streamed to the engine, and removed after the request. A periodic sweep (every 30 minutes) removes leftover upload files older than two hours. These are best-effort measures, not a forensic-erasure guarantee; see the Privacy Policy wording.
- **Visitor stats.** Only aggregate counts are written to `DATA_DIR/stats.json` (lifetime total, daily totals capped at 400 days and the configured time zone). Online presence, IP-based rate-limit counters and per-visitor dedupe timestamps live in memory only; cookieless presence uses a random per-process HMAC secret and never stores raw IP addresses or user agents. Optional analytics/advertising scripts remain consent-gated.
- **No file logging.** Logs contain tool slug, timing, byte counts and error codes — no filenames, contents or passwords.
- **Client-side signing.** Sign PDF uses PDF.js and pdf-lib in the browser. The PDF is never uploaded.

---

## Project structure

```text
D:\PDF
├─ docker-compose.yml          # stirling + app services
├─ Dockerfile                  # multi-stage build: Vite frontend → Node runtime
├─ .env.example                # copy to .env
├─ backend/
│  ├─ package.json
│  └─ src/
│     ├─ server.js             # Express app, uploads, queue, rate limit, Studio proxy
│     ├─ processing.js         # validation, Stirling calls, split orchestration
│     ├─ tools.js              # server-side tool catalog + option schemas
│     ├─ file-types.js         # extensions, MIME types, magic bytes, filenames
│     └─ errors.js
├─ frontend/
│  ├─ package.json
│  ├─ .env.example             # Frontend build-time settings (AdSense disabled by default)
│  ├─ public/ads.txt           # Google seller record for pub-5194004014793540
│  ├─ public/fonts/            # Caveat handwriting font (OFL)
│  └─ src/
│     ├─ data/tools.ts         # UI tool catalog, categories, icons, colours
│     ├─ data/blog-meta.ts     # Blog metadata used for SEO/JSON-LD
│     ├─ data/blog.ts          # 10 original PDF guides + FAQs
│     ├─ data/seo.ts           # Per-route titles, descriptions, JSON-LD, support email
│     ├─ pages/                # Home, Tool, Organize, Sign, legal/company pages, Blog
│     ├─ components/           # Header, Footer, CookieConsent, AdSlot, ContentShell…
│     ├─ context/              # SiteContext, ConsentContext
│     ├─ tools/options.tsx     # per-tool option forms + client validation
│     ├─ lib/                  # API client, consent storage, ads config, PDF helpers
│     └─ styles/global.css     # complete design system + responsive layout
├─ scripts/
│  ├─ tailscale-serve.ps1      # tailnet-only sharing
│  └─ tailscale-funnel.ps1     # public internet sharing
└─ data/stirling/              # created at runtime (configs, logs, tessdata)
```

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Footer says **temporarily unavailable** | Run `docker compose ps`. The engine can take ~45 s to become healthy on first start. Check `docker compose logs stirling`. |
| `app` container is unhealthy | `docker compose logs app`. Usually the engine is still starting; the app's health check returns `503` until Stirling responds. |
| **413 File too large** | Increase `MAX_FILE_SIZE_MB` in `.env` and run `docker compose up -d`. |
| **The PDF engine is not reachable** | Make sure both containers are on the `ilovepdff_backend` network (`docker compose up -d`) and `STIRLING_URL` is `http://stirling:8080/studio`. |
| Unlock says **permissions (owner) password** needed | The PDF has printing/copying/editing restrictions. Enter the permissions password (not the opening password) to remove them. |
| OCR language fails | The language data is not installed. Only `eng`, `deu`, `fra`, `por` and `chi_sim` are offered by default. |
| `/studio/` returns 404 | Expected. The workspace is hidden and disabled by default (`STUDIO_ENABLED=false`). Set `STUDIO_ENABLED=true` in `.env` and rebuild only if you want the raw workspace for yourself. |
| `tailscale status` says `unexpected state: NoState` | Open the **Tailscale** app from the Start menu once (no admin needed); it should switch to `Running`. If not, restart the Tailscale service from an Administrator terminal: `Restart-Service Tailscale -Force`. |
| `tailscale serve` says not connected | Run `tailscale up` and complete sign-in, then run the script again. |
| `tailscale serve` says **Serve is not enabled on your tailnet** | Use the helper script (falls back to tailnet-only HTTP on port 80), or enable HTTPS/Serve at the link Tailscale prints: `https://login.tailscale.com/f/serve?node=…`, then run `tailscale serve --bg 3000` again. |
| `tailscale funnel` says **Funnel is not enabled** | Open the link Tailscale prints (`https://login.tailscale.com/f/funnel?node=…`), enable HTTPS Certificates and Funnel in the admin console, then run the funnel script again. |
| Tailscale script blocked by execution policy | `powershell -ExecutionPolicy Bypass -File .\scripts\tailscale-serve.ps1` |
| Port 3000 already in use | Change `APP_PORT` in `.env` (for example `3001`) and use `tailscale serve --bg 3001`. |

---

## Credits & licences

- **Stirling PDF** — open-source PDF platform (open-core; see the upstream repository for licence details). This project uses the public `stirlingtools/stirling-pdf:3.6.2` image.
- **Caveat** font — Copyright 2014 The Caveat Project Authors, licensed under the SIL Open Font License 1.1 (`frontend/public/fonts/Caveat-OFL.txt`).
- **Plus Jakarta Sans** — via `@fontsource-variable/plus-jakarta-sans` (SIL Open Font License).
- **React, Vite, PDF.js, pdf-lib, JSZip, Express, Multer, Lucide** — their respective open-source licences.

The ILOVEPDFF name, interface design and source code in this folder are original to this project.
