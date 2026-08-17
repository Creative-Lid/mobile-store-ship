# Detect native clients and listing automation

Stop and do **not** scaffold `store/` unless at least one native client is present **in this workspace**.

## Native iOS (any one is enough)

- `ios/` with `*.xcodeproj`, `*.xcworkspace`, or XcodeGen `project.yml`
- Repo-root `*.xcodeproj` / `*.xcworkspace`
- `fastlane/Fastfile` with an iOS gym/deliver lane **and** an iOS Xcode project
- Checked-in native `ios/` from a React Native / Flutter / KMP app

Generated Expo `ios/` that is gitignored or missing → treat as **not native**.

## Native Android (any one is enough)

- `android/` with `build.gradle` / `build.gradle.kts` and an `app` module
- Repo-root Gradle app with `applicationId`
- Flutter/RN `android/` checked in

## Expo-only

`app.json` / `app.config.ts` without a committed native Xcode/Gradle project → stop. This skill does not install other skills or fetch Expo docs.

## Listing source of truth (already prepped)

Look for, in order, **in this workspace**:

1. `store/README.md` plus `store/listing/*.json`
2. `fastlane/metadata/` (deliver / supply)
3. `store/` scripts: `upload:apple-api`, `ship:apple`, `upload:google-api`
4. Makefile / package.json: `ios-ship`, `ios-upload`, `store:ship:apple`

If (1) or (3) exists, **skip prep**. Follow that local README.

## Ship commands to inventory

Record what exists (path + one-line purpose). Do not assume a particular product's script names.

| Kind | Examples |
| --- | --- |
| iOS archive | `make ios-archive`, `xcodebuild -archivePath` |
| iOS IPA upload | `make ios-upload`, Transporter, `altool`, ASC API |
| iOS full ship | `make ios-ship` |
| iOS listing API | `pnpm --dir store upload:apple-api` |
| iOS headed console | `pnpm --dir store submit:apple:pw`, `fill:apple` |
| Android bundle | `./gradlew :app:bundleRelease` |
| Android listing | `pnpm --dir store upload:google-api` |
| Play upload | Play Developer API, Fastlane supply, Console |

Missing AAB/IPA upload is OK. Listing-only and "tell the human to upload the binary" are valid outcomes.
