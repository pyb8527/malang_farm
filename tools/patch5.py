# -*- coding: utf-8 -*-
# 패치 5: 건물 아트 v2 (art.js) — 같은 이름 함수 선언을 뒤에 두어 덮어씀
import sys, os
P=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__))
s=open(P,encoding='utf-8').read()
def rep(o,n,c=1):
    global s
    k=s.count(o)
    if k!=c: raise SystemExit(f'[patch5] expected {c} got {k}: {o[:90]!r}')
    s=s.replace(o,n)
ART=open(os.path.join(HERE,'art.js'),encoding='utf-8').read()
rep("function drawScaffold(",ART+"\nfunction drawScaffold(")
# 출하 상자 스프라이트
import re
m=re.search(r"add\(P\.SHIP\.y\*TS,\(\)=>\{ctx\.save\(\);ctx\.translate\(P\.SHIP\.x\*TS,P\.SHIP\.y\*TS\);.*?ctx\.restore\(\)\}\);",s)
assert m,'ship'
s=s[:m.start()]+"add(P.SHIP.y*TS,()=>blit(SPR.ship,P.SHIP.x*TS,P.SHIP.y*TS));"+s[m.end():]
# 옛 맵 끝 빨간 기둥 제거
m=re.search(r"\{const ax=43\*TS,ay=12\.4\*TS;add\(ay-30,\(\)=>\{.*?\}\);\n",s)
assert m,'gate'
s=s[:m.start()]+"{"+s[m.end():]
# 가로등: 주철 기둥 + 유리 등
m=re.search(r"if\(G\.built\.lamps\)for\(const \[x,y\] of LAMPS\)add\(y\*TS,\(\)=>\{ctx\.save\(\);.*?ctx\.restore\(\)\}\);",s)
assert m,'lamps'
s=s[:m.start()]+"if(G.built.lamps)for(const [x,y] of LAMPS)add(y*TS,()=>{ctx.save();ctx.translate(x*TS,y*TS);drawLampPost(ctx,di.night>.3);ctx.restore()});"+s[m.end():]
rep("ctx.fillText('NEW!',P.GACHA.x*TS,P.GACHA.y*TS-118","ctx.fillText('NEW!',P.GACHA.x*TS,P.GACHA.y*TS-130")
open(P,'w',encoding='utf-8').write(s);print('patch5 ok')
