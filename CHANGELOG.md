# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.4.0](https://github.com/Jubstaaa/upbeat/compare/v1.3.0...v1.4.0) (2026-12-29)


### Features

* sample server traces in Sentry ([#168](https://github.com/Jubstaaa/upbeat/issues/168)) ([2c898e7](https://github.com/Jubstaaa/upbeat/commit/2c898e747a895ee5b3a456c48a92a2a4351e2a80))


### Bug Fixes

* **deps:** update dependency motion to v15 ([#150](https://github.com/Jubstaaa/upbeat/issues/150)) ([110a6bb](https://github.com/Jubstaaa/upbeat/commit/110a6bb527cb81acc2feb140acdf23cfa2430e70))

## [1.3.0](https://github.com/Jubstaaa/upbeat/compare/v1.2.4...v1.3.0) (2026-12-14)


### Features

* read the Sentry DSN from SENTRY_DSN and VITE_SENTRY_DSN ([#155](https://github.com/Jubstaaa/upbeat/issues/155)) ([45488f6](https://github.com/Jubstaaa/upbeat/commit/45488f621993e25ee67c304de7b40b84bba82cd9))


### Bug Fixes

* upload source maps to Sentry instead of publishing them ([#151](https://github.com/Jubstaaa/upbeat/issues/151)) ([0496047](https://github.com/Jubstaaa/upbeat/commit/0496047068ea5858dfa759af316e6947bcb2ca05))

## [1.2.4](https://github.com/Jubstaaa/upbeat/compare/v1.2.3...v1.2.4) (2026-12-13)


### Bug Fixes

* answer unknown paths with 404 instead of the status page ([#143](https://github.com/Jubstaaa/upbeat/issues/143)) ([15a4294](https://github.com/Jubstaaa/upbeat/commit/15a42948cf4d3fae9edfd3a3313e1190bab9b24d))

## [1.2.3](https://github.com/Jubstaaa/upbeat/compare/v1.2.2...v1.2.3) (2026-12-13)


### Bug Fixes

* publish browser source maps and tag Worker errors with the deployed version ([#137](https://github.com/Jubstaaa/upbeat/issues/137)) ([3cd9bcd](https://github.com/Jubstaaa/upbeat/commit/3cd9bcdd3fda5e4460ecb5c2035ea77c84a57e1e))
* tag browser errors with the same release as the Worker ([#139](https://github.com/Jubstaaa/upbeat/issues/139)) ([f60d756](https://github.com/Jubstaaa/upbeat/commit/f60d75624c84a90c0d688b7d5dbe97e85fcf8e86))

## [1.2.2](https://github.com/Jubstaaa/upbeat/compare/v1.2.1...v1.2.2) (2026-12-13)


### Bug Fixes

* back off when UptimeRobot rate-limits the status refresh ([#123](https://github.com/Jubstaaa/upbeat/issues/123)) ([e660ce0](https://github.com/Jubstaaa/upbeat/commit/e660ce00ac7a98087f120090a63904e4f7d7b016))
* **deps:** update dependency @jubstaa/glitchtip to ^1.1.0 ([#120](https://github.com/Jubstaaa/upbeat/issues/120)) ([3c8c9f2](https://github.com/Jubstaaa/upbeat/commit/3c8c9f263256948da6a7c915cb42fbaaa25c3911))
* **deps:** update dependency @jubstaa/glitchtip to ^1.1.2 ([#129](https://github.com/Jubstaaa/upbeat/issues/129)) ([8693b17](https://github.com/Jubstaaa/upbeat/commit/8693b17b45cd6131a64f1f4992de4fa3ae6a5c0d))
* inline the Sentry privacy options and drop @jubstaa/glitchtip ([#134](https://github.com/Jubstaaa/upbeat/issues/134)) ([1c1437b](https://github.com/Jubstaaa/upbeat/commit/1c1437b613e334fca5bc799a1f4e004d39a806e2))
* keep random query strings from bypassing the edge cache ([#124](https://github.com/Jubstaaa/upbeat/issues/124)) ([6e22385](https://github.com/Jubstaaa/upbeat/commit/6e22385a49414c31d1d8004c7aa90c1a8b901bbc))
* serve /up from the server on Cloudflare and Vercel ([#125](https://github.com/Jubstaaa/upbeat/issues/125)) ([347be5f](https://github.com/Jubstaaa/upbeat/commit/347be5fff0c0a7da04f3517514391fd00e23713a))

## [1.2.1](https://github.com/Jubstaaa/upbeat/compare/v1.2.0...v1.2.1) (2026-12-11)


### Bug Fixes

* pin the image base and health-check the server ([#115](https://github.com/Jubstaaa/upbeat/issues/115)) ([4c43846](https://github.com/Jubstaaa/upbeat/commit/4c43846c8ef13f8aa5439540d190e06823422d46))

## [1.2.0](https://github.com/Jubstaaa/upbeat/compare/v1.1.0...v1.2.0) (2026-12-08)


### Features

* fix the sample data time with DEMO_TIME for repeatable screenshots ([#97](https://github.com/Jubstaaa/upbeat/issues/97)) ([7af3fce](https://github.com/Jubstaaa/upbeat/commit/7af3fcea0dea24715f6411921c0e7eb1bc322233))
* run local development in Docker ([#107](https://github.com/Jubstaaa/upbeat/issues/107)) ([608c14b](https://github.com/Jubstaaa/upbeat/commit/608c14b2784fc97973f37e250872aadd63141b2f))

## [1.1.0](https://github.com/Jubstaaa/upbeat/compare/v1.0.7...v1.1.0) (2026-12-06)


### Features

* optional error reports for the Worker and the browser ([#89](https://github.com/Jubstaaa/upbeat/issues/89)) ([b8cb646](https://github.com/Jubstaaa/upbeat/commit/b8cb64623ab8850e7e071a64c154d35c11fe3c9a))
* report server errors on the Bun and Vercel targets ([#91](https://github.com/Jubstaaa/upbeat/issues/91)) ([131526a](https://github.com/Jubstaaa/upbeat/commit/131526a5c7d12d2402dead43ecb111eff2b26d7f))

## [1.0.7](https://github.com/Jubstaaa/upbeat/compare/v1.0.6...v1.0.7) (2026-12-04)


### Bug Fixes

* **deps:** update cross-spawn to 7.1 for GHSA-ghv9-86vm-4v8m ([#76](https://github.com/Jubstaaa/upbeat/issues/76)) ([d8eb99a](https://github.com/Jubstaaa/upbeat/commit/d8eb99aa20d965d363f2c7da375d8cee66977c35))
* **docker:** upgrade every alpine package in the runtime image ([#79](https://github.com/Jubstaaa/upbeat/issues/79)) ([1b5f6d2](https://github.com/Jubstaaa/upbeat/commit/1b5f6d242a1bbaec7ce43330413836539e461a02))

## [1.0.6](https://github.com/Jubstaaa/upbeat/compare/v1.0.5...v1.0.6) (2026-11-29)


### Bug Fixes

* **status:** abort upstream fetches at the deadline and bound stale fallback ([#70](https://github.com/Jubstaaa/upbeat/issues/70)) ([713b45a](https://github.com/Jubstaaa/upbeat/commit/713b45abd99dbda4b9bc2366dff0158522d4af33))

## [1.0.5](https://github.com/Jubstaaa/upbeat/compare/v1.0.4...v1.0.5) (2026-11-28)


### Bug Fixes

* **ci:** drop the comments from the workflows ([#50](https://github.com/Jubstaaa/upbeat/issues/50)) ([ca5712c](https://github.com/Jubstaaa/upbeat/commit/ca5712cff5b170cf59eeacc81de438f24dcefde3))

## [1.0.4] - 2026-11-20

### Security

- Pages and API responses carry a Content Security Policy and hardening headers; badges stay embeddable.
- The UptimeRobot response is validated before use, and a malformed `?monitor=` on `/badge.svg` gets a 400.
- The Cloudflare Web Analytics beacon is allowed by the CSP, so it no longer logs a console error.

### Fixed

- Secondary text meets WCAG AA contrast in light and dark mode, and footer links are underlined.
- Monitor groups no longer shift down once their rows render.
- Unexpected status failures are logged instead of swallowed.

### Changed

- The status request starts alongside the script bundle instead of after it, and hashed assets are cached as immutable.

## [1.0.3] - 2026-10-17

### Fixed

- On phones, tapping a day in the uptime bars shows its date and uptime; tapping elsewhere closes it.

### Changed

- Faster first load: Motion's animation code loads in its own chunk, so the main script is about 70 kB smaller.
- CI and release workflows use the Node 24 versions of their actions.

## [1.0.2] - 2026-10-17

### Added

- Deploy to Vercel: the page is served as static files and the API runs as one Node.js function built with the Build Output API.

### Fixed

- Monitor ids no longer change when a monitor with the same name is added; the oldest keeps the plain id and newer ones get their UptimeRobot id as a suffix.
- Monitors that have not been checked yet are no longer counted as up.
- "Updated" in the header starts from the real time, so old data never reads "just now".
- "Try again" shows that it is retrying, and errors are retried after 5 seconds instead of 10.
- Prerelease tags no longer move the `latest` Docker image or GitHub release.

## [1.0.1] - 2026-10-17

### Fixed

- Faster first load with many monitors: the uptime bars reveal with one animation per row instead of one per day, the day tooltip is created only while hovering, and rows below the fold are not drawn until they scroll into view.

## [1.0.0] - 2026-10-17

### Added

- Status page for UptimeRobot with an animated heartbeat, 90-day uptime bars, response-time sparklines and expandable rows.
- Groups from monitor names, recent incidents with simultaneous outages merged, and a scheduled maintenance banner.
- `/badge.svg` for the page or one monitor, and an Atom feed at `/feed.xml`.
- Configuration through environment variables, a demo mode, light and dark themes and reduced-motion support.
- Runs on Cloudflare Workers' free plan: the page is static, and the Hono API answers `/api/status`, the badge and the feed from a one-minute edge cache.
- One-click Deploy to Cloudflare button, and a multi-arch Docker image on ghcr.io that runs on Bun.

[1.0.3]: https://github.com/Jubstaaa/upbeat/releases/tag/v1.0.3
[1.0.2]: https://github.com/Jubstaaa/upbeat/releases/tag/v1.0.2
[1.0.1]: https://github.com/Jubstaaa/upbeat/releases/tag/v1.0.1
[1.0.0]: https://github.com/Jubstaaa/upbeat/releases/tag/v1.0.0
