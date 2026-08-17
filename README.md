# Mobile store ship

An Agent Skill that walks native iOS and Android apps through App Store Connect and Google Play: new versions, rejection replies, listing-only updates, and (when missing) a git-tracked `store/` listing layout.

Expo-only apps (no committed native Xcode/Gradle project) are out of scope.

## What it does

- Asks **Apple / Android / both**, **new binary or not**, and **submit vs notes-only**
- Uses the workspace's existing scripts (`make ios-ship`, `store/` API uploaders, Fastlane, Gradle) when they exist
- Preps `store/listing/*.json` **only** in repos that already have native iOS and/or Android clients
- Verifies Apple state after a supposed submit (`READY_FOR_REVIEW` is not `WAITING_FOR_REVIEW`)
- Refuses to put the developer login in App Review demo credentials, and refuses to commit `.p8` / Play JSON

## Installation

Using the [skills](https://skills.sh) CLI:

```bash
npx skills add Creative-Lid/mobile-store-ship
```

Canonical git tree: this repository. Local Cursor symlink (optional):

```bash
ln -sfn ~/Sites/mobile-store-ship ~/.cursor/skills/mobile-store-ship
```

Compatible with Agent Skills-capable tools such as Cursor, Claude Code, Codex, GitHub Copilot, OpenCode, and others that load `SKILL.md` packages.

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

## Publish to skills.sh

There is no separate registry form. Listing appears after a public GitHub install. From a clean, pushed `main`:

```bash
./scripts/preflight.sh
./scripts/submit-to-skills-sh.sh           # discoverability only
./scripts/submit-to-skills-sh.sh --install # global install; triggers Snyk + leaderboard telemetry
```

## Security

Designed to pass skills.sh / Snyk agent-skill scans:

- No live HTML fetches (W011 third-party content / prompt injection)
- No installing other agent skills from the agent instructions
- App Store Connect calls host-pinned to `api.appstoreconnect.apple.com` with allowlisted env keys
- Secrets are not committed; status script does not print PEM or JWT

Details: [`references/security.md`](references/security.md).

## Layout

```text
/
├── SKILL.md
├── README.md
├── LICENSE
├── CHANGELOG.md
├── references/
├── templates/
└── scripts/
    ├── asc-status.mjs
    ├── preflight.sh
    └── submit-to-skills-sh.sh
```

## Limitations

- Does not create the App Store / Play app record, IAP products, or privacy questionnaires
- Does not invent IPA/AAB upload if the repo has no archive command
- Playwright still needs a human for 2FA
- Not a substitute for App Review or Play policy legal advice

## License

MIT — see [LICENSE](LICENSE).
