# Prep a native repo

Run this **only** when [detect.md](detect.md) found native iOS and/or Android **and** there is no listing source of truth.

Ask before writing files if `store/` already exists.

## Create

Copy from this skill's `templates/` (files shipped with the skill, not from the network):

```
store/
  README.md                 # from templates/README.store.md
  .env.example              # from templates/env.example
  listing/
    ios.en-US.json          # only if native iOS
    android.en-US.json      # only if native Android
    ios.review-notes.txt    # only if native iOS
```

Merge `templates/gitignore.store` into the repo `.gitignore` (do not wipe existing rules).

Fill JSON placeholders from **local** app name, bundle id, and URLs already in this workspace (Info.plist, marketing pages in-repo, existing legal routes). Leave `TODO` if unknown. Do not fetch the live website.

## Do not

- Scaffold prep in a web-only or API-only repo
- Copy another product's listing copy into this app
- Add Playwright/API uploader scripts unless the user asks for automation next. Listing files + README are the prep
- Put real `.p8` or Play JSON in the tree
- Download screenshot assets from the internet

## After prep

1. Tell the user which env vars to set (ASC key, Play service account)
2. Point at existing native build commands (`make ios-upload`, Gradle bundle)
3. Stop. Do not submit a first version until they have screenshots, privacy policy, and IAP/privacy questionnaires if those apply

## Optional next (only if asked)

- Workspace-owned App Store Connect API listing PATCH
- Workspace-owned Playwright console fill
- This skill's `scripts/asc-status.mjs` for version state (Apple API only)
