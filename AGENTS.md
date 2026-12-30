# AGENTS.md

Instructions for AI coding agents (and humans) working in this repository.

## Project Overview

`lancamento-produto` is a small **client-side-only** Single Page Application that displays a
smooth Roboto **countdown timer** to a product launch date, with an optional background image
and configurable default/fixed/time-ramped transparency (solid dark fallback when no image is
configured), plus an "Em breve" (coming soon) mode.

Full architecture, directory layout, data flow, and external integrations:
**see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)**.

## Tech Stack

- **React 19.3** (class components, no router, no state library, no TypeScript)
- **Vite 8** (`@vitejs/plugin-react`) — build tool and dev server (migrated off Create React App, which is deprecated/EOL)
- **Vitest 5** + jsdom + Testing Library — test runner
- **npm** (lockfile v3) — **Node.js 26 LTS** required (`engines.node >=26.0.0`, pinned in `.nvmrc`; verified on Node 26.15.1)
- Runtime config: `public/conf.json` (**gitignored, required at runtime**) and
  `public/status.json` (committed) — both fetched by the app at the site root.

## Key Directories

| Path | Purpose |
|---|---|
| `src/` | All application code. JSX-containing files use the `.jsx` extension (Vite 8/oxc does not parse JSX in `.js`) |
| `public/` | Static assets served at the site root (`status.json`, `conf.json` at runtime; no bundled background image). Generated `public/conf.json` and `public/test-background.jpg` are gitignored |
| `index.html` | Vite entry HTML (project root, not `public/`) |
| `vite.config.js` | Vite + Vitest config (jsdom env, port 3000) |
| `docs/` | `ARCHITECTURE.md`, `DEPENDENCIES.md`, `SETUP_AND_RUN.md` — keep in sync with changes |
| `.opencode/skills/` | Agent skills (see below) |

## Commands

Details and troubleshooting: **see [`docs/SETUP_AND_RUN.md`](docs/SETUP_AND_RUN.md)**.

```bash
npm ci               # install dependencies (reproducible, from package-lock.json)

npm run dev          # dev server with HMR at http://localhost:3000  (npm start is an alias)
npm run build        # production build -> dist/
npm run preview      # serve the production build locally

npm test             # run tests once (vitest run) — CI-friendly
npm run test:watch   # tests in watch mode
npm test -- src/App.test.jsx        # run a single test file
npm test -- -t "Em breve"           # run tests matching a name

npm audit            # security check (must stay at 0 vulnerabilities)

./setup-test.sh          # generate gitignored public/conf.json + test-background.jpg
./setup-test.sh --force  # regenerate conf.json even if its launch date is still future

```

**Lint**: no linter is currently configured (the CRA `eslintConfig` was removed during the
Vite migration; `npm run lint` does not exist). Do not invent lint commands; if linting is
needed, propose adding ESLint first and get user approval.

**Before considering any task done**: `npm run build` must succeed and `npm test` must pass
with 0 failures and 0 skipped tests.

**Runtime prerequisite**: `public/conf.json` must exist for the app to function
(shape documented in `docs/SETUP_AND_RUN.md` §2). It is gitignored — never commit it.

## Code Style & Conventions

* **Plain JavaScript, class components** — the existing codebase uses React class components
(`React.Component`, `this.state`). Match the surrounding style; do not introduce hooks,
TypeScript, or a state library unless explicitly asked.
* **JSX files must use the `.jsx` extension.** Non-JSX modules (`reportWebVitals.js`,
`setupTests.js`) stay `.js`.
* Imports are **extension-less** (`import App from './App'`) — keep it that way; renaming a
file then requires no import changes.
* Styling is plain CSS files imported per component (`App.css`, `Crono.css`, …) plus inline
styles for computed geometry. Follow the existing pattern.
* Comments/UI text in this project mix Portuguese and English; match the file you are editing.
* **Keep changes minimal and atomic.** Do not refactor unrelated code, do not upgrade or add
dependencies without explicit approval (see `docs/DEPENDENCIES.md` for the update policy
and history), and do not reformat files wholesale.

## Rules

1. **Never commit secrets or environment-specific config.** `public/conf.json`, `.env*`
files, and credentials are gitignored for a reason — keep it that way.
2. **Never commit `dist/`, `node_modules/`, or build artifacts** (already gitignored).
3. **Update `docs/` when architecture or dependencies change**:
* structural/code-flow changes → `docs/ARCHITECTURE.md`
* any dependency add/remove/upgrade or tooling change → `docs/DEPENDENCIES.md`
* changed commands, env/config requirements → `docs/SETUP_AND_RUN.md`


4. **Run the full verification loop after every change**: `npm run build && npm test`.
After dependency changes, also run `npm audit` and expect 0 vulnerabilities.
5. **Tests**: every bug fix must come with a regression test (`src/App.test.jsx` or a new
`*.test.jsx` file). Do not delete, skip (`test.skip`), or weaken tests to make a suite
pass. Note: `App` starts a 1s `setInterval` that is never cleared — the existing test
file shows the established pattern for capturing/cleaning it up; reuse it.
6. **Git workflow (strict `develop`-only model for agents)**:
* Follow the `git-workflow` skill.
* For **every** change, create a dedicated short-lived branch (`feat/*`, `fix/*`,
`chore/*`, `docs/*`, `test/*`, `refactor/*`) from `develop`.
* After passing validation (`npm run build && npm test`, plus `npm audit` if deps
changed), merge the short-lived branch into `develop` with `--no-ff` and delete
the branch.
* **`main` is strictly off-limits for agents.** Never commit, merge, rebase, tag,
or push to `main`. Only the human user rebases `main` onto `develop`.


7. When in doubt about scope or destructive operations, **ask the user first**.

## Available Skills

Agent skills live under [`.opencode/skills/`](https://www.google.com/search?q=.opencode/skills/):

| Skill | Use when |
| --- | --- |
| [`git-workflow`](https://www.google.com/search?q=.opencode/skills/git-workflow/SKILL.md) | Creating branches from `develop`, committing, validating, and merging into `develop` — branch strategy, Conventional Commits, and strict `main` protection |
| [`test-workflow`](https://www.google.com/search?q=.opencode/skills/test-workflow/SKILL.md) | Running tests, checking coverage, writing regression tests, and verifying suite health before merging into `develop` |

Load the relevant skill before performing git or test operations in this repository.