# Interview

Ask before running ship commands. Prefer a structured question UI.

## 1. Platform

- Apple (App Store Connect / TestFlight)
- Android (Play Console)
- Both

If the repo only has one native client, still confirm. Do not silently skip Play because iOS is in the conversation.

## 2. Intent

| Intent | Meaning |
| --- | --- |
| **New version** | New marketing version and/or new binary going to review |
| **Fix review** | Rejected, metadata rejected, or "information needed" (Guideline 2.1, etc.) |
| **Listing only** | Copy, screenshots, URLs. No review submit |
| **Internal** | TestFlight and/or Play internal/closed track. No production review |

## 3. New binary

Ask yes / no. If they are unsure, inspect:

**Yes (build and upload):**

- App code, resources, or entitlements changed
- `Info.plist` / AndroidManifest permission purpose strings
- Crash, guideline 2.1 binary issues, missing functionality
- Connect says the version is not ready until a new **processed** build is attached
- User wants a new `CFBundleVersion` / `versionCode`

**No (notes, listing, reply):**

- Review notes, contact name/email/phone
- Demo account on/off (usually **off** + empty fields for Sign in with Apple)
- Description, screenshots, keywords, support URL
- Apple "information needed" that is answered in App Review Information
- Play store listing text

When in doubt on a **rejection** that mentions the binary, build. When in doubt on **information needed**, do not build until the note says the IPA is wrong.

## 4. Submit now?

- **Yes:** attach build if needed, then submit / Update Review until state is waiting/in review
- **No:** patch notes and listing only. Say the exact command to submit later

## 5. Defaults to confirm out loud

- Review contact email: operator inbox (not public `support@` unless they want that)
- Demo account: required **No**, username/password **blank**, unless they maintain a dedicated reviewer account that is **not** the developer Apple ID
- Encryption: reuse the repo's existing export-compliance answer; do not guess ITSAppUsesNonExemptEncryption
