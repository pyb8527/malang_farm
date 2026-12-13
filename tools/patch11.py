# -*- coding: utf-8 -*-
# v6.1 마을 재배치: 격자에 맞춘 반듯한 길 · 건물 줄 맞춤 · 사각 광장
import sys, re
f = sys.argv[1]
s = open(f, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'patch11: expected {cnt} got {n}: {old[:70]}')
    s = s.replace(old, new)

def rex(pat, new, cnt=1):
    global s
    s2, n = re.subn(pat, lambda m: new, s)
    if n != cnt:
        raise SystemExit(f'patch11: regex expected {cnt} got {n}: {pat[:70]}')
    s = s2

# ---------- 건물 자리 (모두 정해진 줄에 맞춤) ----------
# 북쪽 줄(바닥 y≈9.4): 물탱크 · 창고 · 집 A/B   |  중간 줄(바닥 y=19.4): 집 · 뽑기 · 덕배네 · 빵집 · 공방 · 열기구
# 남쪽 숲 줄(바닥 y=30.4)   |   동쪽 언덕: 위 줄 9.6 · 아래 줄 19.2
rep("const NB={mill:{x:47.6,y:7.8,r:1.8},gh:{x:50.2,y:18.8,r:2},shop:{x:56.2,y:8.6,r:1.9},fount:{x:56.6,y:17.4,r:1.6},bee:{x:7.4,y:30.4,r:1.4},annex:{x:21.6,y:31,r:1.9},clock:{x:38.4,y:30.6,r:1.4}};",
    "const NB={mill:{x:47.6,y:9.6,r:1.8},gh:{x:54.2,y:19.2,r:2},shop:{x:55.4,y:9.6,r:1.9},fount:{x:50.6,y:16.9,r:1.6},bee:{x:8.2,y:30.2,r:1.4},annex:{x:18.8,y:30.4,r:1.9},clock:{x:36.6,y:30.6,r:1.4}};")
rep("lab:[46.2,10.2]", "lab:[51.4,10.6]")
rep("lab:[25.5,27.6]", "lab:[13.6,28.4]")
for k, old, new in [
    ('workshop', "workshop:{x:20.6,y:21.4,", "workshop:{x:31.6,y:19.4,"),
    ('house4', "house4:{x:7.4,y:22.6,", "house4:{x:17.4,y:19.4,"),
    ('dock', "dock:{x:14.2,y:24.4,", "dock:{x:16.2,y:24.4,"),
    ('house5', "house5:{x:46.8,y:16.6,", "house5:{x:46.6,y:19.2,"),
    ('house6', "house6:{x:30.8,y:30.9,", "house6:{x:26.4,y:30.4,"),
    ('house7', "house7:{x:47.4,y:30.4,", "house7:{x:45.6,y:30.4,"),
    ('balloon', "balloon:{x:40.2,y:21.2,", "balloon:{x:38.2,y:19.6,"),
]:
    rep(old, new)

rep("const P={CHG:{x:8.2,y:13.6},TANK:{x:7.6,y:8.6},POND:{x:3.8,y:7.6},HOME:{x:11,y:19},GACHA:{x:15.2,y:18.8},\n  SHED:{x:24.4,y:7.8},SHIP:{x:22.2,y:8.6},BOARD:{x:28.6,y:10.6},A:{x:31.6,y:7.8},B:{x:36.4,y:8.6},C:{x:32.2,y:17.4},EXIT:{x:62.5,y:12.4}};",
    "const P={CHG:{x:7.4,y:13.3},TANK:{x:8.6,y:8.7},POND:{x:4.2,y:7.4},HOME:{x:7.6,y:19.4},GACHA:{x:12.9,y:19.3},\n  SHED:{x:25,y:9.3},SHIP:{x:27.9,y:9.7},BOARD:{x:33.9,y:11.9},A:{x:31.2,y:9.4},B:{x:36.6,y:9.4},C:{x:25.6,y:19.4},EXIT:{x:62.5,y:12.5}};")
rep("const SPOT={tank:{x:8.8,y:9.6},shed:{x:23.6,y:9},queue:{x:10.4,y:15},home:{x:12.4,y:19.6},board:{x:29.2,y:11.6}};",
    "const SPOT={tank:{x:10.2,y:9.8},shed:{x:25,y:10.4},queue:{x:11,y:15.4},home:{x:10.4,y:20.1},board:{x:34.6,y:12.9}};")
rex(r"const ROUTE=\[[^\n]*\];",
    "const ROUTE=[{x:25,y:12.5},{x:30,y:12.5},{x:36,y:12.5},{x:42,y:12.5},{x:48,y:12.5},{x:54,y:12.5},{x:59,y:12.5},{x:62.6,y:12.5}];")

# ---------- 길: 가로 · 세로로만 (모서리는 둥글게) ----------
rex(r"const PATHS=\[[\s\S]*?\]\]\];",
    "const PATHS=[\n"
    " [[22.4,12.5],[64,12.5]],\n"                 # 큰길 (동서)
    " [[22.4,12.5],[22.4,31.5]],\n"               # 농장길 → 남쪽 다리 → 숲
    " [[5.4,20.6],[40.4,20.6]],\n"                # 아랫길 (집 · 공방 앞)
    " [[11,9.8],[11,20.6]],\n"                    # 농장 마당 길
    " [[8.4,9.8],[11,9.8]],[[5.6,14.1],[11,14.1]],[[11,11.4],[13.4,11.4]],\n"  # 물탱크 · 충전소 앞 · 밭 입구
    " [[25,10],[25,12.5]],\n"                     # 창고 앞
    " [[16.2,20.6],[16.2,23.7]],\n"               # 낚시터
    " [[47.6,10],[47.6,12.5]],[[55.4,10],[55.4,12.5]],\n"
    " [[50.6,12.5],[50.6,20.4]],[[44.6,20.4],[56.8,20.4]],\n"  # 동쪽 언덕
    " [[4.6,31.5],[50.6,31.5]]];\n"               # 숲길
    "const PLAZAS=[{x0:28.4,y0:10.4,x1:39.4,y1:14.6},{cx:50.6,cy:16.5,r:2.1}];")

rex(r"const KEEP=\[[^\n]*\];",
    "const KEEP=[...Object.values(NB2).map(n=>[n.x,n.y-1,n.r+1.3]),...Object.values(NB).map(n=>[n.x,n.y-.9,n.r+1.4]),[FX+3,FY+3,5.6],[P.CHG.x,P.CHG.y-.8,2.6],[P.TANK.x,P.TANK.y-.8,1.8],[P.POND.x,P.POND.y,3.4],[P.HOME.x,P.HOME.y-1,2.6],[P.GACHA.x,P.GACHA.y-.6,1.4],[P.SHED.x,P.SHED.y-1,2.4],[P.SHIP.x,P.SHIP.y,1.2],[P.A.x,P.A.y-1,2.6],[P.B.x,P.B.y-1,2.6],[P.C.x,P.C.y-1,2.6],[REG.east.lab[0],REG.east.lab[1],1.8],[REG.south.lab[0],REG.south.lab[1],1.6],[40.5,11,1],...Array.from({length:32},(_,i)=>[4.6+i*1.5,32.2,1.25]),"
    "...PLAZAS.flatMap(q=>q.r?[[q.cx,q.cy,q.r+.6]]:Array.from({length:Math.ceil((q.x1-q.x0)/1.5)+1},(_,i)=>[[Math.min(q.x1,q.x0+i*1.5),q.y0,1.2],[Math.min(q.x1,q.x0+i*1.5),(q.y0+q.y1)/2,2.4],[Math.min(q.x1,q.x0+i*1.5),q.y1,1.2]]).flat())];")
rep("const BRIDGES=[{x:43.15,y:12.4,dir:'h',len:3.6},{x:25.65,y:25.45,dir:'v',len:3.2}];",
    "const BRIDGES=[{x:43.15,y:12.5,dir:'h',len:3.6},{x:22.4,y:25.2,dir:'v',len:3.2}];")

# ---------- 나무 군락 · 과수원 · 홀로 선 나무 ----------
rep("const GROVES=[[19.5,3.8,7],[2.8,18,6],[6.5,22.8,8],[16.5,23.2,6],[36.5,21.6,7],[39.6,4.2,6],[30.6,22.8,5],[20.4,16.8,3],[40.2,15.6,4]];",
    "const GROVES=[[18,4.4,7],[2.6,16.4,4],[6,23.4,6],[29.6,23.4,6],[36.4,23.2,5],[40,5.4,6],[33.6,5,4],[40.6,16.4,3],[19.6,23.4,3]];")
rep("for(const [x,y] of[[17.6,10],[33.8,14.6],[24,17],[5,15.6],[48.6,3.6]])put(x,y,'round',rnd()<.3);",
    "for(const [x,y] of[[27.2,16.2],[20.2,16.4],[40.6,9.4],[44.8,15.8],[56.8,15.6],[48.6,4.2]])put(x,y,'round',rnd()<.3);")
rep("for(const [cx,cy,n] of[[59,14,5],[46.4,16,4],[53.5,13.8,3]])", "for(const [cx,cy,n] of[[58.8,15,4],[45,15.6,2],[57.6,6.4,3]])")

# ---------- 가로등: 광장 네 모서리 + 길 모퉁이 ----------
rep("const LAMPS=[[15,16.3],[20.4,16],[24.7,13],[27.3,10.6],[33,12.95],[37,11.2],[40.4,13.25],[11.8,13.8]];",
    "const LAMPS=[[28.9,11.1],[38.9,11.1],[28.9,14.4],[38.9,14.4],[11.9,13.5],[21.6,19.9],[23.2,13.5],[14.9,21.5],[49.8,13.5],[23.2,27.2]];")

# 밭 아래 옛 길 조각 제거
rex(r"  \{const gx=Math\.round\(\(FX\+N/2\)\*16\).*?\}\n", "")
# 집 앞 울타리 (옛 자리) → 집 마당 왼쪽
rep("{const y=20*TS;add(y,()=>{picket(7.6*TS,10.3*TS,y)})}", "{const y=19.9*TS;add(y,()=>{picket(4.8*TS,6.2*TS,y)})}")

# 광장 소품 (꽃밭 · 벤치)
rep("function mapObjects(add,t){", "const PLAZA_PROPS=[['flowerbed',30.3,11.6],['flowerbed',37.5,11.6],['bench',31.4,14.3],['bench',36.4,14.3],['tulips',29.4,14.2],['tulips',38.4,14.2]];\nfunction mapObjects(add,t){\n  if(typeof pxHas==='function')for(const [n,x,y] of PLAZA_PROPS)if(pxHas('deco:'+n))add(y*TS,()=>{ctx.save();ctx.translate(x*TS,y*TS);pxAt(ctx,'deco:'+n);ctx.restore()});")
open(f, 'w', encoding='utf-8').write(s)
print('patch11 ok')
