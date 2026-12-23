# 06 — Git & GitHub (Section 13)

> **Syllabus scope:** Section 13 (*Git & GitHub — Version Control Internals, Branching, Merging, Strategies & Developer Tools*).  
> **Companion resources:** [Cheat Sheet → Git](08-cheatsheets.md#git) · [Mock Interviews (`s18-rp01..05`)](07-mock-interview-playbook.md#git-rounds) · [Progress Tracker](../PROGRESS.md)

---

## 1. Version Control Foundations: DVCS vs CVCS

Version control provides history, auditability, safe rollback, and parallel collaboration without `final_v2_REALLY_FINAL.zip`.

| Model | Examples | Offline Work? | Single Point of Failure? | Speed |
|---|---|---|---|---|
| **CVCS** (Centralized) | SVN, CVS, Perforce | Limited / No (history lives on central server) | Yes — server down stops commits & branching | Slower (network round-trips) |
| **DVCS** (Distributed) | **Git**, Mercurial | **Yes** — every clone holds full repo & history | No — any clone can restore remote | Very fast (local operations) |

**Short history:** Linus Torvalds created Git in **2005** for Linux kernel development after BitKeeper licensing changed—prioritizing speed, non-linear branching, distributed workflows, and cryptographic integrity.

**Git vs GitHub:** **Git** is the distributed version control CLI/engine running locally on your machine. **GitHub** (like GitLab or Bitbucket) is a hosted collaboration platform built *on top of* Git, adding Pull Requests, code review, Actions CI/CD, branch protection, Issues, and security scanning.

---

## 2. Git's Snapshot Model, Objects & Commit Internals

Unlike older VCS tools that store **file-by-file diffs (deltas)**, Git stores **snapshots of the entire project tree** on every commit. Unchanged files simply point to the same immutable object SHA (content-addressable storage inside `.git/objects`).

| Git Object | Stores | Identified By |
|---|---|---|
| **Blob** | Raw file contents (no filename!) | SHA-1 (or SHA-256) hash of header + content |
| **Tree** | Directory listing mapping filenames/modes → blobs & subtrees | Hash |
| **Commit** | Pointer to root **tree**, **parent commit(s)**, author/committer, timestamp, message | Hash |
| **Annotated Tag** | Named pointer to a commit + tagger, date, message | Hash |

### File Lifecycle (Working Tree → Staging → Local → Remote)

```text
  Untracked / Modified     ── git add ──►     Staged (Index)     ── git commit ──►     Local Repo     ── git push ──►     Remote (origin)
     [ Working Tree ]        (writes blob)     [ .git/index ]     (tree + commit)     [ .git/objects ]    (updates refs)   [ GitHub ]
```

**What happens under the hood on `git commit`?**
1. Git converts the staged entries in `.git/index` into immutable **tree** object(s) (referencing the **blob** objects created earlier by `git add`).
2. Git creates a new **commit** object pointing to that root tree and the current branch tip as its **parent**.
3. Git advances the current branch ref file (e.g., `.git/refs/heads/main`) to the new commit SHA (moving `HEAD` indirectly because `HEAD` symbolically points to `refs/heads/main`).

---

## 3. Branching & Merging

In Git, a **branch is just a lightweight 41-byte file** containing a commit SHA. Creating a branch is instant—no files are copied.

### Fast-Forward vs Merge Commit vs Merge Conflict

| Scenario | Condition | Result in History |
|---|---|---|
| **Fast-Forward Merge** | Target branch (`main`) has *no* new commits since feature branch diverged | `main` pointer simply slides forward — linear history, no extra commit |
| **3-Way Merge Commit** | Both branches diverged and touched *different* files/lines | Git combines common ancestor + both tips into a new **merge commit** with 2 parents |
| **Merge Conflict** | Both branches modified the **same lines** (or deleted vs modified) | Git pauses, writes `<<<<<<<`, `=======`, `>>>>>>>` markers; human resolves, `git add`, `git commit` (or `git merge --abort`) |

*(Rebase vs Merge quick take: `git rebase` replays your local branch commits onto an updated base for a clean linear history — **never rebase shared/public branches** because it rewrites commit SHAs. Use `git revert` on shared branches to undo safely.)*

### Common Branch Types
- `main` (always releasable production truth)
- `feature/<ticket>` (short-lived work branches)
- `bugfix/<ticket>` / `hotfix/<ticket>` (targeted production fixes)
- `release/vX.Y` (stabilization branches when using Gitflow)

---

## 4. Branching Strategies: Gitflow vs GitHub Flow vs Trunk-Based Development

| Strategy | Branch Lifetime | Release Cadence | Best Fit | Pitfall |
|---|---|---|---|---|
| **Gitflow** | Long-lived (`develop`, `release/*`, `hotfix/*`, `main`) | Scheduled, versioned releases (e.g., mobile apps, enterprise software) | Multi-version maintained products | Heavy merge overhead, slow CI/CD feedback, huge conflicts |
| **GitHub Flow** | Short-lived feature branches → PR → `main` | Continuous / daily | Web apps & SaaS with automated CI/CD | Requires good PR review speed & automated tests |
| **Trunk-Based Development (TBD)** | Tiny (<1 day) branches or direct commits to `main` | Multiple times per day | High-performing DevOps teams using CI/CD & **feature flags** | Needs strong automated test gates & discipline around unfinished features |

---

## 5. Fork vs Clone & Detached HEAD

- **Clone (`git clone`):** Copies a remote repo (where you usually have push access) onto your **local machine** with `origin` pointing to that repo.
- **Fork:** Creates a **server-side copy** under *your* GitHub account (used in open-source or strict inner-source repos where you lack push permission). Typically you fork on GitHub → clone your fork locally → add `upstream` remote → open a PR from your fork back to upstream.
- **Detached `HEAD`:** Normally `HEAD` points to a branch name (`main`), which moves forward as you commit. Checking out a **raw commit SHA or tag** points `HEAD` directly to that commit. New commits made there aren't attached to any branch and will eventually be garbage-collected after switching away! **Fix:** `git switch -c recover-branch` (to keep commits) or `git switch main` (to discard).

---

## 6. Essential Day-to-Day Git Tools

| Tool | Problem Solved | Key Command |
|---|---|---|
| **Cherry-pick** | Copy one specific commit (e.g., hotfix) onto another branch without merging the whole branch | `git cherry-pick <sha>` |
| **Tags (lightweight vs annotated)** | Mark release milestones (`v2.1.0`). Prefer **annotated** tags (store tagger, date, message, optional GPG sign) | `git tag -a v2.1.0 -m "Release 2.1.0"` & `git push origin v2.1.0` |
| **Stash** | Pause dirty WIP changes cleanly to switch branches for an urgent fix | `git stash push -u -m "wip auth"` / `git stash pop` |
| **`.gitignore`** | Keep build artifacts, `node_modules/`, `.env`, and IDE noise out of tracking | Note: *only affects untracked files!* Already-tracked files need `git rm --cached <file>` |
| **Bisect** | Binary search across hundreds of commits to pinpoint which commit introduced a bug (`O(log N)`) | `git bisect start && git bisect bad && git bisect good v2.0.0` (or `git bisect run npm test`) |
| **Aliases** | Shorten repetitive commands | `git config --global alias.st "status -sb"` |
| **Git Hooks** | Run scripts automatically at lifecycle points (`pre-commit`, `commit-msg`, `pre-push`) | Enforce Conventional Commits (`feat:`, `fix:`) or secret scanning locally |

> **Pitfall:** Local `.git/hooks/` are **not committed or pushed** automatically! To share hooks across a team, store them in a tracked folder (e.g., `.githooks/` with `git config core.hooksPath .githooks`, or Husky/pre-commit) **and** always mirror the check in server-side CI/branch protection (users can bypass local hooks with `--no-verify`).

---

## 7. Undo & Recovery Quick Table

| Situation | Safe Command |
|---|---|
| Unstage a file (keep edits) | `git restore --staged <file>` |
| Discard unstaged edits in working tree | `git restore <file>` |
| Undo a **published/shared** commit safely | `git revert <sha>` (creates new inverse commit) |
| Undo last local commit, keep changes staged | `git reset --soft HEAD~1` |
| Undo last local commit & unstage changes | `git reset --mixed HEAD~1` |
| Recover a "lost" commit after bad reset/rebase | `git reflog` → `git switch -c saved <sha>` |

---

## 8. Quick Links to Git & GitHub Mock Interviews

Practice all 5 rounds in [07-mock-interview-playbook.md](07-mock-interview-playbook.md#git-rounds):

- [Part 1: Version Control Foundations (`s18-rp01`)](07-mock-interview-playbook.md#s18-rp01)
- [Part 2: Git Internals & the File Lifecycle (`s18-rp02`)](07-mock-interview-playbook.md#s18-rp02)
- [Part 3: GitHub & Remote Repositories (`s18-rp03`)](07-mock-interview-playbook.md#s18-rp03)
- [Part 4: Branching & Merging (`s18-rp04`)](07-mock-interview-playbook.md#s18-rp04)
- [Part 5: Branching Strategies & Team Workflow (`s18-rp05`)](07-mock-interview-playbook.md#s18-rp05)

---

## 9. Spoken-Ready Interview Q&A

**Q1: A release worked in `v2.0.0` but broke somewhere in the last 120 commits on `main`. How do you find the exact offending commit?**  
*A:* I use `git bisect` to binary-search history in roughly 7 steps instead of 120. I run `git bisect start`, mark `git bisect bad HEAD` and `git bisect good v2.0.0`. If there's an automated test reproducing the bug, I run `git bisect run <test-command>` and let Git pinpoint the exact commit, then run `git bisect reset` and open a targeted revert or fix.

**Q2: Someone accidentally committed `.env` earlier, then added `.env` to `.gitignore`, yet Git still tracks it. Why?**  
*A:* `.gitignore` only ignores *untracked* files. Once a file is already in the index, Git continues tracking changes. I remove it from tracking without deleting the local copy using `git rm --cached .env`, commit that change, **and immediately rotate every secret that was in `.env`** because it still lives in Git history (then rewrite history with `git filter-repo` if required).

**Q3: `git reset` vs `git revert` — when do you use which?**  
*A:* On my own *unpushed* local branch, `git reset` is fine to tidy commits. On a *shared* branch like `main`, I always use `git revert <sha>`, because it creates a new inverse commit without rewriting shared history or forcing teammates to recover from diverged branches.
