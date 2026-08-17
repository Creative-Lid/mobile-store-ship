# Store listing

Git-tracked copy for App Store Connect and Google Play. Edit `listing/*.json` and `listing/ios.review-notes.txt`. Do not paste console fields by hand.

## One-time

```bash
cp .env.example .env
# fill ASC / Play keys (never commit .env)
```

App Store Connect API: Issuer ID, Key ID, `.p8` as base64, Apple ID of the app.

Google Play: service account JSON path + package name. Invite the account in Play Console.

## Commands (fill in as you add scripts)

- Listing / notes upload (Apple): TODO
- Submit / resubmit (Apple): TODO
- IPA archive + upload: TODO (Xcode, `make ios-upload`, Fastlane)
- Listing upload (Play): TODO
- AAB upload: TODO (Gradle `bundleRelease` + Console or Play API)

Prefer the API over headed browsers. Playwright is optional for first-time screenshots and 2FA consoles.

## Do not automate here

- Creating the app record, IAP products, or privacy nutrition labels the first time
- Age ratings / data safety questionnaires the first time
