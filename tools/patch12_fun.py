# -*- coding: utf-8 -*-
# v9 놀이: 픽셀 아트 팩(pixel/art_fun.js) + 새 아이콘을 메인 스크립트 끝에 넣음
# (patch12.py 가 v8/*.js 를 같은 자리 앞에 넣으므로, 이 코드는 v8 모듈보다 먼저 실행됨)
import sys, os, re, json
f = sys.argv[1]
s = open(f, encoding='utf-8').read()
HERE = os.path.dirname(os.path.abspath(__file__))

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'patch12_fun: expected {cnt} got {n}: {old[:80]}')
    s = s.replace(old, new)

LUC = os.path.join(HERE, 'vendor', 'lucide')
def luc(n):
    t = open(os.path.join(LUC, n + '.svg'), encoding='utf-8').read()
    t = t[t.index('>', t.index('<svg')) + 1:t.rindex('</svg>')]
    return re.sub(r'\s+', ' ', t).strip()

icons = ['bug', 'mailbox', 'calendar-check', 'image', 'download', 'trophy', 'mail', 'book-marked', 'flower-2', 'hand-heart', 'clipboard-list', 'fish', 'cooking-pot', 'rotate-ccw', 'shopping-basket']
icons = [n for n in icons if os.path.exists(os.path.join(LUC, n + '.svg'))]
art = open(os.path.join(HERE, 'pixel', 'art_fun.js'), encoding='utf-8').read()
code = ('\n/* ==== v9 놀이 아이콘 · 픽셀 아트 ==== */\n'
        + '(function(o){for(var k in o)if(!LI[k])LI[k]=o[k]})(' + json.dumps({n: luc(n) for n in icons}, ensure_ascii=False) + ');\n'
        + art + '\n')
rep('</script>', code + '</script>')
open(f, 'w', encoding='utf-8').write(s)
print('patch12_fun ok ·', len(icons), 'icons')
