#!/usr/bin/env bash
# Fail if the skill tree looks like something Snyk / skills.sh will reject.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
fail=0

bad() { printf 'FAIL: %s\n' "$*" >&2; fail=1; }

if [[ ! -f SKILL.md ]]; then
  bad "SKILL.md missing at repo root"
fi

if ! grep -q '^name: mobile-store-ship' SKILL.md; then
  bad "SKILL.md name frontmatter"
fi

if ! grep -q '^description:' SKILL.md; then
  bad "SKILL.md description frontmatter"
fi

if [[ ! -f LICENSE ]]; then
  bad "LICENSE missing"
fi

# Agent instructions must not tell the model to install other skills or curl the web.
# README and submit script may mention the install command for humans.
if grep -R -n --include='*.md' --include='*.mjs' -E 'npx skills add |curl http|wget ' \
  SKILL.md references templates scripts/asc-status.mjs 2>/dev/null | grep .; then
  bad "skill body tells the agent to download or install other skills"
fi

# Unexpected URLs in agent-facing files (allow Apple, Play, example.com only).
url_hits="$(grep -R -n -E 'https?://' SKILL.md references templates 2>/dev/null || true)"
if [[ -n "$url_hits" ]]; then
  bad_urls="$(printf '%s\n' "$url_hits" | grep -vE 'api\.appstoreconnect\.apple\.com|appstoreconnect\.apple\.com|play\.google\.com|example\.com' || true)"
  if [[ -n "$bad_urls" ]]; then
    bad "unexpected URLs in skill instructions (W011 risk)"
    printf '%s\n' "$bad_urls" >&2
  fi
fi

secret_hits="$(find . -name '*.p8' -o -name '*service-account*.json' -o -name '.env' | grep -v 'templates/env.example' | grep . || true)"
if [[ -n "$secret_hits" ]]; then
  bad "secret-like files present"
  printf '%s\n' "$secret_hits" >&2
fi

if grep -R -n --include='*.md' --include='*.mjs' --include='*.sh' -E 'BEGIN (RSA|EC) PRIVATE|AKIA[0-9A-Z]{16}' .; then
  bad "private key material in tree"
fi

if grep -n '../backend/.env' scripts/asc-status.mjs >/dev/null 2>&1; then
  bad "asc-status must not auto-load sibling backend/.env"
fi

if [[ "$fail" -ne 0 ]]; then
  printf 'preflight failed\n' >&2
  exit 1
fi

printf 'preflight ok\n'
exit 0
