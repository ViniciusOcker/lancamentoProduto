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

```jsonc
// public/conf.json
{
  "lancamento": "2026-12-31T18:00:00",   // required ISO launch date
  "emBreve": false,                       // true => show "Em breve..." instead of the timer
  "imagem": "/minha-imagem.jpg",          // optional background image URL/path; omit for solid dark
  "transparencia": {
    "modo": "timed",                      // "default" | "fixed" | "timed"
    "valor": 50,                          // fixed mode: transparency % (0–100)
    "inicio": "2026-12-01T00:00:00",      // timed mode: ISO date before lancamento
    "porcentagemInicio": 100,             // timed mode: transparency % (0–100) before inicio
    "porcentagemFim": 0                   // timed mode: transparency % (0–100) at/after launch
  }
}
```

**Transparency convention (`transparencia.*`)**: percentages are *transparency*
percentages — `0` = fully opaque (visible), `100` = fully transparent (invisible). CSS
opacity is `(100 - transparency) / 100`. The optional legacy top-level `porcetagem` is an
*opacity* percentage (`0` = invisible, `100` = fully opaque, default `0`) used by
`default` mode for backward compatibility.

- `transparencia.modo`: `"default"` (legacy `porcetagem` opacity), `"fixed"` (constant
  `valor`, clamped `0–100`), or `"timed"` (holds `porcentagemInicio` before `inicio`,
  interpolates linearly to `porcentagemFim` until `lancamento`, then holds the end value).
- Invalid/incomplete `transparencia` or `timed` configs (bad date, missing/non-numeric
  percentages, `inicio >= lancamento`) fail safely and fall back to `default` mode.
- `imagem` is optional: there is **no bundled `public/page.jpg`**. With no image, or if the
  configured image fails to load, the app shows the solid dark background cleanly (no
  broken image icon or runtime error).
- If `/conf.json` is missing, unreachable, malformed, or lacks a valid `lancamento` date,
  the app renders a centered fallback message instead of crashing. `emBreve` defaults to
  `false` when omitted/invalid.

`public/status.json` **is** committed (`{ "ok": false }`). It is polled once the launch
date has passed; setting `"ok": true` makes the app reload the page. In production these
files are typically generated/managed by the deployment. Vite serves `public/` at the site
root (same as CRA did), so `public/conf.json` is reachable as `/conf.json` in dev and in
the built output.

### Generate a local test environment (`setup-test.sh`)

For a ready-to-use local configuration and background image, run the helper script from
the repository root:

```bash
./setup-test.sh          # create or refresh config/image
./setup-test.sh --force  # overwrite an existing future conf.json
```

What it does:

- Generates `public/conf.json` with `lancamento` set to **10 days from today at 15:00
  local time**, `emBreve: false`, and an `imagem` pointing to `/test-background.jpg`.
- If `public/conf.json` already exists with a **future** `lancamento`, it keeps the file
  untouched unless `--force` is passed. Past/invalid/missing configs are regenerated.
- Randomly chooses `transparencia.modo`: 50% **fixed** (`valor` randomly `50`, `75`, or
  `100` transparency %) or 50% **timed** (`inicio` yesterday at 15:00 local time,
  `porcentagemInicio: 50`, `porcentagemFim: 0` = 100% opacity at launch).
- Downloads a free stock landscape image from Picsum Photos
  (`https://picsum.photos/1920/1080`) with `curl -fsSL` and saves it as
  `public/test-background.jpg`. If the download fails, it prints a warning and still
  leaves a valid `public/conf.json`; the app falls back cleanly to the solid dark
  background.
- Both `public/conf.json` and `public/test-background.jpg` are **gitignored** — never
  commit generated test assets.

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
- Suite (**35 tests** across 6 files):
  - `src/App.test.jsx` (13 tests): waiting state; "Em breve" mode; countdown rendering;
    fallback UI for 404/non-OK, network failure, malformed JSON, incomplete config or
    invalid date; missing-image solid dark fallback; default/fixed/timed opacity modes;
    invalid timed config fallback; interval cleanup on unmount.
  - `src/ImagemFundo.test.jsx` (3 tests): optional image with clamped opacity, no-image
    fallback, and clean fallback when the image fails to load.
  - `src/transparencia.test.js` (10 tests): default/legacy opacity, fixed clamping and
    fallback, timed before/midpoint/after interpolation, clamping, and five invalid timed
    config fallback cases.
  - `src/Digito.test.jsx` (3 tests): overlapping outgoing/incoming crossfade layers,
    hidden digit slot keeps its layout space, normal visible slot.
  - `src/Dia.test.jsx` (3 tests): leading zeros hidden while keeping three slots for
    1-digit, 2-digit, and 3-digit day counts.
  - `src/Time.test.jsx` (3 tests): leading zero hidden for seconds-only and leading time
    group, padded groups when days are present.
  All App tests mock `fetch` and clean up the 1s `setInterval` between tests.
- Status: **35/35 passing** (the stale CRA-template "learn react" test was rewritten
  during the dependency migration — see `DEPENDENCIES.md`).

## Quick Checklist (fresh clone)

1. `npm ci`
2. Create `public/conf.json` manually (see §2) or run `./setup-test.sh`
3. `npm run dev` → verify the countdown renders at http://localhost:3000
4. `npm test` → expect 35/35 passing
5. `npm run build && npm run preview` → verify `dist/` output
