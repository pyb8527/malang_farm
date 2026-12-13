# -*- coding: utf-8 -*-
# v8 시스템 모듈: tools/v8/*.js 를 메인 스크립트 끝(</script> 직전)에 넣음 + tools/v8/*.css 를 스타일 끝에 추가
import sys, os, glob
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v8')
js = ''.join(f'\n/* ==== v8/{os.path.basename(p)} ==== */\n' + open(p, encoding='utf-8').read() + '\n' for p in sorted(glob.glob(os.path.join(D, '*.js'))))
css = ''.join(open(p, encoding='utf-8').read() + '\n' for p in sorted(glob.glob(os.path.join(D, '*.css'))))
assert s.count('</script>') == 1 and s.count('</style>') >= 1
s = s.replace('</script>', js + '</script>')
i = s.rfind('</style>'); s = s[:i] + css + s[i:]
open(f, 'w', encoding='utf-8').write(s)
print('patch12 ok ·', len(glob.glob(os.path.join(D, '*.js'))), 'modules')
