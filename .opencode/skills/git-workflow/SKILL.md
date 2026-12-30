---
name: git-workflow
description: Branch strategy, Conventional Commits, and merge safety rules for lancamento-produto. Use when creating branches, committing, merging, rebasing, or releasing.
---

# Git Workflow

## Branch Strategy

```
main (stable, tagged releases)
  ↑
develop (integration)
  ↑
short-lived branches: feat/*, fix/*, chore/*, docs/*, test/*
```

- **`main`** — always stable; only receives merges from `develop` (or hotfix branches
  merged via `develop`). Never commit directly to `main`.
- **`develop`** — integration branch; feature/fix branches merge into it.
- **Short-lived branches** — one concern per branch, named with a prefix:

| Prefix | Use for | Example |
|---|---|---|
| `feat/` | New functionality | `feat/countdown-audio` |
| `fix/` | Bug fixes | `fix/conf-json-fetch-error` |
| `chore/` | Tooling, deps, maintenance | `chore/bump-vite-8.4.7` |
| `docs/` | Documentation only | `docs/update-architecture` |
| `test/` | Test-only changes | `test/app-embreve-coverage` |

Create branches from `develop` (except urgent hotfixes for `main`, which still flow back
through `develop`). Delete branches after merging.

## Commit Format — Conventional Commits

```
<type>: <short imperative summary, ≤72 chars>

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

## Safety Rules

1. **Never force-push** (`git push --force` / `-f`) to `main` or `develop` — ever.
   Force-pushing feature branches is allowed only with explicit user confirmation.
2. **Never commit directly to `main` or `develop`** — always go through a short-lived branch.
3. **Remind the user before merging or rebasing into `develop` or `main`.** Before running
   `git merge`, `git rebase`, or any operation that rewrites history on shared branches:
   - state the source/target branches and what will happen,
   - wait for explicit user approval,
   - prefer merge commits (`--no-ff`) for `develop` ← feature-branch integrations unless the
     user asks for rebase/squash.
4. **Never rewrite published history** (no `git reset --hard` + force-push on pushed
   branches, no `filter-branch`, no history rewriting of `main`/`develop`).
5. Before committing, verify the working tree state (`git status`, `git diff --staged`) so
   commits contain exactly the intended files; avoid `git add -A` blindly in repos with
   generated artifacts (`dist/`, `node_modules/` are gitignored, but double-check).
6. After merging into `develop`/`main`, run the verification loop (`npm run build`,
   `npm test`) — see the `test-workflow` skill — and report results before pushing.
7. Tags for releases go on `main` only (`vMAJOR.MINOR.PATCH`), and only with user approval.

## Quick Reference

```bash
git switch develop && git pull                 # start from up-to-date develop
git switch -c feat/my-feature                  # create work branch
# ... make changes, run build + tests ...
git add <specific files>
git commit -m "feat: add my feature"
git push -u origin feat/my-feature             # open PR -> merge into develop (ask user first)
```
