# -*- coding: utf-8 -*-
# 패치 8: v5 "사계절 마을" — 작물 · 공방(가공) · 주문 · 낚시 · 계절/축제 · 주민 · 스토리 · 도감 · 업적
import sys, os, re, json
P = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
s = open(P, encoding='utf-8').read()
def rd(n): return open(os.path.join(HERE, n), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit(f'[patch8] expected {cnt} got {n}: {old[:100]!r}')
    s = s.replace(old, new)
DATA2, CONTENT2, SKIN2 = rd('data2.js'), rd('content2.js'), rd('skin2.css')
ART2 = open(os.environ['ART2'], encoding='utf-8').read() if os.environ.get('ART2') else rd('art2.js')

# ---------- 코드 삽입: content.js 바로 뒤 ----------
rep("/* ===================================================================\n   캔버스 기본", DATA2 + "\n" + ART2 + "\n" + CONTENT2 + "\n/* ===================================================================\n   캔버스 기본")

# ---------- 경제: 계절 보너스 ----------
rep("const price=id=>Math.max(1,Math.round(CB[id].p*G.mult[id]*sellMul()));", "const price=id=>Math.max(1,Math.round(CB[id].p*G.mult[id]*sellMul()*cropSellMul(id)));")
rep("c.g=Math.min(1,c.g+dt*growMul()/CB[c.id].t)", "c.g=Math.min(1,c.g+dt*growMul()*cropGrowMul(c.id)/CB[c.id].t)")

# ---------- 주민 ----------
rep("const residents=()=>['gran',...(G.built.house2?['kid']:[]),...(G.built.house3?['baker']:[])];",
    "const residents=()=>['gran',...(G.built.house2?['kid']:[]),...(G.built.house3?['baker']:[]),...Object.keys(RES2).filter(k=>G.built[RES2[k].house])];")
rep("spawnPerson('gran');if(G.built.house2)spawnPerson('kid');if(G.built.house3)spawnPerson('baker');",
    "spawnPerson('gran');if(G.built.house2)spawnPerson('kid');if(G.built.house3)spawnPerson('baker');residents().forEach(spawnPerson);")
rep("function siteInfo(id){const s=BB[id].site;if(NB[s])return NB[s];", "function siteInfo(id){const s=BB[id].site;if(NB[s])return NB[s];if(NB2[s])return NB2[s];")

# ---------- 사연: 가공품 · 물고기도 부탁 ----------
rep("const gives=R0.give.filter(([id])=>CB[id].lv<=G.lv);", "const gives=R0.give.filter(([id])=>itemOK(id));")
rep("coins:Math.round(CB[id].p*q*1.6+10),xp:4+CB[id].xp*q", "coins:Math.round(itemBase(id)*q*1.6+10),xp:4+itemXp(id)*q")
rep("(G.store[id]||0)>=n", "have(id)>=n", 2)
rep("for(const [id,n] of Object.entries(q.items)){G.store[id]-=n;if(!G.store[id])delete G.store[id]}", "for(const [id,n] of Object.entries(q.items))takeIt(id,n);")
rep("${CB[id].n} ${G.store[id]||0}/${n}", "${itemN(id)} ${have(id)}/${n}", 2)
# give 사연 수량: 가공품 · 물고기는 1~2개
rep("const q=n+(G.lv>4?1:0);req={type:'give'", "const q=CB[id]?n+(G.lv>4?1:0):n;req={type:'give'")

# ---------- 창 ----------
rep("modal!=='gacha'&&modal!=='bot'", "modal!=='gacha'&&modal!=='fish'&&modal!=='bot'")
rep("['team','bot','bag','gacha','build','missions'].includes(m)", "['team','bot','bag','gacha','build','missions','craft','dex','fish'].includes(m)")
rep("{g:'gacha',r:'team',i:'bag',b:'build',m:'market',q:'story'}", "{g:'gacha',r:'team',i:'bag',b:'build',m:'market',q:'story',c:'craft',k:'dex'}")

# ---------- 꾸미기 상점: 축제 · 선물 꾸미기는 구매 불가, 가진 것만 표시 ----------
rep("+DECO.map(d=>{const lk=G.lv<d.lv,inv=G.decoInv[d.id]||0;", "+DECO.filter(d=>!d.src||G.decoInv[d.id]||G.deco.some(x=>x.id===d.id)).map(d=>{const lk=G.lv<d.lv,inv=G.decoInv[d.id]||0;")
rep("<button class=\"btn ${G.coins>=d.c?'gold':'gray'} sm\" data-dbuy=\"${d.id}\" ${G.coins>=d.c?'':'disabled'}>${ICON.coin}${d.c}</button>",
    "${d.src?`<span class=\"dsrc\">${d.src==='fest'?'축제 보상':'주민 선물'}</span>`:`<button class=\"btn ${G.coins>=d.c?'gold':'gray'} sm\" data-dbuy=\"${d.id}\" ${G.coins>=d.c?'':'disabled'}>${ICON.coin}${d.c.toLocaleString()}</button>`}")

# ---------- HUD 날짜: 계절 ----------
rep("$('day').textContent=`${G.day}일차${G.rain>0?' 🌧':''}`;", "$('day').textContent=`${SEASONS[season()].n} ${sDay()}일${isFest()?' 🎉':''}${G.rain>0?' 🌧':''}`;")

# ---------- 월드: 자리 · 길 · 나무 비우기 ----------
rep("EXIT:{x:62.5,y:12.4}};", "EXIT:{x:62.5,y:12.4}};\nObject.assign(P,Object.fromEntries(Object.entries(NB2).map(([k,v])=>[k,{x:v.x,y:v.y}])));")
rep("const KEEP=[", "const KEEP=[...Object.values(NB2).map(n=>[n.x,n.y-1,n.r+1.3]),")
rep("const PATHS=[\n", "const PATHS=[\n [[26.9,18.6],[24.2,20.2],[21.6,21.7]],[[13.4,19.3],[11,21.2],[8.8,22.6],[7.6,22.9]],[[11,21.2],[13.1,23.1],[14.2,23.8]],[[48,12.4],[47.4,14.6],[46.9,16.9]],[[29.5,27.2],[30.4,29],[30.8,31.2]],[[38.4,30.8],[43,30.4],[47.4,30.7]],[[38,12.2],[39.4,16],[40.2,21.5]],\n")

# ---------- 계절 연출 (기존 꽃잎을 계절별로) ----------
m = re.search(r"if\(SET\.q!=='low'&&di\.night<\.6&&!G\.rain\)\{const n=SET\.q==='mid'\?10:18,.*?ctx\.globalAlpha=1\}", s)
assert m, 'petals'
s = s[:m.start()] + "seasonFX(t,di);" + s[m.end():]

# ---------- 메뉴: 공방 ----------
LUC = os.path.join(HERE, 'vendor', 'lucide')
def luc(n):
    t = open(os.path.join(LUC, n + '.svg'), encoding='utf-8').read()
    t = t[t.index('>', t.index('<svg')) + 1:t.rindex('</svg>')]
    return re.sub(r'\s+', ' ', t).strip()
m = re.search(r'(<button class="mb" data-m="build".*?</button>)', s)
assert m, 'menu build'
s = s[:m.end()] + f'\n  <button class="mb" data-m="craft" title="공방 (C)"><span class="tile t-orange"><svg class="li" viewBox="0 0 24 24" aria-hidden="true">{luc("cooking-pot")}</svg></span><em>공방</em><span class="dot"></span></button>' + s[m.end():]

# ---------- 아이콘 보충 ----------
i = s.index('const LI={'); j = s.index('};', i)
have = set(json.loads(s[i + 9:j + 1]).keys())
names = set(n for n in re.findall(r"'([a-z][a-z0-9-]*)'", DATA2 + CONTENT2 + ART2) if os.path.exists(os.path.join(LUC, n + '.svg'))) - have
s = s[:j + 2] + 'Object.assign(LI,' + json.dumps({n: luc(n) for n in sorted(names)}, ensure_ascii=False) + ');' + s[j + 2:]

# ---------- CSS ----------
k = s.rindex('</style>')
s = s[:k] + SKIN2 + '\n' + s[k:]
open(P, 'w', encoding='utf-8').write(s); print('patch8 ok', len(names), 'icons')
