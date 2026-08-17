#!/usr/bin/env bash
# Index this skill on skills.sh.
#
# There is no separate registry form. skills.sh lists a GitHub skill when
# someone installs it (`npx skills add owner/repo`), which also triggers Snyk.
#
# Usage (from repo root):
#   ./scripts/submit-to-skills-sh.sh           # preflight + discoverability check
#   ./scripts/submit-to-skills-sh.sh --install # also install globally (indexes the listing)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

INSTALL=0
if [[ "${1:-}" == "--install" ]]; then
  INSTALL=1
fi

bash "$ROOT/scripts/preflight.sh"

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Working tree is dirty. Commit and push before submitting." >&2
  git status -sb
  exit 1
fi

branch="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$branch" != "main" && "$branch" != "master" ]]; then
  echo "Submit from main/master (on $branch)." >&2
  exit 1
fi

remote="$(git remote get-url origin)"
if [[ "$remote" != *Creative-Lid/mobile-store-ship* ]]; then
  echo "origin is not Creative-Lid/mobile-store-ship: $remote" >&2
  exit 1
fi

if ! git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  echo "No upstream. Push main first: git push -u origin HEAD" >&2
  exit 1
fi

local_sha="$(git rev-parse HEAD)"
remote_sha="$(git rev-parse '@{u}')"
if [[ "$local_sha" != "$remote_sha" ]]; then
  echo "Local HEAD is not pushed. git push, then re-run." >&2
  exit 1
fi

echo "Discovering SKILL.md via skills CLI…"
npx --yes skills add Creative-Lid/mobile-store-ship --list

if [[ "$INSTALL" -eq 1 ]]; then
  echo "Installing globally (this is what skills.sh + Snyk see)…"
  npx --yes skills add Creative-Lid/mobile-store-ship -g -y -s mobile-store-ship
  echo "Installed. Listing: https://skills.sh/Creative-Lid/mobile-store-ship"
  echo "Snyk report (after scan): https://skills.sh/Creative-Lid/mobile-store-ship/security/snyk"
else
  echo
  echo "Preflight and --list succeeded. When you are ready to index skills.sh:"
  echo "  ./scripts/submit-to-skills-sh.sh --install"
fi
