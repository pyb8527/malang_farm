#!/bin/sh
# 원본 → 패치 → www/index.html
set -e
cd "$(dirname "$0")"
T=$(mktemp)
O=${OUT:-../www/index.html}
python3 patch1.py original-2d.html "$T"
python3 patch2.py "$T" "$O" theme.css ui.js sys.js inv.js
python3 patch3.py "$O"
python3 patch4.py "$O"
python3 patch5.py "$O"
python3 patch6.py "$O"
python3 patch7.py "$O"
python3 patch8.py "$O"
python3 patch9.py "$O"
python3 patch10.py "$O"
python3 patch11.py "$O"
for p in patch12_*.py; do if [ -f "$p" ]; then python3 "$p" "$O"; fi; done
python3 patch13_world.py "$O"
python3 patch12.py "$O"
rm -f "$T"
node -e "const s=require('fs').readFileSync(process.argv[1],'utf8');new Function(s.match(/<script>([\s\S]*)<\/script>/)[1]);console.log('build ok')" "$O"
