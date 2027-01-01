# upbeat

A beautiful, animated status page for UptimeRobot. One read-only API key, no database, deploy in a minute.

<p align="center"><img src="assets/icon.svg" width="72" height="72" alt=""></p>

<p align="center"><img src="assets/demo.gif" alt="upbeat showing six services, a heartbeat animation and 90-day uptime bars" width="800"></p>

**Live demo:** [status.ilkerbalcilar.com](https://status.ilkerbalcilar.com)

## Features

- Overall status with a live heartbeat; the tab title and favicon follow it
- 90 days of daily uptime bars per monitor, with a tooltip per day (30 days on phones, where a tap shows the day)
- 24-hour response-time sparkline per monitor
- Click a row to expand its response-time chart and outage history; `#monitor-id` links open it directly
- Recent incidents, with simultaneous outages merged into one
- Groups from monitor names (`Websites / example.com`)
- Scheduled maintenance banner (paid UptimeRobot plans)
- README badges for the whole page or one monitor
- Atom feed of incidents and maintenance
- Light and dark themes, `prefers-reduced-motion` support, accent colour
- Demo mode with sample data

## Architecture

```mermaid
flowchart LR
    visitor[Visitor] --> page[React SPA, static files]
    page -->|every minute| api[Hono API: /api/status, badge, feed]
    api --> cache[(Memory and edge cache, 1 minute)]
    cache -->|at most once a minute| ur[UptimeRobot getMonitors]
    api -.-> sentry[Sentry, optional]
```

A Vite-built React page plus a small [Hono](https://hono.dev) API. On Cloudflare the same code runs as one Worker with static assets; in Docker, Bun serves both; on Vercel the API is one Node.js function. The API returns only what the page shows, and if UptimeRobot is unreachable the last good data stays with a "Data may be out of date" note.

- **It feels alive.** A heartbeat runs across the summary card and every row. It speeds up and turns red when something goes down, and flatlines on the service that is down.
- **Your key stays on the server.** The browser only ever receives the numbers the page shows. UptimeRobot's read-only key can still list every monitor and your alert contacts, so upbeat never ships it to visitors.
- **It runs on Cloudflare's free plan.** The page is static files served straight from Cloudflare's edge; only `/api/status`, the badge and the feed run code, and they answer from a one-minute edge cache in a millisecond or two.
- **It is kind to rate limits.** About one UptimeRobot refresh a minute per server instance, however many people are watching, shared by the page, the badge and the feed. When UptimeRobot answers 429, upbeat keeps showing the last good data and waits for its `Retry-After` before asking again.
- **Nothing to edit.** Configure everything with environment variables, group monitors by renaming them in UptimeRobot, and pull upstream updates without merge conflicts.

- Security headers are defined once in [`src/server/security-headers.ts`](src/server/security-headers.ts); the servers apply them as middleware and the build generates `_headers` for static files. Framing is allowed so the page can be embedded, and badges send `Cross-Origin-Resource-Policy: cross-origin`.

## Getting started

Requires Docker only.

```sh
echo 'DEMO=true' > .dev.vars
docker compose up --watch
```

This installs the dependencies inside the container and runs `vite` with the Cloudflare plugin on http://localhost:5173; saving a file reloads the page, and changing `package.json` or `bun.lock` restarts the container. The first run also installs the lefthook hooks of [configs](https://github.com/Jubstaaa/configs), which run in the container: ESLint and Prettier on the staged files before each commit, and `verify`, `audit` and alint before each push. If the hooks are missing, write them with `docker compose run --rm dev bunx lefthook install`. Run all checks (format, lint, typecheck, test, knip, jscpd, depcruise and build) by hand with:

```sh
docker compose run --rm dev bun run verify
```

The local Worker reads `.dev.vars` (see `.dev.vars.example`); `bun run start` and the production image read `.env` (see `.env.example`). Both accept the variables in the Environment table.

### Environment

| Variable              | Required         | Default                   | What it does                                                             |
| --------------------- | ---------------- | ------------------------- | ------------------------------------------------------------------------ |
| `UPTIMEROBOT_API_KEY` | yes, unless demo |                           | Read-only UptimeRobot API key                                            |
| `SITE_TITLE`          | no               | `Status`                  | Page title and header                                                    |
| `SITE_DESCRIPTION`    | no               | `Live status and uptime.` | Meta description                                                         |
| `SITE_LOGO`           | no               |                           | Logo URL (`https://…` or a path like `/logo.png`)                        |
| `SITE_URL`            | no               | the request's origin      | Absolute links in the feed                                               |
| `ACCENT_COLOR`        | no               | the theme's green         | Hex colour for "up", e.g. `#6366f1`                                      |
| `DEMO`                | no               | `false`                   | Serve sample data without a key                                          |
| `DEMO_TIME`           | no               | the current time          | Fixed ISO 8601 time for the sample data                                  |
| `SENTRY_DSN`          | no               |                           | Report server errors                                                     |
| `VITE_SENTRY_DSN`     | no               |                           | Report browser errors; set at build time                                 |
| `VITE_RELEASE_ID`     | no               |                           | Release of browser and Worker errors; set at build time                  |
| `SENTRY_AUTH_TOKEN`   | no               |                           | Upload source maps at build time, with `SENTRY_ORG` and `SENTRY_PROJECT` |

Invalid values are ignored with a log line, never a crash. The two DSNs take any Sentry-compatible DSN, such as Sentry's or a self-hosted [GlitchTip](https://glitchtip.com)'s: without them nothing is reported and the browser bundle has no error SDK. The former names `GLITCHTIP_DSN` and `VITE_GLITCHTIP_DSN` still work when the new one is unset, with a deprecation warning at startup or build. Reports leave out request details, user data and breadcrumbs ([`@jubstaa/sentry-config`](https://github.com/Jubstaaa/configs/tree/main/packages/sentry-config)); the build adds the DSN's origin to the Content Security Policy. With `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` set (plus `SENTRY_URL` for a self-hosted server and `SENTRY_RELEASE`, the same value as `VITE_RELEASE_ID`), `@sentry/vite-plugin` uploads the source maps during the build and removes them from the output; without them the build emits no browser source maps. Set `SITE_URL` when upbeat runs behind a proxy, so feed links use your public address.

### Try it without a key

```sh
docker run -p 3000:3000 -e DEMO=true ghcr.io/jubstaaa/upbeat:1
```

## Usage

### Groups

Name a monitor `Group / Name` in UptimeRobot and it appears under that group: `Websites / example.com` shows as `example.com` under **Websites**. The separator is a slash with spaces around it, so URL-like names such as `api.example.com/health` stay as they are. Monitors without a group are listed first under **Services**. Groups and monitors are sorted alphabetically.

### Badges

Live from [status.ilkerbalcilar.com](https://status.ilkerbalcilar.com):

[![status](https://status.ilkerbalcilar.com/badge.svg)](https://status.ilkerbalcilar.com)
[![ilkerbalcilar.com](https://status.ilkerbalcilar.com/badge.svg?monitor=ilkerbalcilar-com)](https://status.ilkerbalcilar.com/#ilkerbalcilar-com)

Add them to your own README:

```markdown
![status](https://status.example.com/badge.svg)
![api](https://status.example.com/badge.svg?monitor=public-api)
```

The overall badge reads `status | operational`, `degraded`, `outage` or `maintenance`. A monitor badge reads `<name> | up 99.98%`. The monitor id is the one in the page's `#…` link when you expand its row.

### Feed

Subscribe to `https://status.example.com/feed.xml` in any feed reader to hear about incidents and scheduled maintenance.

### Known limits

- Maintenance windows only exist on paid UptimeRobot plans, and upbeat shows one-time windows only; recurring windows are skipped because their times have no time zone in the API.
- History is fixed at 90 days and days are in UTC.
- Data is at most a minute behind UptimeRobot, which itself checks every 5 minutes on the free plan.
- One UptimeRobot account per deployment; every monitor the key can read is shown. To hide a monitor, use a separate UptimeRobot account or remove it.
- The cache lives in each server instance. On Cloudflare, several instances can each refresh once a minute, which stays well inside UptimeRobot's free-plan limit of 10 requests a minute for a personal page.

## Development

```sh
docker compose run --rm dev bun run verify
```

Lighthouse audits the live site every Monday with the shared score assertions and opens an issue when it fails (`lighthouse.yml`). The Playwright smoke test (`bun run test:e2e`) needs a browser, which the dev image does not ship; CI runs it on every pull request, together with a shared smoke test of the demo server in Desktop Chrome and on an iPhone 15.

## Deployment

You need a **read-only API key**: UptimeRobot → [Integrations & API](https://dashboard.uptimerobot.com/integrations) → Read-only API key.

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FJubstaaa%2Fupbeat&env=UPTIMEROBOT_API_KEY&envDescription=Read-only%20API%20key%20from%20UptimeRobot%20%E2%86%92%20Integrations%20%26%20API&envLink=https%3A%2F%2Fdashboard.uptimerobot.com%2Fintegrations&project-name=upbeat&repository-name=upbeat)

The page is served as static files and the API runs as one Node.js function.

### Cloudflare Workers

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Jubstaaa/upbeat)

Paste the key when asked for `UPTIMEROBOT_API_KEY`. To deploy from a clone instead:

```sh
bun install
bunx wrangler secret put UPTIMEROBOT_API_KEY
bun run deploy
```

Serving it from your own domain? Deploy with `CLOUDFLARE_ENV=production bun run deploy` to turn off the `workers.dev` and preview URLs (the `production` environment in `wrangler.jsonc` deploys the same `upbeat` Worker).

### Docker

```sh
docker run -d -p 3000:3000 -e UPTIMEROBOT_API_KEY=ur123456-abcdef ghcr.io/jubstaaa/upbeat:1
```

Images are published for `linux/amd64` and `linux/arm64`. Tags follow the release version (`1`, `1.0`, `1.0.4`, …) plus `latest`.

### This repository's own releases

Every push to `main` runs `ci.yml`; once its `check` passed, the `release` job runs release-please, which opens the release pull request, and, when the push changed the app, the `deploy` job runs the `cloudflare-deploy` workflow of [deploy-actions](https://github.com/Jubstaaa/deploy-actions), which builds the live demo, uploading its source maps to Sentry with the `SENTRY_AUTH_TOKEN` secret, and deploys it in the `Production` environment. The tag of a merged release pull request runs `release.yml`, which builds, scans, attests and pushes the multi-arch Docker image with the `image` workflow of deploy-actions and publishes the GitHub release. After a deploy, the shared Playwright smoke test checks the live demo in Desktop Chrome and on an iPhone 15, and fails when `/api/status` does not answer 200. `rollback.yml` serves a previous Worker version on demand.

## License

[MIT](LICENSE)
