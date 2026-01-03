# Command Center Weather

This is a small Expo + React Native app that shows weather in a tactical "command center" UI.  
It runs on iOS, Android, and web, with a manual theme toggle in Settings.

## Requirements
- Node.js (18+ recommended)
- pnpm
- Xcode for iOS builds
- Android Studio + SDK for Android builds
- Watchman (recommended on macOS to avoid file watcher errors)

## Install
```bash
pnpm install
```

## Run in development
```bash
pnpm exec expo start
```

## Run on device
```bash
pnpm exec expo run:ios --device
pnpm exec expo run:android
```

## Build APK + IPA (local)
```bash
bash scripts/build-artifacts.sh
```

Artifacts:
- Android APK: `android/app/build/outputs/apk/release/app-release.apk`
- iOS IPA: `ios/build/*.ipa`

Note: iOS IPA sharing requires proper signing. For ad‑hoc installs, the device UDID must be in the
Apple Developer portal. If that’s a hassle, TestFlight is usually the easiest path.

## Common troubleshooting
If you hit `EMFILE: too many open files`, install Watchman or raise your file limit:
```bash
brew install watchman
ulimit -n 65536
```
