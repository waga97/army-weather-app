#!/bin/bash

# AA:001 Weather App - Quick Reinstall Script
# Run this every 7 days to refresh the app on your iPhone

set -e

echo "======================================"
echo "  AA:001 - iPhone Reinstall Script"
echo "======================================"
echo ""

cd "$(dirname "$0")"

# Find connected iPhone
echo "[1/4] Looking for connected iPhone..."
DEVICE_ID=$(xcrun devicectl list devices 2>/dev/null | grep "iPhone" | awk '{print $3}')

if [ -z "$DEVICE_ID" ]; then
    echo "ERROR: No iPhone found. Please connect your iPhone via USB cable."
    exit 1
fi

echo "      Found device: $DEVICE_ID"
echo ""

# Check if archive exists, if not build it
if [ ! -d "build/AA001.xcarchive" ]; then
    echo "[2/4] Building app (first time)..."
    npx expo export --platform ios
    xcodebuild -workspace ios/AA001.xcworkspace -scheme AA001 -configuration Release -destination 'generic/platform=iOS' -archivePath build/AA001.xcarchive archive -quiet
else
    echo "[2/4] Using existing build..."
fi
echo ""

# Install on iPhone
echo "[3/4] Installing app on iPhone..."
xcrun devicectl device install app --device "$DEVICE_ID" build/AA001.xcarchive/Products/Applications/AA001.app 2>&1

echo ""
echo "[4/4] Done!"
echo ""
echo "======================================"
echo "  App installed successfully!"
echo "  Valid for 7 days."
echo "======================================"
