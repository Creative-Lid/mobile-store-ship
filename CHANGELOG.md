# Changelog

## 1.0.0

Initial public release of `mobile-store-ship`.

- Interview: Apple / Android / both, new binary vs notes-only, submit vs listing
- Prep `store/listing` only when native iOS and/or Android clients exist
- Apple review-submission vs version state, disabled Save / Update Review, demo login rules
- Host-pinned `scripts/asc-status.mjs` (allowlisted env keys, no sibling `.env` harvest)
- Templates for listing JSON, review notes, env, gitignore
- `scripts/preflight.sh` and `scripts/submit-to-skills-sh.sh` for skills.sh indexing
- Snyk-oriented constraints: no live HTML fetch, no installing other skills from the agent
