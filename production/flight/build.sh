#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
here=$PWD
work=$(mktemp -d)
cp -r ../../web/. "$work/"
cp *.py *.cpp portrait.sh "$work/"
cd "$work"
sed -i '/^function architect()/,$d' app.js
cat "$here/export.js" >> app.js
python extract.py
g++ -O3 -march=native -ffast-math -fopenmp fp.cpp -l:libembree4.so.4 -o fp
python music.py
bash portrait.sh
cp darshan.mp4 "$here/../../web/darshan.mp4"
echo "Flight exported. Intermediates in $work"
