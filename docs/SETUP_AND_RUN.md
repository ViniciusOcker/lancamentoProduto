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
- The timer typography loads **Roboto** from Google Fonts via `index.html`. Without network
  access the browser falls back to the system sans-serif stack
  (`'Roboto', -apple-system, BlinkMacSystemFont, sans-serif`) with no functional impact.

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
- Suite (**18 tests** across 4 files):
  - `src/App.test.jsx` (9 tests): waiting state; "Em breve" mode; countdown rendering;
    fallback UI for 404/non-OK, network failure, malformed JSON, incomplete config or
    invalid date; safe numeric defaults; interval cleanup on unmount.
  - `src/Digito.test.jsx` (3 tests): overlapping outgoing/incoming crossfade layers,
    hidden digit slot keeps its layout space, normal visible slot.
  - `src/Dia.test.jsx` (3 tests): leading zeros hidden while keeping three slots for
    1-digit, 2-digit, and 3-digit day counts.
  - `src/Time.test.jsx` (3 tests): leading zero hidden for seconds-only and leading time
    group, padded groups when days are present.
  All App tests mock `fetch` and clean up the 1s `setInterval` between tests.
- Status: **18/18 passing** (the stale CRA-template "learn react" test was rewritten
  during the dependency migration — see `DEPENDENCIES.md`).

## Quick Checklist (fresh clone)

1. `npm ci`
2. Create `public/conf.json` (see §2)
3. `npm run dev` → verify the countdown renders at http://localhost:3000
4. `npm test` → expect 18/18 passing
5. `npm run build && npm run preview` → verify `dist/` output
