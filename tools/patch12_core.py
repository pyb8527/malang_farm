# -*- coding: utf-8 -*-
# v8 코어: 레벨 곡선 · 뽑기권 경제 · 남쪽 개척 공사장 위치
import sys
f = sys.argv[1]
s = open(f, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'patch12_core: expected {cnt} got {n}: {old[:80]}')
    s = s.replace(old, new)

# ---------- 레벨: 갈수록 느리게 ----------
# 예전 10·lv^1.5 → lv5 112 · lv10 411 · lv20 1699 · lv30 4108 (예전 112 · 316 · 894 · 1643)
rep("const need=lv=>Math.round(10*Math.pow(lv,1.5));",
    "const need=lv=>Math.round(10*Math.pow(lv,1.5)*(1+Math.max(0,lv-5)*.06+Math.max(0,lv-15)*.04));")

# ---------- 뽑기권: 귀하게 ----------
# 레벨업: 매 레벨 +2 → 5레벨마다 +3
rep("G.lv++;G.tix+=2;{const lc=50+G.lv*25;G.coins+=lc;if(G.lv%5===0){G.tix+=5;G.gear+=20}}G.gear+=10;",
    "G.lv++;{const lc=50+G.lv*25;G.coins+=lc;if(G.lv%5===0){G.tix+=3;G.gear+=20}}G.gear+=10;")
rep("const un=['🎫 뽑기권 +2 · 🔩 부품 +10'];", "const un=['🔩 부품 +10'];")
rep("if(G.lv%5===0)un.push('🎁 5레벨 보상 🎫+5 🔩+20');", "if(G.lv%5===0)un.push('🎁 5레벨 보상 🎫+3 🔩+20');")
# 목표: 세 번째마다 1장
rep("const goalRw=g=>({c:60+G.lv*35,t:g.i%3===2?2:1});", "const goalRw=g=>({c:60+G.lv*35,t:g.i%3===2?1:0});")
# 일일 미션: 코인만 (조금 더) · 상자 +1
rep("m.cl=1;G.tix+=1;G.coins+=30+G.lv*10;sfx('coin');toast(m.ic,`일일 미션 완료 · ${m.t}`,`🎫+1 · 💰+${30+G.lv*10}`)",
    "m.cl=1;G.coins+=40+G.lv*14;sfx('coin');toast(m.ic,`일일 미션 완료 · ${m.t}`,`💰+${40+G.lv*14}`)")
rep("${ICON.ticket}1 ${ICON.coin}${30+G.lv*10}</button>", "${ICON.coin}${40+G.lv*14}</button>")
rep("G.daily.chest=1;G.tix+=3;G.gear+=15;sfx('ach');toast('gift','오늘의 상자!','🎫+3 · 🔩+15')",
    "G.daily.chest=1;G.tix+=1;G.gear+=15;sfx('ach');toast('gift','오늘의 상자!','🎫+1 · 🔩+15')")
# 분수: 매일 +2 → 없음 / 소원은 25% → 1장
rep("G.tix+=2}newDaily", "}newDaily")
rep("else if(r<.85){G.tix+=2;txt='🎫+2'}", "else if(r<.75){G.tix+=1;txt='🎫+1'}")
# 하늘 배달 +3 → +1
rep("G.tix+=3;G.gear+=20;fx(NB2.balloon.x", "G.tix+=1;G.gear+=20;fx(NB2.balloon.x")
rep("`💰+${c.toLocaleString()} · 🎫+3 · 🔩+20 · 내일 또 와요`", "`💰+${c.toLocaleString()} · 🎫+1 · 🔩+20 · 내일 또 와요`")
# 도감 보상 5/15 → 2/6
rep("{t:5,g:20,c:500+G.lv*50}:{t:15,g:60", "{t:2,g:20,c:500+G.lv*50}:{t:6,g:60")
# 주민 하트 이벤트 2 → 1
rep("else{G.tix+=2}G.cnt.hev", "else{G.tix+=1}G.cnt.hev")
# 축제 주문 5 → 3
rep("tix:5,deco:deco.id", "tix:3,deco:deco.id")
rep("`🎉 축제 주문 완료!`,`💰+${o.c.toLocaleString()} · 🎫+${own?8:5}", "`🎉 축제 주문 완료!`,`💰+${o.c.toLocaleString()} · 🎫+${own?6:3}")

# 스토리 장: 첫 장 3 → 2, 나머지 2 → 1
rep("const tx=s.id==='c0'?3:2;", "const tx=s.id==='c0'?2:1;")

# ---------- 남쪽 개척 공사장: 새 다리 자리 ----------
rep("if(s==='south')return{x:25.6,y:25.4,r:1.2};", "if(s==='south')return{x:22.4,y:25.2,r:1.2};")

open(f, 'w', encoding='utf-8').write(s)
print('patch12_core ok')
