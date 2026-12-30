---
name: git-workflow
description: Strict develop-based branch strategy, Conventional Commits, and merge rules for lancamento-produto. Use before creating branches, committing, or merging into develop.
---

# Git Workflow

## Branch Strategy


```

main (READ-ONLY for agents — user rebases main onto develop)
↑
develop (integration branch — target for all agent merges)
↑
short-lived branches: feat/*, fix/*, chore/*, docs/*, test/*, refactor/*

```

- **`main`** — stable release branch. **Strictly off-limits for agents.** Only the human
  user rebases `main` onto `develop` and creates release tags.
- **`develop`** — integration branch. All agent work starts from `develop` and merges
  back into `develop` after passing validation. Never commit directly to `develop`.
- **Short-lived branches** — one concern per branch, always created from an up-to-date
  `develop`, named with a prefix:

| Prefix | Use for | Example |
|---|---|---|
| `feat/` | New functionality | `feat/countdown-audio` |
| `fix/` | Bug fixes | `fix/conf-json-fetch-error` |
| `chore/` | Tooling, deps, maintenance | `chore/bump-vite-8.4.7` |
| `docs/` | Documentation only | `docs/update-architecture` |
| `test/` | Test-only changes | `test/app-embreve-coverage` |
| `refactor/` | Code restructuring (no behavior change) | `refactor/countdown-math` |

Delete the short-lived branch immediately after merging it into `develop`.

## Commit Format — Conventional Commits


```

: <short imperative summary, ≤72 chars>

[optional body: what & why, wrapped at ~72 chars]
[optional footer: BREAKING CHANGE: ..., Refs: #123]

```

Allowed types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`
(add `perf`, `ci`, `build`, `style`, `revert` sparingly when clearly applicable).

Examples:

```
feat: show day counter when launch is more than 24h away
fix: handle missing public/conf.json without alert() crash
chore: migrate build tooling from CRA to Vite 8
docs: add ARCHITECTURE, DEPENDENCIES and SETUP_AND_RUN guides
test: cover "Em breve" mode and countdown transition
refactor: extract countdown math out of App component
```

Rules:
- Summary in imperative mood ("add", not "added"); no trailing period.
- One logical change per commit (**atomic**): don't mix a dependency bump with an
  unrelated refactor or doc rewrite. Dependency updates and the doc updates they require
  (`docs/DEPENDENCIES.md`) may be one commit; unrelated cleanup is a separate `chore:`/`refactor:` commit.
- Mark breaking changes with `BREAKING CHANGE:` in the footer and/or `!` after the type
  (e.g. `feat!: ...`).
- Never include secrets, `.env` files, or `public/conf.json` in commits (all are gitignored —
  keep it that way; never `git add -f` them).

## Standard Execution Flow

1. **Sync on `develop`**: ensure you are on `develop` before starting any task.
2. **Create a dedicated branch**: `git switch -c <type>/<short-name>` from `develop`.
3. **Make minimal, atomic changes** and keep `docs/` in sync if architecture, deps, or
   commands changed.
4. **Validate before committing/merging**: run the full `test-workflow` loop
   (`npm run build && npm test`, plus `npm audit` expecting 0 vulnerabilities if deps changed).
5. **Commit on the short-lived branch**: inspect `git status` and `git diff --staged`, stage
   only intended files (avoid blind `git add -A`), and commit with Conventional Commits.
6. **Merge into `develop`**:
```bash
   git switch develop
   git merge --no-ff <type>/<short-name> -m "merge: <type>/<short-name> into develop"
   git branch -d <type>/<short-name>

```

7. **Stop at `develop`**: report the merge and verification results to the user. Remind the
user that `main` was untouched and is ready for them to rebase onto `develop` when desired.

## Safety Rules

1. **Never touch `main`**: no commits, no merges, no rebases, no tags, no pushes on `main`.
Only the human user rebases `main` onto `develop`.
2. **Never commit directly to `develop`** — every change must originate in a short-lived
branch created from `develop`.
3. **Never merge into `develop` without passing validation** (`npm run build && npm test`,
plus `npm audit` on dependency changes).
4. **Never force-push** (`git push --force` / `-f`) to `main` or `develop` — ever.
5. **Never rewrite published history** (no `git reset --hard` + force-push on pushed
branches, no `filter-branch`).
6. **No blind staging**: verify `git status` and `git diff --staged` before every commit.
7. **Release tags** go on `main` only (`vMAJOR.MINOR.PATCH`), created strictly by the user.

## Quick Reference

```bash
git switch develop
git switch -c fix/my-bug
# ... edit files ...
npm run build && npm test
git add <specific files>
git commit -m "fix: resolve my bug"
git switch develop
git merge --no-ff fix/my-bug -m "merge: fix/my-bug into develop"
git branch -d fix/my-bug

```