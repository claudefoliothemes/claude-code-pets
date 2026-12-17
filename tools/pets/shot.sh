#!/bin/sh
# sh tools/pets/shot.sh <pet,pet> <out.png> <width,height> [size] [light]: a sheet of pets as a picture
cd "$(dirname "$0")" || exit 1
T=$(mktemp -d)
node sheets.mjs "$(cygpath -w "$T/s.html")" "${4:-118}" "$1" $5
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$(cygpath -w "$T/c")" --window-size="$3" --screenshot="$(cygpath -w "$2")" "file:///$(cygpath -m "$T/s.html")" 2>/dev/null
rm -rf "$T" 2>/dev/null
ls -la "$2" | awk '{print $5, $9}'
