# Dependencies

Last updated: 2026-12-30 (Node 26 LTS alignment + latest-stable re-verification).
Audit performed with `npm outdated`, `npm view`, `npm audit`, and `npm ci` against the
committed `package-lock.json`.

## Runtime / Tooling Versions

| Tool | Version | Notes |
|---|---|---|
| Node.js | v26.15.1 | **Node 26 LTS** — project declares `engines.node >=26.0.0` and pins `.nvmrc` = 26 (also satisfies Vite 8's `^20.19.0 \|\| >=22.12.0`) |
| npm | 11.21.3 | lockfile v3 |
| Build tool | **Vite 8.4.6** + `@vitejs/plugin-react` 6.4.0 | Replaced Create React App (deprecated/EOL) |
| Test runner | **Vitest 5.1.2** + jsdom 31.3.0 | Replaced CRA's bundled Jest 27 |

## Current Direct Dependencies

### dependencies

| Package | Version | Latest | Notes |
|---|---|---|---|
| react | `^19.3.1` | 19.3.1 | Upgraded from 18.3.1 |
| react-dom | `^19.3.1` | 19.3.1 | Upgraded from 18.3.0 (pin/caret mismatch fixed) |
| web-vitals | `6.2.3` | 6.2.3 | Upgraded from 2.1.4; `src/reportWebVitals.js` rewritten for the v3+ API (`getFID` → `onINP`, `on*` helpers) |

### devDependencies

| Package | Version | Latest | Notes |
|---|---|---|---|
| vite | `8.4.6` | 8.4.6 | New — replaces react-scripts |
| @vitejs/plugin-react | `6.4.0` | 6.4.0 | New |
| vitest | `5.1.2` | 5.1.2 | New — replaces CRA/Jest |
| jsdom | `31.3.0` | 31.3.0 | New — test environment |
| @testing-library/react | `16.3.3` | 16.3.3 | Upgraded from 13.4.0 (moved dependencies → devDependencies) |
| @testing-library/jest-dom | `8.0.0` | 8.0.0 | Upgraded from 5.16.5; setup now imports `@testing-library/jest-dom/vitest` |
| @testing-library/user-event | `14.6.15` | 14.6.15 | Upgraded from 13.5.0 (not currently used by any test; kept for future tests) |

## Removed Packages

| Package | Reason |
|---|---|
| react-scripts 5.0.1 | **Create React App is deprecated/EOL**; root cause of 37 unfixable advisories. Replaced by Vite. |
| svgo 3.3.5 | Unused — never imported in `src/`; leftover from a Dependabot bump. Removed instead of upgraded. |
| @babel/plugin-proposal-private-property-in-object 7.21.11 | Temporary workaround added mid-migration for a CRA phantom-dependency warning; unnecessary once CRA is gone. |
| web-vitals 2.1.4 | Superseded by 6.2.3 (breaking API change handled in `reportWebVitals.js`). |

## Latest-Stable Verification (2026-12-30)

Performed on branch `chore/upgrade-node26-react-vite` against the live npm registry
(`https://registry.npmjs.org/`), including a re-verification after the config-resilience
and Roboto countdown changes:

- `npm outdated` → no output (exit 0); `npm view <pkg> version` for every direct
  dependency matches the installed version. **No version bumps were required** — all
  direct dependencies are already on their `latest` stable dist-tag. (Newer Vite
  `8.5.0-beta.0` and Vitest `5.2.0-beta.3` releases are pre-release only and were
  intentionally not adopted.)
- `npm update --dry-run` / `npm install` → `up to date` (no in-range transitive or
  manifest updates available); committed `package-lock.json` remains reproducible.
- Node 26 LTS alignment: `node -v` → v26.15.1; `package.json` declares
  `"engines": { "node": ">=26.0.0" }` and `.nvmrc` pins `26`.
- No code or config changes were needed for compatibility with the current stack.
- Verification loop: `npm ci` → `npm run build` → `npm test` (35/35 tests, 6 files) →
  `npm audit` (0 vulnerabilities).

## Security Posture

| Stage | Vulnerabilities |
|---|---|
| Baseline (CRA toolchain) | **72** (4 critical, 40 high, 17 moderate, 11 low) |
| After `npm update` + `npm audit fix` (in-range) | 37 (1 critical — `websocket-driver` via webpack-dev-server; all remaining roots in react-scripts) |
| After CRA → Vite migration | **0** |
| **After Node 26 LTS alignment + latest-stable verification (current)** | **0** |

## Migration Steps Actually Applied (incremental)

1. **Baseline**: `npm ci` → build OK; test suite failed to even run (Babel conflict:
   `@babel/core` locked at 7.19.3 vs `@babel/plugin-syntax-import-attributes` 7.26 requiring
   ≥7.22).
2. **In-range updates**: `npm update` + `npm audit fix` → bumped all transitive deps within
   their semver ranges (notably `@babel/core` → 7.29.x, fixing the test-suite transform
   error); vulnerabilities 72 → 37. No `package.json` changes.
3. **In-major direct-dependency updates**: `react-dom` 18.3.0 → 18.3.1,
   `@testing-library/jest-dom` 5.16.5 → 5.17.0, `svgo` 3.3.2 → 3.3.5; added the CRA-recommended
   Babel plugin workaround. Build green; tests now executed (failing only on the stale
   "learn react" assertion).
4. **Major upgrades + toolchain migration** (approved): React 19.3.1, RTL 16.3.3, jest-dom
   8.0.0, user-event 14.6.15, web-vitals 6.2.3, svgo removed, **react-scripts → Vite 8 +
   Vitest 5**. Required code changes:
   - `src/reportWebVitals.js` rewritten for web-vitals v6 (`onCLS/onINP/onLCP/onTTFB`).
   - `src/setupTests.js` → `@testing-library/jest-dom/vitest`.
   - JSX-containing `src/*.js` renamed to `src/*.jsx` (Vite 8/oxc does not parse JSX in
     `.js`; all imports are extension-less so no import changes were needed; `index.html`
     entry updated).
   - `index.html` moved from `public/` to project root (Vite requirement); `%PUBLIC_URL%`
     placeholders replaced with absolute paths; `<script type="module" src="/src/index.jsx">` added.
   - `src/App.test.jsx` rewritten: mocks `fetch` for `/conf.json`, captures/clears the
     App's never-cleared 1s `setInterval`, and asserts the current UI ("Aguarde" /
     "Em breve" / countdown) instead of the removed CRA "learn react" link.
   - `package.json`: removed `eslintConfig` (`react-app` shares are CRA-only) and
     `browserslist`; scripts now `dev`/`start`/`build`/`preview`/`test`/`test:watch`.
   - `.gitignore`: `/build` → `/dist` (Vite output directory).

## Held Back / Remaining Notes

- **Nothing is intentionally held back** — every direct dependency is at its latest release.
- `@testing-library/user-event` is installed but unused by the current tests; kept deliberately
  for future interaction tests (zero runtime cost, dev-only).
- The App's 1s `setInterval` is cleared in `componentWillUnmount` (covered by a
  regression test in `src/App.test.jsx`), so the suite no longer needs to work around a
  leaked interval.
- `public/page.jpg` was removed in favor of an optional deployment-supplied `imagem` URL in
  `conf.json`; missing/failed images fall back to the solid dark background.
- `public/conf.json` remains gitignored and required at runtime (see `SETUP_AND_RUN.md`);
  Vite serves `public/` at the root exactly like CRA did, and `public/status.json` polling
  is unaffected.
- Vite 8 prints a non-fatal warning during build/test: `vite.config.js` uses ESM syntax in
  a file loaded as CommonJS (`configLoader: 'native'` is planned to become the default in a
  future major). Build and tests pass unchanged; a future cleanup can rename it to
  `vite.config.mjs` or set `"type": "module"` in `package.json`.
- Recommend keeping Dependabot enabled: with the Vite toolchain, `npm audit fix` can now
  actually resolve future advisories (no more EOL-rooted dead ends).
