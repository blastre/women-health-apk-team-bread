# Munshot

React Native (CLI, no Expo) employee app. OTP email login, then a dashboard
with clock in/out and this month's attendance count. Talks directly to the
existing `hr-tool` Cloudflare Worker API — no separate backend.

Distributed as a sideloaded `.apk` only (no Play Store listing).

## App Functionality

- **Login**: enter your work email, get a 6-digit code by email, enter it to sign in. Same `/auth/request-otp` / `/auth/verify-otp` flow as the `hr-tool` web app's `/clock` page.
- **Dashboard**: shows your name/title, today's clock-in/out state with a Clock In / Clock Out button, and days present this month.
- **Session**: kept in `AsyncStorage` so you stay logged in between app opens.

## Technical Stack

- React Native CLI, TypeScript
- No Redux, no navigation library — the whole app is two screens gated by session state (`App.tsx`)
- `@react-native-async-storage/async-storage` for the session
- `src/api.ts` — fetch wrapper pointed at `API_BASE` (the `hr-tool` worker URL)

## Backend

Points at the deployed worker in `src/api.ts`:

```
https://hr-tool.tech-441.workers.dev
```

To use a different backend (e.g. local `wrangler dev`), change `API_BASE` in
`src/api.ts`.

## How to Run the Project

### Prerequisites

- Node.js 18+
- JDK 17+ (`JAVA_HOME` set)
- Android SDK (`ANDROID_HOME` set) — this repo has one at `../android-sdk`

### Install & run on a device/emulator

```sh
npm install
npm start
# in another terminal
npm run android
```

## Build APK (Share with employees)

Use this to install directly on a phone without Android Studio.

```sh
npm install
cd android
./gradlew assembleRelease
```

On Windows PowerShell:

```powershell
npm install
cd android
.\gradlew.bat assembleRelease
```

Or the helper script:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\build-apk-windows.ps1
```

### Output APK

`android/app/build/outputs/apk/release/app-release.apk`

Package name: `com.munshotapp`

### Install on phone

1. Transfer `app-release.apk` to the phone (USB, Drive, etc.).
2. Allow "install from unknown sources" for the app used to open it.
3. Open the APK and install.

### Notes

- Release build currently uses the debug signing config — fine for internal
  sideloading, not for a real store release.
- OTP emails are sent through the same `sendRawEmail` path the web app uses,
  so a working `MUNS_TOKEN` secret on the `hr-tool` worker is required for
  codes to actually arrive.
