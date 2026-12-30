---
name: test-workflow
description: Running unit/integration tests, checking coverage, and writing regression tests for lancamento-produto (Vitest 5 + Testing Library). Use after every code or dependency change and before merging into develop.
---

# Test Workflow

Test stack: **Vitest 5** + jsdom + `@testing-library/react` 16 + `@testing-library/jest-dom` 8
(matchers loaded via `src/setupTests.js` → `@testing-library/jest-dom/vitest`).
Config lives in `vite.config.js` (`test` section: jsdom environment, globals enabled).

## Exact Commands

```bash
npm test                                  # run the whole suite once (vitest run) — use this for verification
npm run test:watch                        # watch mode during development

npm test -- src/App.test.jsx              # single file
npm test -- -t "Em breve"                 # single test by name (substring match)
npm test -- --reporter=verbose            # list every test case individually

# Coverage (NOT installed by default — requires user approval to add the dev dependency):
npm install -D @vitest/coverage-v8        # one-time, needs approval per repo rules
npx vitest run --coverage                 # run suite with V8 coverage report

```

There is no separate "integration" suite — all tests in `src/**/*.test.jsx` run together in
jsdom. Current suite: `src/App.test.jsx` (3 tests covering the waiting state, "Em breve"
mode, and the countdown transition).

## When to Run Tests

Run the full loop **after every change** and **before merging the short-lived branch into `develop`**:

1. **After any code change**: `npm test` (fast — the suite runs in ~1–2s).
2. **After dependency changes** (add/remove/upgrade): `npm ci` → `npm test` → `npm run build`
→ `npm audit` (must report 0 vulnerabilities). Record the outcome in `docs/DEPENDENCIES.md`.
3. **Gate before merging into `develop`**:

```bash
npm run build && npm test

```

Both must pass. **Do not merge into `develop`** if the build fails or any test fails, is
skipped, or is weakened.

## Writing Tests — Rules

* **Every bug fix must include a regression test** that fails before the fix and passes
after. Add it to `src/App.test.jsx` or create `src/<Component>.test.jsx`.
* Test naming: `test('does X when Y', ...)` describing behavior, not implementation.
* Use Testing Library queries by role/text/accessible name (`screen.getByText`,
`findByText`, `queryByText`) — never query by CSS class or component internals unless
the class *is* the observable behavior (this app's UI is heavily class-driven, e.g.
`h1.Aguarde`, `h1.EmBreve` — matching visible text is still preferred).
* Async UI: use `await screen.findByText(...)` or `waitFor(...)`; never `setTimeout` sleeps.

### App-specific pitfalls (must follow)

1. **`App` fetches `/conf.json` on mount.** Always mock `fetch` in tests:

```js
vi.stubGlobal('fetch', vi.fn(() =>
  Promise.resolve({ json: () => Promise.resolve({ lancamento: '2030-01-01T00:00:00', porcetagem: 0, emBreve: true }) })
));

```

An unmocked fetch hits the error path which calls `alert()` (unavailable in jsdom).

2. **`App` starts a 1s `setInterval` on mount that is never cleared.** Capture and clear
interval ids between tests (see the established pattern at the top of `src/App.test.jsx`),
or the runner may hang / leak state across tests.
3. **The countdown only updates on the 1s interval tick.** When asserting a state change
that depends on `time` being recomputed, give `waitFor` a timeout > 1000ms
(e.g. `{ timeout: 3000 }`) — the default 1000ms races the first tick.
4. Clean up in `afterEach`: clear intervals, `cleanup()`, `vi.unstubAllGlobals()`.

## Gate Checklist (before merging into `develop`)

* [ ] Working on a dedicated short-lived branch created from `develop`
* [ ] `npm run build` passes
* [ ] `npm test` passes with **0 skipped** tests (`npm test -- --reporter=verbose` shows every case; no `.skip`, no `test.skip`, no disabled files)
* [ ] No pre-existing test was deleted or weakened to make the suite green
* [ ] Bug fixes have a corresponding new regression test
* [ ] Dependency changes additionally verified with `npm audit` (0 vulnerabilities) and
`docs/DEPENDENCIES.md` updated
* [ ] If coverage was requested: `npx vitest run --coverage` report reviewed (note the
`@vitest/coverage-v8` dev-dependency must have been added with user approval)

If any item fails, fix it on the branch before merging — never merge a red or gapped suite
into `develop`.