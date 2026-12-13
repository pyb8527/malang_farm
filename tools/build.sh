#!/bin/sh
# 원본 → 패치 → www/index.html
set -e
cd "$(dirname "$0")"
T=$(mktemp)
python3 patch1.py original-2d.html "$T"
python3 patch2.py "$T" ../www/index.html theme.css ui.js sys.js inv.js
python3 patch3.py ../www/index.html
python3 patch4.py ../www/index.html
python3 patch5.py ../www/index.html
python3 patch6.py ../www/index.html
python3 patch7.py ../www/index.html
python3 patch8.py ../www/index.html
python3 patch9.py ../www/index.html
python3 patch10.py ../www/index.html
rm -f "$T"
node -e "const s=require('fs').readFileSync('../www/index.html','utf8');new Function(s.match(/<script>([\s\S]*)<\/script>/)[1]);console.log('build ok')"
