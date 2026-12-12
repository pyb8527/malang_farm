# -*- coding: utf-8 -*-
# 패치 7: UI 스킨 v3 "우편 스토리북" (skin.css) — 마지막 스타일로 덧씌움
import sys, os
P=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__))
s=open(P,encoding='utf-8').read()
SKIN=open(os.path.join(HERE,'skin.css'),encoding='utf-8').read()
i=s.find('</style>')
if i<0 or s.count('</style>')!=1: raise SystemExit('[patch7] </style> not unique')
s=s[:i]+SKIN+'\n'+s[i:]
open(P,'w',encoding='utf-8').write(s);print('patch7 ok')
