#!/usr/bin/env bash
# Demonstrates and verifies the Conventional Commits `.githooks/commit-msg` hook.
# Usage:
#   bash setup.sh            # runs isolated sandbox demo in /tmp
#   bash setup.sh --cleanup  # deletes temp sandbox repo after demo
#   bash setup.sh --apply    # configures `git config core.hooksPath .githooks` in current repo

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOOK_SRC="$SCRIPT_DIR/.githooks/commit-msg"

if [[ ! -f "$HOOK_SRC" ]]; then
  echo "ERROR: Missing hook script at $HOOK_SRC" >&2
  exit 1
fi

chmod +x "$HOOK_SRC"

MODE="demo"
CLEANUP=false
for arg in "$@"; do
  case "$arg" in
    --apply) MODE="apply" ;;
    --cleanup) CLEANUP=true ;;
  esac
done

if [[ "$MODE" == "apply" ]]; then
  REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || true)"
  if [[ -z "$REPO_ROOT" ]]; then
    echo "ERROR: Not inside a Git repository. Run without --apply for the isolated sandbox demo." >&2
    exit 1
  fi
  if [[ ! -f "$REPO_ROOT/.githooks/commit-msg" ]]; then
    echo "ERROR: Copy .githooks/commit-msg to $REPO_ROOT/.githooks/commit-msg first." >&2
    exit 1
  fi
  chmod +x "$REPO_ROOT/.githooks/commit-msg"
  git -C "$REPO_ROOT" config core.hooksPath .githooks
  echo "Configured: git config core.hooksPath .githooks in $REPO_ROOT"
  echo "IMPORTANT: --no-verify bypasses client hooks—keep server-side CI validation enabled!"
  exit 0
fi

SANDBOX="$(mktemp -d "${TMPDIR:-/tmp}/git-hook-lab-XXXXXX")"
cleanup_fn() {
  if [[ "$CLEANUP" == "true" ]]; then
    rm -rf "$SANDBOX"
  else
    echo ""
    echo "Sandbox repo preserved at: $SANDBOX"
  fi
}
trap cleanup_fn EXIT

mkdir -p "$SANDBOX/.githooks"
cp "$HOOK_SRC" "$SANDBOX/.githooks/commit-msg"
chmod +x "$SANDBOX/.githooks/commit-msg"

cd "$SANDBOX"
git init -b main -q
git config user.name "DevOps Lab"
git config user.email "devops-lab@example.com"
git config core.hooksPath .githooks

echo "Sandbox repo initialized at: $SANDBOX"
echo "Configured: git config core.hooksPath .githooks"

printf "v1\n" > app.txt
git add app.txt

echo ""
echo "[Test 1] Attempting invalid commit message: 'wip fix'"
set +e
git commit -m "wip fix"
BAD_EXIT=$?
set -e
if [[ "$BAD_EXIT" -eq 0 ]]; then
  echo "ERROR: Expected invalid commit message to be rejected." >&2
  exit 1
fi
echo "Rejected as expected (exit code $BAD_EXIT)."

echo ""
echo "[Test 2] Attempting valid Conventional Commit: 'feat(iam): enable oidc role assumption'"
git commit -m "feat(iam): enable oidc role assumption"
echo "Accepted as expected."

echo ""
echo "[Test 3] Demonstrating why CI validation is mandatory (--no-verify bypass)"
printf "v2\n" >> app.txt
git add app.txt
git commit --no-verify -m "bypassed locally"
echo "Notice --no-verify skipped the client-side hook!"
echo "Always enforce commit format / PR checks in CI/CD (GitHub Actions + branch protection)."
echo ""
echo "To enable in a real repository, commit .githooks/ and run:"
echo "  git config core.hooksPath .githooks"
