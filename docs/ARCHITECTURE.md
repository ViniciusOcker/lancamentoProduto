# Architecture

## Overview

`lancamento-produto` is a small **client-side-only** Single Page Application built with
**Vite 8** and **React 19** (class components, no router,
no state library). Migrated off Create React App in December 2026 — see `DEPENDENCIES.md`. It displays a smooth **Roboto countdown timer** to a product launch
date, with a background image that fades in as the launch approaches. An "Em breve"
(*coming soon*) mode shows an animated placeholder instead of the timer.

There is **no backend in this repository** — the app expects two static JSON files to be
served from the web root at runtime (see *External Integrations*).

## Directory Layout

```
.
├── index.html            # Vite entry HTML shell (title: "Lançamento do produto") + Google Fonts Roboto link
├── vite.config.js        # Vite + Vitest configuration (jsdom, port 3000)
├── public/               # Static assets served as-is at the site root
│   ├── manifest.json     # PWA manifest (default sample values)
│   ├── page.jpg          # Background image used by ImagemFundo
│   ├── status.json       # Runtime flag: { "ok": false } — triggers page reload when true
│   └── (conf.json)       # NOT committed — gitignored; must exist at runtime, see SETUP_AND_RUN.md
├── src/
│   ├── index.jsx         # Entry point: ReactDOM.createRoot + <React.StrictMode><App/></React.StrictMode>
│   ├── App.jsx           # Root component: fetches config, runs the 1s countdown interval
│   ├── Crono.jsx         # Countdown container: shows "Aguarde..." or Dia + Time
│   ├── Dia.jsx           # Day counter (3 digit slots, leading zeros hidden, rendered when dia > 0)
│   ├── Time.jsx          # HH:MM:SS row composed of digit slots and colon separators
│   ├── Digito.jsx        # Single Roboto digit slot with overlapping crossfade on change
│   ├── DoisPontos.jsx    # Typographic two-dot colon separator
│   ├── ImagemFundo.jsx   # Full-screen background image; opacity = porcetagem/100, 3s transition
│   ├── App.css, Crono.css, Digito.css, doispontos.css, index.css  # Styling (plain CSS)
│   ├── App.test.jsx, Digito.test.jsx, Dia.test.jsx, Time.test.jsx # Vitest suite (18 tests, all passing)
│   ├── setupTests.js     # Imports @testing-library/jest-dom/vitest matchers
│   └── reportWebVitals.js# Web Vitals reporter (web-vitals v6 on* API)
├── package.json          # Dependencies + Vite/Vitest scripts
├── package-lock.json     # lockfileVersion 3 (npm v7+ format)
└── README.md             # Project README (overview, setup, commands, docs links)
```

## Main Modules / Entrypoints

- **`src/index.jsx`** — application entry. Mounts `App` into `#root` using the React 19
  concurrent root API (`react-dom/client`), wrapped in `React.StrictMode`, then calls
  `reportWebVitals()`.
- **`src/App.jsx`** — the only stateful component. It:
  1. On mount, `fetch`es `/conf.json` and stores `lancamento` (launch date), `porcetagem`
     (0–100 background opacity), and `emBreve` (coming-soon flag) in state. Fetch failures,
     non-OK HTTP responses, malformed JSON, and missing/invalid launch dates are handled
     defensively and render a centered fallback message (`role="alert"`) instead of throwing;
     `porcetagem` defaults to `0` and is clamped to `0–100`, and `emBreve` defaults to `false`.
  2. Starts a `setInterval` (1000 ms) that recomputes days/hours/minutes/seconds until the
     launch date and clears it in `componentWillUnmount`. When the date passes and
     `emBreve === false`, it polls `/status.json`; if `{ "ok": true }` it does a full
     `window.location.reload()` (used to flip the page from "countdown" to whatever the
     server-side status signals — e.g. the product being live).
  3. Renders either the fallback error message (invalid/missing config), the "Em breve..."
     heading (when `emBreve`), or `ImagemFundo` + `Crono`.
- **Presentation components** (`Crono`, `Dia`, `Time`, `Digito`, `DoisPontos`) are pure
  class components driven entirely by props. Typography uses **Roboto** (loaded from Google
  Fonts in `index.html`) with the fallback stack
  `'Roboto', -apple-system, BlinkMacSystemFont, sans-serif`, so the timer still renders if
  the webfont request fails. Digits use `font-variant-numeric: tabular-nums` with fixed `1ch`
  slots so widths never jitter.
- **`Digito`** — one digit slot. When `number` changes, `getDerivedStateFromProps` keeps the
  outgoing digit as `.digito-saida` underneath the incoming `.digito-entrada` in the exact
  same absolute layer; CSS keyframes crossfade opacity (`1 → 0` and `0 → 1`) over 320 ms
  (GPU-friendly, reduced-motion aware) and the outgoing layer is removed on `animationend`.
  An `oculto` prop applies `visibility: hidden` to omit leading zeros while preserving the
  slot width and layout alignment. `Dia` hides leading zeros in its three slots; `Time`
  hides the leading zero of the first visible time group (seconds when only seconds remain,
  minutes when hours are absent, hours otherwise) and keeps lower groups zero-padded.
- **`ImagemFundo`** — renders `/page.jpg` full-viewport (cover/center) with `opacity`
  proportional to `porcetagem`, transitioning over 3 s.

## Data Flow

```
/conf.json (static, deployment-time)
        │  fetch on mount
        ▼
   App state { lancamento, emBreve, porcetagem }
        │
        ├── setInterval 1s ──► time { dia, hora, minuto, segundo } ──► Crono ──► Dia / Time ──► Digito / DoisPontos
        │
        ├── emBreve ──► "Em breve..." heading  OR  ImagemFundo(opacity=porcetagem/100) + Crono
└── fetch/validation error ──► fallback UI ("Não foi possível carregar as configurações.")

After launch date passes (and emBreve === false):
   /status.json polled every second ──► { ok: true } ──► window.location.reload()
```

All data flow is one-way (props down); the only mutable state lives in `App`.

## External Integrations

| Integration | Direction | Purpose |
|---|---|---|
| `/conf.json` (static file at web root) | in (fetch, once on mount) | Provides launch date (`lancamento`), fade percentage (`porcetagem`), and `emBreve` flag. **Gitignored** — supplied per deployment. |
| `/status.json` (static file at web root) | in (fetch, polled after launch date) | Server-side status flag; `ok: true` forces a page reload. |
| Web Vitals (`web-vitals` package) | out (performance metrics) | `reportWebVitals()` reports CLS/FID/FCP/LCP/TTFB to whatever callback is passed (currently none by default). |
| Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) | in (stylesheet + webfont) | Loads the Roboto font referenced in `index.html`; browser falls back to `-apple-system` / `BlinkMacSystemFont` / `sans-serif` if unavailable. |
| `/page.jpg`, favicon, logos | in (browser asset loads) | Visual assets from `public/`. |

No API servers, databases, auth, or third-party scripts are referenced by the source code.

## Build & Tooling Notes

- Toolchain: **Vite 8** (`vite.config.js`) with `@vitejs/plugin-react`; tests run on
  **Vitest 5** + jsdom. The project was migrated off Create React App (deprecated/EOL) —
  see `DEPENDENCIES.md` for the full history.
- `index.html` lives at the **project root** (Vite convention) and loads `/src/index.jsx`
  as a module; `public/` is served as static assets at the site root.
- JSX-containing source files use the `.jsx` extension (Vite 8/oxc does not parse JSX in
  `.js`); `reportWebVitals.js` and `setupTests.js` stay `.js` (no JSX).
- No TypeScript; plain JavaScript with class components (React 19.3).
- Production build outputs to `dist/` (gitignored).
- No deployment/CI configuration present in the repository (no GitHub Actions, Dockerfile, etc.).
