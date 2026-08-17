# Mobile store ship

An Agent Skill that walks native iOS and Android apps through App Store Connect and Google Play: new versions, rejection replies, listing-only updates, and (when missing) a git-tracked `store/` listing layout.

It is **not** Expo EAS. For Expo-only apps use [`eas-app-stores`](https://www.skills.sh/expo/skills/eas-app-stores).

## What it does

- Asks **Apple / Android / both**, **new binary or not**, and **submit vs notes-only**
- Uses the repo's existing scripts (`make ios-ship`, `store/` API uploaders, Fastlane, Gradle) when they exist
- Preps `store/listing/*.json` **only** in repos that already have native iOS and/or Android clients
- Verifies Apple state after a supposed submit (`READY_FOR_REVIEW` is not `WAITING_FOR_REVIEW`)
- Refuses to put the developer login in App Review demo credentials, and refuses to commit `.p8` / Play JSON

## Installation

Canonical tree is this repo (`~/Sites/mobile-store-ship` locally). Cursor loads personal skills from `~/.cursor/skills/`, so symlink it:

```bash
ln -sfn ~/Sites/mobile-store-ship ~/.cursor/skills/mobile-store-ship
```

Later, from a public GitHub repo (skills.sh):

```bash
npx skills add Creative-Lid/mobile-store-ship
```

## Usage examples

```text
Submit this to the App Store.
```

```text
Apple bounced us. Fix the submission. Do I need a new build?
```

```text
Update Play listing copy only. Do not submit a new AAB.
```

```text
Prep this native repo so store listing lives in git.
```

## Layout

| Path | Role |
| --- | --- |
| `SKILL.md` | Interview, detect, execute, verify |
| `references/` | Apple states, Play tracks, prep rules |
| `templates/` | Listing JSON, review notes, `.env.example` |
| `scripts/asc-status.mjs` | Read Connect version + review submission state |

## Limitations

- Does not create the App Store / Play app record, IAP products, or privacy questionnaires
- Does not invent IPA/AAB upload if the repo has no archive command
- Playwright still needs a human for 2FA
- Not a substitute for App Review or Play policy legal advice
