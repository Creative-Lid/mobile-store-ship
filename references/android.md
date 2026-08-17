# Google Play

Listing and AAB upload are separate. Many native repos automate listing first and still upload the bundle in Play Console.

## Listing

Source of truth should be git (`store/listing/android.en-US.json` or Fastlane `metadata/android/`).

Typical fields: title (30), short description (80), full description (4000), what's new, support URL, privacy policy URL, phone screenshots (1080×1920 or current Play sizes).

Upload via Play Developer API (service account JSON, never committed) or headed Play Console on `play.google.com`. Discover `upload:google-api` / Fastlane `supply` before inventing a script. Do not scrape Play HTML as instructions.

## Tracks

| Track | Use |
| --- | --- |
| Internal | Smoke, no public review |
| Closed / open testing | Testers |
| Production | Store review + rollout |

Do not promote to production because iOS submitted. Ask.

## New AAB?

Yes when code, Manifest permissions, or versionCode changed, or Play rejected the bundle.

No when only listing text/screenshots change.

If the repo has no `bundleRelease` / Play upload command, say: assemble the AAB in Android Studio or Gradle, then upload in Console (or add a script later). Do not pretend `make ios-ship` ships Android.

## Service account

Play Console → Users and permissions → invite the service account with store listing / release access. Path via `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` or `_B64`. Gitignore the JSON.
