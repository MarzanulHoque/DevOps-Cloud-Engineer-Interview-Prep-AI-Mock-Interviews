# DevOps & Cloud Engineer Interview Prep

A self-contained, offline-first study repository and zero-build interactive web app for mid-level **DevOps & Cloud Engineer** interviews across **AWS, Azure, and Google Cloud**, built around the complete 19-section syllabus of *DevOps & Cloud Engineer Interview Prep (AI Mock Interviews)*.

> **Single source of truth:** All structured datasets live in [`app/data/`](app/data/). The Markdown checklist ([`PROGRESS.md`](PROGRESS.md)), full mock interview playbook ([`study-guide/07-mock-interview-playbook.md`](study-guide/07-mock-interview-playbook.md)), quick-reference cheat sheets ([`study-guide/08-cheatsheets.md`](study-guide/08-cheatsheets.md)), and complete 303-lecture syllabus Q&A guide ([`study-guide/09-syllabus-qa.md`](study-guide/09-syllabus-qa.md)) are deterministically generated from `app/data/*.json` via [`scripts/generate-docs.mjs`](scripts/generate-docs.mjs).

---

## Syllabus Summary

**Baseline totals:** **19 sections** · **371 items** (**320 lectures** + **51 Role Plays**) · **17 `[Meta]` items** · **24h 37m video** · **162 spaced-repetition flashcards**

| Domain | Sections | Items | Lectures | Role Plays | Meta | Flashcards | Study Guide |
|---|---|---:|---:|---:|---:|---:|---|
| Introduction | 1 | 1 | 1 | 0 | 0 | 0 | [01-devops-fundamentals.md](study-guide/01-devops-fundamentals.md) |
| DevOps Fundamentals | 2 | 9 | 9 | 0 | 1 | 14 | [01-devops-fundamentals.md](study-guide/01-devops-fundamentals.md) |
| Docker | 3–6, 14 | 82 | 73 | 9 | 5 | 32 | [02-docker.md](study-guide/02-docker.md) |
| Kubernetes | 7–9, 15 | 129 | 108 | 21 | 5 | 46 | [03-kubernetes.md](study-guide/03-kubernetes.md) |
| AWS, Azure & GCP Cloud | 10–11, 16 | 71 | 61 | 10 | 3 | 32 | [04-cloud-aws-azure-gcp.md](study-guide/04-cloud-aws-azure-gcp.md) |
| Terraform & IaC | 12, 17 | 45 | 39 | 6 | 2 | 22 | [05-terraform-iac.md](study-guide/05-terraform-iac.md) |
| Git & GitHub | 13, 18 | 33 | 28 | 5 | 1 | 16 | [06-git-github.md](study-guide/06-git-github.md) |
| Career & Wrap-Up | 19 | 1 | 1 | 0 | 0 | 0 | — |
| **Total** | **1–19** | **371** | **320** | **51** | **17** | **162** | — |

See the complete item-by-item checkbox tracker in [`PROGRESS.md`](PROGRESS.md).

---

## Folder Map

```text
.
├── README.md                                  # Quickstart, syllabus summary, repo map, scripts
├── PROGRESS.md                                # Generated: checkbox tracker for all 19 sections / 371 items
├── study-guide/
│   ├── 01-devops-fundamentals.md              # Hand-authored: Sections 1–2
│   ├── 02-docker.md                           # Hand-authored: Sections 3–6 (incl. cheat sheet prose)
│   ├── 03-kubernetes.md                       # Hand-authored: Sections 7–9 (Core, Storage, Advanced)
│   ├── 04-cloud-aws-azure-gcp.md              # Hand-authored: Sections 10–11 (AWS / Azure / GCP)
│   ├── 05-terraform-iac.md                    # Hand-authored: Section 12 (Terraform & IaC)
│   ├── 06-git-github.md                       # Hand-authored: Section 13 (Git & GitHub)
│   ├── 07-mock-interview-playbook.md          # Generated: all 51 Role Play mock rounds + model answers
│   ├── 08-cheatsheets.md                      # Generated: all 6 cheat sheet tabs & multi-cloud matrix
│   └── 09-syllabus-qa.md                      # Generated: all 303 non-meta lectures with full interview answers
├── labs/                                      # 13 runnable hands-on code labs (Docker, K8s, Terraform, Git, Cloud)
│   ├── README.md                              # Lab index, prerequisites, and curriculum mapping
│   ├── docker/                                # ENTRYPOINT/CMD + PID 1, multi-stage non-root, Compose/volumes/networks
│   ├── kubernetes/                            # Deployments/Services/Ingress/Gateway, HPA/Probes/PDB, StatefulSets, RBAC/NetPol
│   ├── terraform/                             # Modular HCL, S3 use_lockfile/GCS/Azure backends, reusable VPC module
│   ├── git/                                   # Branching/conflict/stash/bisect sandbox + Conventional Commits hook
│   └── cloud/                                 # Side-by-side AWS, Azure, and GCP CLI reference
├── app/                                       # Self-contained zero-build static web app (web root)
│   ├── index.html
│   ├── audio/                                 # 303 expressive neural MP3 Reel Voice clips
│   ├── data/                                  # Single source of truth (JSON)
│   │   ├── curriculum.json                    # 19 sections, 371 items (320 lectures + 51 Role Plays)
│   │   ├── flashcards.json                    # 162 technical Q&A cards for SM-2 spaced repetition
│   │   ├── mock-interviews.json               # 51 Role Play rounds with hints, rubrics, model answers
│   │   ├── cheatsheets.json                   # 6 tabbed quick-reference sheets & cloud matrix
│   │   ├── syllabus-answers.json              # 303 tailored lecture interview answers + snippets
│   │   ├── audio-reels.json                   # 303 reel voice manifest (hooks, analogies, scripts)
│   │   └── labs.json                          # Generated from labs/ for interactive syllabus viewing
│   ├── js/                                    # Vanilla ES modules (data, store, dom, app)
│   └── styles/                                # Design tokens, layout, components (light/dark)
├── scripts/
│   ├── build-curriculum.mjs                   # Transforms scripts/data-src/curriculum-source.json -> curriculum.json
│   ├── build-labs-manifest.mjs                # Bundles labs/ files -> app/data/labs.json
│   ├── merge-mocks.mjs                        # Merges scripts/data-src/mock-*.json -> mock-interviews.json
│   ├── merge-syllabus-answers.mjs             # Merges scripts/data-src/answers-*.json -> syllabus-answers.json
│   ├── generate-audio.py                      # Generates expressive neural MP3 reels via edge-tts
│   ├── generate-docs.mjs                      # Generates PROGRESS.md, 07, 08, and 09-syllabus-qa.md
│   ├── verify-data.mjs                        # Validates counts, schemas, unique IDs, non-empty answers
│   ├── test-store.mjs                         # Unit tests for localStorage store & SM-2 scheduler
│   └── data-src/                              # Source syllabus, syllabus answers, reel scripts & mock rounds
```

---

## Launching the Web App

`app/` is a **completely self-contained zero-build web root** with no npm dependencies, bundlers, or backend server. Serve `app/` over local HTTP (do **not** double-click `app/index.html` over `file://`, because browsers block `fetch('./data/*.json')` on `file://` URLs):

**Option 1 — Node (`npx serve`):**
```bash
npx serve app
```

**Option 2 — Python 3:**
```bash
python -m http.server 8000 --directory app
# Open http://localhost:8000
```

**Option 3 — VS Code Live Server:**
Open the workspace in VS Code, right-click `app/index.html`, and choose **Open with Live Server** (or point Live Server's root to `app/`).

### What's Inside the Web App
- **Dashboard:** Overall readiness, domain progress bars, due flashcard count, quick actions.
- **Syllabus:** All 19 sections expandable with completion checkboxes, `[Meta]` hide toggle, search, and domain filters.
- **Flashcards:** 162 technical cards with SM-2 spaced repetition (`Space` flip, `1` Again, `2` Hard, `3` Good, `4` Easy) and domain/section/status filters.
- **Mock Interviews:** All 51 Role Play rounds with countdown timer, scratchpad notes, follow-up prompts, self-scoring rubric, model answers, and attempt history.
- **Cheat Sheets:** All 6 quick-reference tabs (Multi-Cloud Matrix, Docker, Kubernetes, Terraform, Git, DevOps) with one-click copy buttons.
- **Portability:** Progress persists in `localStorage` with JSON export, import, and reset controls inside the app.

---

## Maintenance & Verification Scripts

All scripts are plain Node.js ESM (`.mjs`) with zero external npm dependencies. Run them from the workspace root:

```bash
# 1. Rebuild app/data/curriculum.json from scripts/data-src/curriculum-source.json
node scripts/build-curriculum.mjs

# 2. (Optional) Rebuild app/data/labs.json from labs/
node scripts/build-labs-manifest.mjs

# 3. (Optional) Re-merge modular mock rounds in scripts/data-src/ -> app/data/mock-interviews.json
node scripts/merge-mocks.mjs

# 4. Regenerate PROGRESS.md, 07-mock-interview-playbook.md, 08-cheatsheets.md, and 09-syllabus-qa.md
node scripts/generate-docs.mjs

# 5. Validate JSON schemas, exact counts, unique IDs, and answer quality
node scripts/verify-data.mjs

# 6. Run unit tests for SM-2 scheduling and store persistence
node scripts/test-store.mjs
```

---

## Recommended Study Order

1. Start with [`study-guide/01-devops-fundamentals.md`](study-guide/01-devops-fundamentals.md) to lock in core vocabulary (CI/CD, IaC, Standardization, Observability).
2. Work through [`02-docker.md`](study-guide/02-docker.md) → [`03-kubernetes.md`](study-guide/03-kubernetes.md) → [`04-cloud-aws-azure-gcp.md`](study-guide/04-cloud-aws-azure-gcp.md) → [`05-terraform-iac.md`](study-guide/05-terraform-iac.md) → [`06-git-github.md`](study-guide/06-git-github.md).
3. After each domain guide, practice its rounds aloud in [`study-guide/07-mock-interview-playbook.md`](study-guide/07-mock-interview-playbook.md) or the timed Mock Interviews view in `app/`.
4. Keep daily flashcard reviews short (10–15 min/day) in the web app.
5. Do a final scan of [`study-guide/08-cheatsheets.md`](study-guide/08-cheatsheets.md) the morning of your interview.
