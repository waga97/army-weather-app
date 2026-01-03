#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

ANDROID_DIR="${ANDROID_DIR:-$ROOT_DIR/android}"
ANDROID_APK_PATH="${ANDROID_APK_PATH:-$ANDROID_DIR/app/build/outputs/apk/release/app-release.apk}"

IOS_WORKSPACE="${IOS_WORKSPACE:-$ROOT_DIR/ios/CommandCenterWeather.xcworkspace}"
IOS_SCHEME="${IOS_SCHEME:-CommandCenterWeather}"
IOS_ARCHIVE_PATH="${IOS_ARCHIVE_PATH:-$ROOT_DIR/ios/build/${IOS_SCHEME}.xcarchive}"
IOS_EXPORT_PATH="${IOS_EXPORT_PATH:-$ROOT_DIR/ios/build}"
IOS_EXPORT_OPTIONS_PLIST="${IOS_EXPORT_OPTIONS_PLIST:-$ROOT_DIR/scripts/ios-export-options.plist}"

if [[ ! -d "$ANDROID_DIR" || ! -d "$ROOT_DIR/ios" ]]; then
  echo "Missing android/ or ios/ directory. Run 'pnpm exec expo prebuild' first." >&2
  exit 1
fi

echo "==> Building Android release APK"
(cd "$ANDROID_DIR" && ./gradlew assembleRelease)

if [[ ! -f "$ANDROID_APK_PATH" ]]; then
  echo "Android APK not found at: $ANDROID_APK_PATH" >&2
  exit 1
fi

echo "==> Archiving iOS app"
xcodebuild \
  -workspace "$IOS_WORKSPACE" \
  -scheme "$IOS_SCHEME" \
  -configuration Release \
  -destination "generic/platform=iOS" \
  -archivePath "$IOS_ARCHIVE_PATH" \
  -allowProvisioningUpdates \
  archive

echo "==> Exporting iOS IPA"
xcodebuild \
  -exportArchive \
  -archivePath "$IOS_ARCHIVE_PATH" \
  -exportPath "$IOS_EXPORT_PATH" \
  -exportOptionsPlist "$IOS_EXPORT_OPTIONS_PLIST" \
  -allowProvisioningUpdates

IPA_PATH="$(find "$IOS_EXPORT_PATH" -maxdepth 1 -name "*.ipa" -print -quit)"
if [[ -z "$IPA_PATH" ]]; then
  echo "iOS IPA not found in: $IOS_EXPORT_PATH" >&2
  exit 1
fi

echo
echo "Artifacts ready:"
echo "APK: $ANDROID_APK_PATH"
echo "IPA: $IPA_PATH"
