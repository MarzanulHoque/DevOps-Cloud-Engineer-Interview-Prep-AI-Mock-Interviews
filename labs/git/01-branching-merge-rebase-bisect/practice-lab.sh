#!/usr/bin/env bash
# Self-contained Git lab in an isolated temp repository (/tmp).
# Usage:
#   bash practice-lab.sh            # preserves temp repo for inspection
#   bash practice-lab.sh --cleanup  # deletes temp repo when done

set -euo pipefail

CLEANUP=false
if [[ "${1:-}" == "--cleanup" ]]; then
  CLEANUP=true
fi

SANDBOX="$(mktemp -d "${TMPDIR:-/tmp}/git-lab-XXXXXX")"

cleanup_fn() {
  if [[ "$CLEANUP" == "true" ]]; then
    rm -rf "$SANDBOX"
    echo ""
    echo "Cleaned up sandbox directory: $SANDBOX"
  else
    echo ""
    echo "Sandbox repo preserved for inspection at:"
    echo "  cd \"$SANDBOX\""
  fi
}
trap cleanup_fn EXIT

section() {
  echo ""
  echo "============================================================"
  echo " $1"
  echo "============================================================"
}

cd "$SANDBOX"

section "0. Initialize isolated sandbox repo at $SANDBOX"
git init -b main -q
git config user.name "DevOps Lab"
git config user.email "devops-lab@example.com"

printf "# Orders Service\n" > README.md
printf "PORT=8080\nLOG_LEVEL=info\n" > app.conf
git add README.md app.conf
git commit -q -m "chore: initial baseline"
echo "Initialized main branch with baseline commit."

section "1. Fast-Forward Merge (linear history, zero merge commit)"
git switch -c feature/docs -q
printf "Health endpoint: GET /healthz\n" >> README.md
git add README.md
git commit -q -m "docs: document health endpoint"

git switch main -q
git merge feature/docs
git branch -d feature/docs
git log --oneline --graph -n 3

section "2. 3-Way Merge (divergent branches touching different files)"
git switch -c feature/logging -q
printf "format=json\n" > logger.txt
git add logger.txt
git commit -q -m "feat: add structured json logger"

git switch main -q
printf "prometheus_port=9100\n" > metrics.txt
git add metrics.txt
git commit -q -m "feat: expose prometheus metrics"

git merge --no-edit feature/logging
git branch -d feature/logging
git log --oneline --graph -n 5

section "3. Merge Conflict & Resolution (same line modified on both branches)"
git switch -c feature/tls-port -q
printf "PORT=8443\nLOG_LEVEL=info\n" > app.conf
git add app.conf
git commit -q -m "feat: configure TLS port 8443"

git switch main -q
printf "PORT=9090\nLOG_LEVEL=info\n" > app.conf
git add app.conf
git commit -q -m "chore: test proxy port 9090"

set +e
git merge feature/tls-port
MERGE_EXIT=$?
set -e
echo "Expected conflict exit code: $MERGE_EXIT"
echo "--- Conflict markers inside app.conf ---"
cat app.conf

# Resolve conflict in favor of TLS port 8443, stage, and finalize merge commit
printf "PORT=8443\nLOG_LEVEL=info\n" > app.conf
git add app.conf
git commit --no-edit
git branch -d feature/tls-port
echo "Conflict resolved cleanly."

section "4. Git Stash (pause tracked + untracked WIP safely)"
printf "PORT=8443\nLOG_LEVEL=debug\n" > app.conf
printf "temporary debugging notes\n" > scratch-notes.tmp
git stash push -u -m "wip: temporary debug logging"
echo "Working tree status while stashed:"
git status -sb
git stash list
git stash pop -q
git restore app.conf
rm -f scratch-notes.tmp
echo "Stash popped and workspace restored cleanly."

section "5. Cherry-Pick Hotfix & Annotated Tag"
git switch -c hotfix/security-headers -q
printf "unfinished refactor note\n" > draft.txt
git add draft.txt
git commit -q -m "chore: unfinished draft"

printf "HSTS=max-age=31536000; includeSubDomains\n" > security.conf
git add security.conf
git commit -q -m "fix: enforce HSTS security header"
HOTFIX_SHA="$(git rev-parse HEAD)"

git switch main -q
git cherry-pick "$HOTFIX_SHA"
git branch -D hotfix/security-headers

git tag -a v1.1.0 -m "Release v1.1.0: enforce HSTS security header"
git show v1.1.0 --no-patch

section "6. Automated Git Bisect Bug Hunt (O(log N) binary search)"
for i in 1 2 3 4 5 6 7 8; do
  if [[ "$i" -lt 4 ]]; then
    printf "BUILD=%s\nSTATUS=OK\n" "$i" > release-check.txt
    msg="chore: routine build step #$i"
  elif [[ "$i" -eq 4 ]]; then
    printf "BUILD=%s\nSTATUS=BROKEN\n" "$i" > release-check.txt
    msg="feat: refactor timeout config (regression #$i)"
  else
    printf "BUILD=%s\nSTATUS=BROKEN\n" "$i" > release-check.txt
    msg="chore: routine build step #$i"
  fi
  git add release-check.txt
  git commit -q -m "$msg"
done

echo "Running automated bisect between good=v1.1.0 and bad=HEAD..."
git bisect start HEAD v1.1.0
git bisect run grep -q '^STATUS=OK$' release-check.txt
git bisect reset

section "Final Commit Graph"
git log --oneline --graph --decorate -n 14
