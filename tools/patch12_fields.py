# -*- coding: utf-8 -*-
# v8 여러 밭: 타일 좌표 · 잠금 · 로봇 타일 고르기 · 심기 · 탭 · 그리기 · 비/성장 반복을 76칸(밭 3개)으로
# 함수 본체는 tools/v8/fields.js (fld* 함수 선언문 — 호이스팅으로 먼저 호출돼도 됨)
import sys, re
f = sys.argv[1]
s = open(f, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'patch12_fields: expected {cnt} got {n}: {old[:70]}')
    s = s.replace(old, new)

def rex(pat, new, cnt=1):
    global s
    s2, n = re.subn(pat, lambda m: new, s)
    if n != cnt:
        raise SystemExit(f'patch12_fields: regex expected {cnt} got {n}: {pat[:70]}')
    s = s2

# 1. 타일 좌표 · 잠금 · 예약 배열
rep("const tileC=i=>({x:FX+(i%6)+.5,y:FY+Math.floor(i/6)+.5});", "const tileC=i=>fldTileC(i);")
rep("const unlocked=i=>(i%6)<G.N&&Math.floor(i/6)<G.N;", "const unlocked=i=>fldUnlocked(i);")
rep("const resv=new Array(36).fill(null);", "const resv=new Array(fldNT()).fill(null);")

# 2. 로봇 타일 고르기: 모든 밭 + 담당 밭만 · pred 에 타일 번호도 넘김
rep("function nearestTile(W,pred){let best=-1,bd=1e9;for(let i=0;i<36;i++){if(!unlocked(i)||resv[i]&&resv[i]!==W.k||!pred(G.tiles[i]))continue;",
    "function nearestTile(W,pred){let best=-1,bd=1e9;const FB=fldBotFields(W.k);for(let i=0;i<G.tiles.length;i++){if(!unlocked(i)||resv[i]&&resv[i]!==W.k||!FB.includes(fldOf(i))||!pred(G.tiles[i],i))continue;")
rep("const freeRes=W=>{for(let i=0;i<36;i++)if(resv[i]===W.k)resv[i]=null};",
    "const freeRes=W=>{for(let i=0;i<resv.length;i++)if(resv[i]===W.k)resv[i]=null};")

# 3. 씨앗 심기 로봇: 밭마다 작물
rep("""    const c=CB[G.sel];
    if(G.lv<c.lv||G.coins<c.cost){W.status='씨앗 살 돈이 부족해요';idleNear(W);return}
    const i=nearestTile(W,g=>!g.c);""",
    """    const i=nearestTile(W,(g,i)=>!g.c&&fieldAutoSeed(fldOf(i))&&fldCanSeed(i)),c=CB[fldSel(i<0?fldBotFields(W.k)[0]:fldOf(i))];
    if(i<0&&nearestTile(W,(g,i)=>!g.c&&fieldAutoSeed(fldOf(i)))>=0){W.status='씨앗 살 돈이 부족해요';idleNear(W);return}
    if(i<0&&fldHelp(W))return;""")

# 4. 심기: 그 밭의 작물
rep("const c=CB[G.sel],g=G.tiles[i];if(g.c||!unlocked(i))return false;",
    "const c=CB[fldSel(fldOf(i))],g=G.tiles[i];if(!g||g.c||!unlocked(i))return false;")

# 4b. 작물은 코인으로 사서 해금 (레벨은 살 수 있는 최소 조건)
rep("if(G.lv<c.lv){if(!W)banner('🔒 아직 못 심어요',`${c.n}은 Lv ${c.lv}부터`);return false}",
    "if(!fldOwn(c.id)){if(!W)banner('🔒 아직 못 심어요',`${c.n} 씨앗을 먼저 사요`);return false}")
rep("CROPS.filter(c=>c.lv===G.lv).forEach(c=>un.push(`${c.n} 씨앗`));",
    "CROPS.filter(c=>c.lv===G.lv&&!fldOwn(c.id)).forEach(c=>un.push(`${c.n} 씨앗 구매 가능`));")
rep("const nx=CROPS.findIndex(x=>x.lv>G.lv);", "const nx=CROPS.findIndex(x=>!fldOwn(x.id));")
rep("{const lk=G.lv<c.lv;if(lk&&i!==nx)return'';", "{const lk=!fldOwn(c.id);if(lk&&i!==nx)return'';")
rep('data-lv="Lv${c.lv}"><span class="k">${i+1}</span><img src="${TH.crop[c.id]}" alt=""><span class="pr">${c.cost}💰</span>',
    'data-lv="${G.lv<c.lv?\'Lv\'+c.lv:\'구매\'}"><span class="k">${i+1}</span><img src="${TH.crop[c.id]}" alt=""><span class="pr">${lk?fldShort(fldPrice(c.id)):c.cost+\'💰\'}</span>')
rep("if(G.lv<c.lv){banner(`🔒 ${c.n}`,`Lv ${c.lv}에 열려요`,1.6);return}G.sel=c.id;renderHotbar();",
    "if(!fldOwn(c.id)){fldBuyAsk(c.id);return}G.sel=c.id;renderHotbar();")
rep("if(G.lv>=c.lv){G.sel=c.id;renderHotbar()}", "if(fldOwn(c.id)){G.sel=c.id;renderHotbar()}")

# 5. 건설 자리
rep("if(s==='field')return{x:FX+G.N+.9,y:FY+G.N+.9,r:.8};",
    "if(s==='field')return{x:FX+G.N+.9,y:FY+G.N+.9,r:.8};if(s==='field2'||s==='field3')return fldSite(s);")

# 6. 탭: 모든 밭 + 표지판
rep("""const tx=Math.floor(w.x-FX),ty=Math.floor(w.y-FY);
  if(tx>=0&&tx<6&&ty>=0&&ty<6){const i=ty*6+tx;if(unlocked(i)){""",
    """if(fldTapSign(w))return;const i=fldHit(w.x,w.y);
  if(i>=0){if(unlocked(i)){fldPick(fldOf(i));""")

# 7. 나무가 2·3번 밭 자리를 비움
rep("[FX+3,FY+3,5.6],", "[FX+3,FY+3,5.6],...fldKeep(),")

# 8. 그리기: 2·3번 밭 + 표지판 · 작물은 76칸 모두
rep("fence(L,T,L,B);fence(Rr,T,Rr,B);", "fence(L,T,L,B);fence(Rr,T,Rr,B);fldDraw(add,fence,t);")
rep("for(let i=0;i<36;i++){const g=G.tiles[i];if(!g.c||!unlocked(i))continue;const p=tileC(i),st=stageOf(g.c);",
    "for(let i=0;i<G.tiles.length;i++){const g=G.tiles[i];if(!g.c||!unlocked(i))continue;const p=tileC(i),st=stageOf(g.c);")

# 10. 픽셀 바닥의 세로 다리: 길이가 홀수(51px)면 -L2/2 가 .5 라서 배열 색인이 반 줄(W/2) 밀림
#     → 남쪽 다리(22.4,25.2)가 강 위가 아니라 3번 밭 자리(53.4,25.2)에 그려지던 버그. 길이를 짝수로.
rep("L2 = Math.round(Bd.len * T), Wd = 20;", "L2 = Math.round(Bd.len * T / 2) * 2, Wd = 20;")

# 9. 비 · 성장 반복
rep("for(let i=0;i<36;i++){const g=G.tiles[i];if(g.c&&g.c.g<1&&unlocked(i))g.c.w=WET}",
    "for(let i=0;i<G.tiles.length;i++){const g=G.tiles[i];if(g.c&&g.c.g<1&&unlocked(i))g.c.w=WET}")
rep("for(let i=0;i<36;i++){const g=G.tiles[i];if(g.c){const c=g.c;",
    "for(let i=0;i<G.tiles.length;i++){const g=G.tiles[i];if(g.c){const c=g.c;")

open(f, 'w', encoding='utf-8').write(s)
print('patch12_fields ok')
