#!/usr/bin/env bash
# Build the signed Android app (تيّار · Tayyar, D-031) from the current web build.
#
# Usage: scripts/build-apk.sh            → prints the path of the signed APK on its last line
# Needs: ANDROID_HOME (Android SDK with platform 35 + build-tools 35), JDK 21, and the release key:
#        TAYYAR_KEYSTORE_PROPS=/path/to/keystore.properties  (storeFile, storePassword, keyAlias, keyPassword)
# The key is NOT in the repository. Every update must be signed with the same key, or phones refuse to update.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
: "${ANDROID_HOME:?set ANDROID_HOME to the Android SDK}"
: "${TAYYAR_KEYSTORE_PROPS:?set TAYYAR_KEYSTORE_PROPS to the release keystore.properties}"
[ -f "$TAYYAR_KEYSTORE_PROPS" ] || { echo "No keystore properties at $TAYYAR_KEYSTORE_PROPS" >&2; exit 1; }
cd "$here"
[ -f dist/index.html ] || npx vite build
npx cap sync android >/dev/null
(cd android && ./gradlew assembleRelease -q)
apk="$here/android/app/build/outputs/apk/release/app-release.apk"
"$ANDROID_HOME"/build-tools/35.0.0/apksigner verify "$apk" >/dev/null
echo "$apk"
