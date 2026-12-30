# lancamento-produto

A small client-side-only Single Page Application that displays a retro seven-segment
**countdown timer** to a product launch date, with a background image that fades in as the
launch approaches, plus an "Em breve" (coming soon) mode. Built with **React 19**,
**Vite 8**, and **Vitest 5** — no backend required.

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
     "porcetagem": 0,
     "emBreve": false
   }
   ```

   - `lancamento` — ISO date of the product launch
   - `porcetagem` — 0–100: background image opacity at page load
   - `emBreve` — `true` shows "Em breve..." instead of the timer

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