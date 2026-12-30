# Setup & Run

## Prerequisites

- **Node.js 26 LTS** (`>=26.0.0`, declared in `package.json` `engines` and pinned in
  `.nvmrc`) and **npm** ≥ 7 — verified on Node v26.15.1 / npm 11.21.3.
  With nvm, run `nvm use` in the repo root to select the pinned version.
- No database, no backend services, no API keys.

## 1. Install Dependencies

```bash
npm ci           # reproducible install from package-lock.json
# or: npm install
```

## 2. Environment Variables

The application reads **no** environment variables — no `.env` file is required.
(Vite exposes env vars as `VITE_*` if that is ever needed; none are used today.)

The app **does require a runtime configuration file** that is *not* committed
(gitignored: `/public/conf.json`). Create it before running:

```bash
# public/conf.json
{
  "lancamento": "2026-12-31T18:00:00",   // ISO date of the product launch
  "porcetagem": 0,                        // 0–100: background image opacity at page load
  "emBreve": false                        // true => show "Em breve..." instead of the timer
}
```

If `/conf.json` is missing, unreachable, malformed, or lacks a valid `lancamento` date,
the app renders a centered fallback message instead of crashing. `porcetagem` defaults to
`0` (clamped to `0–100`) and `emBreve` defaults to `false` when omitted/invalid.

`public/status.json` **is** committed (`{ "ok": false }`). It is polled once the launch
date has passed; setting `"ok": true` makes the app reload the page. In production these
files are typically generated/managed by the deployment. Vite serves `public/` at the site
root (same as CRA did), so `public/conf.json` is reachable as `/conf.json` in dev and in
the built output.

## 3. Run Locally (Development)

```bash
npm run dev        # or: npm start  (alias kept for familiarity)
```

- Serves at [http://localhost:3000](http://localhost:3000) with hot module replacement.

## 4. Build for Production

```bash
npm run build      # outputs to dist/
npm run preview    # serves the production build locally to verify it
```

- `vite build` produces a minified, hashed bundle in `dist/` (build takes <1s).
- Serve `dist/` with any static host; place your production `conf.json` (and manage
  `status.json`) at the served root.

## 5. Run Tests

```bash
npm test           # vitest run — single pass, CI-friendly
npm run test:watch # watch mode
```

- Runner: **Vitest 5** with the jsdom environment (configured in `vite.config.js`);
  `src/setupTests.js` loads `@testing-library/jest-dom/vitest` matchers.
- Suite: `src/App.test.jsx` (9 tests):
  1. shows the "Aguarde" waiting state before `/conf.json` resolves,
  2. shows "Em breve" when the config sets `emBreve: true`,
  3. replaces the placeholder with the countdown once a future launch date is known,
  4. shows the fallback UI for a 404/non-OK `/conf.json`,
  5. shows the fallback UI when the fetch rejects,
  6. shows the fallback UI for malformed JSON,
  7. shows the fallback UI for incomplete config or invalid launch date,
  8. safely defaults invalid optional numeric values,
  9. clears the countdown interval on unmount.
  All tests mock `fetch` and clean up the App's 1s `setInterval` between tests.
- Status: **9/9 passing** (the stale CRA-template "learn react" test was rewritten
  during the dependency migration — see `DEPENDENCIES.md`).

## Quick Checklist (fresh clone)

1. `npm ci`
2. Create `public/conf.json` (see §2)
3. `npm run dev` → verify the countdown renders at http://localhost:3000
4. `npm test` → expect 9/9 passing
5. `npm run build && npm run preview` → verify `dist/` output
