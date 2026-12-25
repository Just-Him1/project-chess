#!/bin/bash
# Builds "Project CHESS.app" from this repo. No Xcode needed.
#   bash packaging/build_app.sh           builds dist/Project CHESS.app
#   bash packaging/build_app.sh --zip     also writes dist/ProjectCHESS-Mac-<version>.zip
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="$(sed -n 's:.*CFBundleShortVersionString</key><string>\(.*\)</string>.*:\1:p' packaging/Info.plist)"
APP="dist/Project CHESS.app"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp packaging/Info.plist "$APP/Contents/Info.plist"
cp packaging/ProjectCHESS "$APP/Contents/MacOS/ProjectCHESS"
cp packaging/AppIcon.icns index.html "$APP/Contents/Resources/"
chmod -R u=rwX,go=rX "$APP"   # any user on the Mac can run it
chmod 755 "$APP/Contents/MacOS/ProjectCHESS"
echo "Built $APP (version $VERSION)"
if [ "${1:-}" = "--zip" ]; then
  ZIP="ProjectCHESS-Mac-$VERSION.zip"
  rm -f "dist/$ZIP"
  (cd dist && zip -qryX "$ZIP" "Project CHESS.app")
  echo "Wrote dist/$ZIP"
fi
