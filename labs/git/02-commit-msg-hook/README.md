# Lab 02 — Conventional Commits Hook via `core.hooksPath`

> **Syllabus lectures:** `s13-l28`

## Purpose

Demonstrates how teams share Git lifecycle hooks reliably across developers using a tracked `.githooks/` directory and `git config core.hooksPath .githooks`—and why client-side hooks must **always** be backed by server-side CI validation.

## Why `.githooks/` + `core.hooksPath`?

- `.git/hooks/` is **local-only** and never tracked or pushed by Git.
- Storing hooks in a committed `.githooks/` folder and running `git config core.hooksPath .githooks` (or using tools like `pre-commit` / `husky`) keeps every teammate on the same `commit-msg` validation rule.

> **Critical Security / Governance Caveat:** Any developer can bypass local hooks by running `git commit --no-verify` (`-n`). Client-side hooks provide fast local feedback, **not** hard policy enforcement—always validate commit messages / PR titles in server-side CI (e.g., GitHub Actions + required status checks on protected branches).

## Files

- `.githooks/commit-msg` — POSIX `sh` hook enforcing Conventional Commits (`feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `ci`, `build`, `perf`, `style`, `revert`, optional `(scope)`, optional `!`, `: <summary>`).
- `setup.ps1` / `setup.sh` — Runs an isolated sandbox verification in `$env:TEMP` / `/tmp` (testing invalid rejection, valid acceptance, and `--no-verify` bypass) or applies `core.hooksPath` to a real repo with `-ApplyToRepo` / `--apply`.

## Run & Verify

**Windows PowerShell:**

```powershell
cd labs/git/02-commit-msg-hook
./setup.ps1
```

**Linux / macOS / Git Bash:**

```bash
cd labs/git/02-commit-msg-hook
bash setup.sh
```
