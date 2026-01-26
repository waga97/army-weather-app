# AA : 001 Weather

A tactical "command center" style weather app built with Expo + React Native.
Runs on iOS, Android, and web with manual theme toggle in Settings.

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

---

## Install on iPhone (Personal Use)

This method lets you install the app on your personal iPhone **for free** using just your Apple ID. No $99/year Apple Developer Program required.

### Why this method?

| Method | Cost | Duration | Complexity |
|--------|------|----------|------------|
| **Free Apple ID (this method)** | Free | 7 days, then reinstall | Easy |
| Apple Developer Program | $99/year | 1 year | Easy |
| TestFlight | $99/year | 90 days | Medium |
| AltStore | Free | 7 days (auto-refresh) | Medium |

For personal use, the free method is the simplest. You just need to reinstall every 7 days by running one script.

### First-time setup

1. **Connect your iPhone** via USB cable

2. **Open the project in Xcode** to set up signing:
   ```bash
   open ios/AA001.xcworkspace
   ```

3. **Configure signing in Xcode:**
   - Select **AA001** in the left sidebar (under TARGETS)
   - Go to **Signing & Capabilities** tab
   - Check **Automatically manage signing**
   - Select your **Team** (sign in with your Apple ID if needed)
   - If you see "Push Notifications" capability, click the trash icon to remove it (not supported with free accounts)

4. **Build and install:**
   ```bash
   # Export the JS bundle
   npx expo export --platform ios

   # Build the release archive
   xcodebuild -workspace ios/AA001.xcworkspace -scheme AA001 -configuration Release -destination 'generic/platform=iOS' -archivePath build/AA001.xcarchive archive

   # Find your device ID
   xcrun devicectl list devices

   # Install on your iPhone (replace DEVICE_ID with your actual device ID)
   xcrun devicectl device install app --device DEVICE_ID build/AA001.xcarchive/Products/Applications/AA001.app
   ```

5. **Trust the developer certificate** on your iPhone:
   - Go to **Settings → General → VPN & Device Management**
   - Tap on your Apple ID email
   - Tap **Trust**

### Reinstalling every 7 days

After 7 days, the app will stop opening. Simply run:

```bash
./reinstall.sh
```

Or manually:
```bash
xcrun devicectl device install app --device YOUR_DEVICE_ID build/AA001.xcarchive/Products/Applications/AA001.app
```

---

## Run on device (Development mode)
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
Apple Developer portal. If that's a hassle, TestFlight is usually the easiest path.

## Common troubleshooting

### EMFILE: too many open files
```bash
brew install watchman
ulimit -n 65536
```

### "No bundle URL present" error on iPhone
This means you're running a debug build without Metro. Use the release build method described in "Install on iPhone" section above.

### Bundle identifier already taken
Change the bundle ID in `app.json` to something unique:
```json
"ios": {
  "bundleIdentifier": "com.yourname.aa001weather"
}
```
Then regenerate the iOS project:
```bash
npx expo prebuild --clean --platform ios
```
