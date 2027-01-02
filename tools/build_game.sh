#!/bin/sh
# Build the game into ./index.html and ./version.txt (works on Windows, Git Bash). Run from the repo root:
#   sh tools/build_game.sh <path to esbuild>
# esbuild: npm package @esbuild/win32-x64 (package/esbuild.exe), or the esbuild of your platform.
set -e
abs() { (cd "$1" && { pwd -W 2>/dev/null || pwd; }); }
ES=$(abs "$(dirname "$1")")/$(basename "$1")
R=$(abs .); B=$(mktemp -d); mkdir -p "$B/out"; cp -r "$R/src" "$R/tools" "$B/"
B=$(abs "$B")
python -X utf8 "$B/tools/run_build.py" "$B/src" "$ES" "$B/tools/build.py" "$B/out"
python -I -X utf8 - "$B/out" "$R" <<'PY'
import sys
out, repo = sys.argv[1:3]
s = open(out + '/NghichMenh-test.html', encoding='utf-8', newline='').read()
t = '<title>Nghịch Mệnh, nháp pixel</title>'; assert s.count(t) == 1
open(repo + '/index.html', 'w', encoding='utf-8', newline='').write(s.replace(t, '<title>NGHỊCH</title>'))
open(repo + '/version.txt', 'w', encoding='utf-8', newline='').write(open(out + '/version.txt', encoding='utf-8').read())
PY
mkdir -p "$R/audio" && cp "$R"/src/audio/*.mp3 "$R/audio/"
mkdir -p "$R/img/quai" && cp "$R"/src/img/quai/*.webp "$R/img/quai/"
mkdir -p "$R/img/tranh" && cp -r "$R"/src/img/tranh/. "$R/img/tranh/"
mkdir -p "$R/img/fxk" && cp -r "$R"/src/img/fxk/. "$R/img/fxk/"
cat version.txt; echo
