# lancamento-produto

A small client-side-only Single Page Application that displays a smooth Roboto
**countdown timer** to a product launch date, with an optional background image and
configurable transparency modes, plus an "Em breve" (coming soon) mode. Built with
**React 19**, **Vite 8**, and **Vitest 5** — no backend required.

## Prerequisites

- **Node.js 26 LTS** (`>=26.0.0`; pinned in `.nvmrc` — `nvm use` selects it automatically)
- **npm** ≥ 7

## Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create the runtime config file `public/conf.json` (gitignored — not committed):

   ```json
   {
     "lancamento": "2026-12-31T18:00:00",
     "emBreve": false,
     "imagem": "/minha-imagem.jpg",
     "transparencia": {
       "modo": "timed",
       "inicio": "2026-12-01T00:00:00",
       "porcentagemInicio": 100,
       "porcentagemFim": 0
     }
   }
   ```

   - `lancamento` — required ISO date of the product launch
   - `emBreve` — `true` shows "Em breve..." instead of the timer
   - `imagem` — optional background image URL/path; omitted/failed image uses solid dark
   - `transparencia.modo` — `default` (legacy `porcetagem` opacity), `fixed` (`valor`),
     or `timed` (`inicio`, `porcentagemInicio`, `porcentagemFim`); transparency percentages
     use `0` = opaque, `100` = transparent
   - Legacy `porcetagem` (0–100 opacity, default 0) is still supported for `default` mode

   `public/status.json` **is** committed (`{ "ok": false }`); it is polled after the launch
   date has passed and setting `"ok": true` makes the app reload the page. In production,
   both files are served from the site root.

## Commands

| Task | Command |
|---|---|
| Development server (http://localhost:3000) | `npm run dev` (or `npm start`) |
| Run tests once | `npm test` |
| Tests in watch mode | `npm run test:watch` |
| Production build (`dist/`) | `npm run build` |
| Serve the production build locally | `npm run preview` |
| Security check (expect 0 vulnerabilities) | `npm audit` |

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — full architecture, directory layout, and data flow
- [docs/SETUP_AND_RUN.md](docs/SETUP_AND_RUN.md) — setup, run, test, and deployment details
- [docs/DEPENDENCIES.md](docs/DEPENDENCIES.md) — dependency versions, update policy, and migration history
- [AGENTS.md](AGENTS.md) — instructions for AI coding agents and contributors