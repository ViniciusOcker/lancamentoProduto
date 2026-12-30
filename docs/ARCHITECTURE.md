# Architecture

## Overview

`lancamento-produto` is a small **client-side-only** Single Page Application built with
**Vite 8** and **React 19** (class components, no router,
no state library). Migrated off Create React App in December 2026 — see `DEPENDENCIES.md`. It displays a smooth **Roboto countdown timer** to a product launch
date, with an optional background image and configurable default/fixed/time-ramped
transparency. An "Em breve" (*coming soon*) mode shows an animated placeholder instead of
the timer. The app falls back to a solid dark background when no image is configured or
when loading it fails.

There is **no backend in this repository** — the app expects two static JSON files to be
served from the web root at runtime (see *External Integrations*).

## Directory Layout

```
.
├── index.html            # Vite entry HTML shell (title: "Lançamento do produto") + Google Fonts Roboto link
├── vite.config.js        # Vite + Vitest configuration (jsdom, port 3000)
├── public/               # Static assets served as-is at the site root
│   ├── manifest.json     # PWA manifest (default sample values)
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
│   ├── transparencia.js  # Config normalization + opacity math for default/fixed/timed modes
│   ├── ImagemFundo.jsx   # Optional full-screen <img> layer (cover/center), 3s opacity transition
│   ├── App.css, Crono.css, Digito.css, doispontos.css, index.css  # Styling (plain CSS)
│   ├── App.test.jsx, Digito.test.jsx, Dia.test.jsx, Time.test.jsx,
│   │   ImagemFundo.test.jsx, transparencia.test.js     # Vitest suite (35 tests, all passing)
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
  1. On mount, `fetch`es `/conf.json` and stores `lancamento` (launch date), `emBreve`
     (coming-soon flag), normalized `transparencia`, optional `imagem`, and the current
     timestamp (`now`) in state. Fetch failures, non-OK HTTP responses, malformed JSON, and
     missing/invalid launch dates render a centered fallback message (`role="alert"`).
     Invalid/incomplete transparency configs never throw: they fall back to `default` mode.
  2. Starts a `setInterval` (1000 ms) that recomputes days/hours/minutes/seconds and `now`
     (used to ramp timed background opacity) until the launch date and clears it in
     `componentWillUnmount`. When the date passes and `emBreve === false`, it polls
     `/status.json`; if `{ "ok": true }` it does a full `window.location.reload()` (used to
     flip the page from "countdown" to whatever the server-side status signals — e.g. the
     product being live).
  3. Renders either the fallback error message (invalid/missing config), the "Em breve..."
     heading (when `emBreve`), or `ImagemFundo` + `Crono`.
- **`src/transparencia.js`** — pure helpers that normalize the optional `transparencia`
  config block and compute CSS opacity for the current time:
  - `default`: legacy top-level `porcetagem` (opacity percent, `0–100`, default `0`).
  - `fixed`: constant transparency `valor` (clamped `0–100`); opacity = `(100 - valor) / 100`.
  - `timed`: requires `inicio` (`ISO date < lancamento`), `porcentagemInicio`, and
    `porcentagemFim`; holds start before `inicio`, interpolates linearly until `lancamento`,
    and holds end at/after launch. Missing/invalid fields fall back to `default`.
  - **Percent convention:** all percentages inside `transparencia` are *transparency*
    percentages (`0` = fully opaque, `100` = fully transparent); CSS opacity is
    `(100 - transparency) / 100`. Legacy `porcetagem` remains an *opacity* percentage
    (`0` = invisible, `100` = fully opaque) for backward compatibility.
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
- **`ImagemFundo`** — optionally renders the configured `imagem` URL/path as a full-viewport
  `<img>` (cover/center) with the computed clamped opacity and a 3 s opacity transition.
  With no `imagem` (or after an image load error) it renders nothing, leaving the solid dark
  body background cleanly visible with no broken image icon or runtime error.

## Configuration Schema (`public/conf.json`)

```json
{
  "lancamento": "2030-01-01T00:00:00",
  "emBreve": false,
  "imagem": "/minha-imagem.jpg",
  "transparencia": {
    "modo": "timed",
    "inicio": "2029-12-01T00:00:00",
    "porcentagemInicio": 100,
    "porcentagemFim": 0
  }
}
```

- `lancamento` (**required**): ISO launch date; invalid/missing => fallback error UI.
- `emBreve` (optional, default `false`): shows "Em breve..." instead of the timer.
- `imagem` (optional): background image URL/path; absent/empty or load failure => solid dark
  background. No bundled image is shipped in `public/`.
- `transparencia` (optional, defaults to `modo: "default"`):
  - `modo: "default"` — uses legacy top-level `porcetagem` opacity percent (`0–100`,
    default `0`).
  - `modo: "fixed"` — `valor` is a transparency percent (`0–100`, clamped); opacity is
    constant `(100 - valor) / 100`. Invalid/missing `valor` falls back to `default`.
  - `modo: "timed"` — `inicio` ISO date before `lancamento`, `porcentagemInicio` and
    `porcentagemFim` transparency percents (`0–100`, clamped). Missing/invalid required
    fields or `inicio >= lancamento` fall back to `default`.

## Data Flow

```
/conf.json (static, deployment-time)
        │  fetch on mount
        ▼
   App state { lancamento, emBreve, transparencia, imagem, now }
        │
        ├── setInterval 1s ──► time { dia, hora, minuto, segundo } + now ──► Crono ──► Dia / Time ──► Digito / DoisPontos
        │                  └──► calcularOpacidade(transparencia, lancamento, now)
        │
        ├── emBreve ──► "Em breve..." heading  OR  ImagemFundo(opacity, optional imagem) + Crono
└── fetch/validation error ──► fallback UI ("Não foi possível carregar as configurações.")

After launch date passes (and emBreve === false):
   /status.json polled every second ──► { ok: true } ──► window.location.reload()
```

All data flow is one-way (props down); the only mutable state lives in `App`.

## External Integrations

| Integration | Direction | Purpose |
|---|---|---|
| `/conf.json` (static file at web root) | in (fetch, once on mount) | Provides launch date (`lancamento`), `emBreve` flag, optional `imagem`, optional `transparencia` modes, and legacy `porcetagem`. **Gitignored** — supplied per deployment. |
| `/status.json` (static file at web root) | in (fetch, polled after launch date) | Server-side status flag; `ok: true` forces a page reload. |
| Web Vitals (`web-vitals` package) | out (performance metrics) | `reportWebVitals()` reports CLS/FID/FCP/LCP/TTFB to whatever callback is passed (currently none by default). |
| Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) | in (stylesheet + webfont) | Loads the Roboto font referenced in `index.html`; browser falls back to `-apple-system` / `BlinkMacSystemFont` / `sans-serif` if unavailable. |
| favicon, logos, optional configured `imagem` | in (browser asset loads) | Bundled visual assets from `public/`; background images are deployment-supplied via `conf.json` and hidden cleanly on load failure. No `page.jpg` is bundled. |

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
