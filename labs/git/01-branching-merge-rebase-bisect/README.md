# Lab 01 — Branching, Merge Conflict, Cherry-Pick, Stash & Git Bisect

> **Syllabus lectures:** `s13-l15`, `s13-l16`, `s13-l22`, `s13-l23`, `s13-l24`, `s13-l26`

## Purpose

Runs a completely self-contained Git practice workflow inside an **isolated temporary directory** (`$env:TEMP` on Windows / `/tmp` on Linux & macOS) so you never risk modifying the main project repository.

## What the Lab Walks Through

1. **Fast-forward merge:** Merging `feature/docs` into an unchanged `main` advances the branch pointer linearly with zero merge commit.
2. **3-way merge:** Divergent commits on `feature/logging` and `main` touching different files produce a 2-parent merge commit.
3. **Merge conflict resolution:** Competing edits on the same line of `app.conf` pause the merge with `<<<<<<<`, `=======`, `>>>>>>>` markers, then complete with `git add` + `git commit`.
4. **`git stash push -u` / `pop`:** Safely shelves modified tracked files and untracked scratch files while switching context.
5. **`git cherry-pick`:** Extracts a single critical HSTS security commit off `hotfix/security-headers` without pulling unfinished draft commits.
6. **Annotated tag (`git tag -a`):** Creates an immutable release object (`v1.1.0`) recording tagger identity, timestamp, and message.
7. **Automated `git bisect run`:** Binary-searches 8 commits (`O(log N)`) between `v1.1.0` (good) and `HEAD` (bad) to pinpoint regression commit #4 automatically, then restores `HEAD` via `git bisect reset`.

## Run & Verify

**Windows PowerShell:**

```powershell
cd labs/git/01-branching-merge-rebase-bisect
./practice-lab.ps1           # Keeps temp repo path printed at the end so you can inspect git log
./practice-lab.ps1 -Cleanup  # Auto-deletes temp repo after completion
```

**Linux / macOS / Git Bash:**

```bash
cd labs/git/01-branching-merge-rebase-bisect
bash practice-lab.sh           # Keeps temp repo path printed at the end
bash practice-lab.sh --cleanup # Auto-deletes temp repo after completion
```

## Interview Follow-Ups

- **Why never `git rebase` shared branches?** Rebasing rewrites commit SHAs; anyone else who pulled the old branch ends up with diverged history. Use `git revert` on shared branches (`main`) to undo safely.
- **Lightweight vs annotated tags:** Lightweight tags are bare commit pointers; always use `git tag -a v1.1.0 -m "..."` for releases (note tags are not pushed automatically unless you run `git push origin v1.1.0` or `--follow-tags`).
