# -*- coding: utf-8 -*-
# v9 월드 확장: 동쪽 숲 너머 "바닷가 마을" (x 62~88) — 모래사장 · 바다 · 부두 · 등대 · 보트하우스
# 지형 함수(coastW/coastS)는 맵 생성 전에 넣어야 해서 여기서 문자열로 끼움. 그리기 · 동작은 v8/world.js
import sys, re
f = sys.argv[1]
s = open(f, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'patch13_world: expected {cnt} got {n}: {old[:70]}')
    s = s.replace(old, new)

def rex(pat, new, cnt=1):
    global s
    s2, n = re.subn(pat, new, s)
    if n != cnt:
        raise SystemExit(f'patch13_world: regex expected {cnt} got {n}: {pat[:70]}')
    s = s2

# ---------- 크기 + 해안선 ----------
# 옛 세계 폭 62는 WW0로 남겨 두고 (기존 숲 · 풀 무늬가 그대로 나오게), 새 땅은 62~88
rep("const WW=62,WH=34;",
    "const WW=88,WH=34,WW0=62;\n"
    "const gs_=(y,c,w)=>Math.exp(-((y-c)/w)*((y-c)/w));\n"
    "/* 물이 시작하는 x (곶: y≈5 · 작은 만: y≈26) */\n"
    "function coastW(y){return 78.6+Math.sin(y*.42+.5)+.5*Math.sin(y*1.1)+3.6*gs_(y,5,2.6)-1.4*gs_(y,26,2.8)}\n"
    "/* 모래가 시작하는 x */\n"
    "function coastS(y){return coastW(y)-3.1-.5*Math.sin(y*.7+2)+2*gs_(y,5,2.2)}\n"
    "const inBeach=(x,y)=>x>coastS(y)-.2;\n"
    "const PIER={y:12.5,x1:86.7},JETTY={y:22.9,len:4.2};")

# ---------- 시장 길: 바닷가 부두 끝 (배를 타고 시장으로) ----------
rep("EXIT:{x:62.5,y:12.5}", "EXIT:{x:86.4,y:12.5}")
rex(r"const ROUTE=\[[^\n]*\];",
    "const ROUTE=[{x:25,y:12.5},{x:30,y:12.5},{x:36,y:12.5},{x:42,y:12.5},{x:48,y:12.5},{x:54,y:12.5},{x:59,y:12.5},{x:64,y:12.5},{x:70,y:12.5},{x:76,y:12.5},{x:81,y:12.5},{x:86.4,y:12.5}];")

# ---------- 길 ----------
rep(" [[22.4,12.5],[64,12.5]],\n", " [[22.4,12.5],[76.2,12.5]],\n"
    " [[69.6,12.5],[69.6,7.6]],[[69.6,7.6],[77.6,7.6]],\n"      # 등대 길
    " [[69.6,12.5],[69.6,23.6]],[[69.6,23.6],[75.4,23.6]],[[65.4,10.2],[65.4,12.5]],\n")  # 보트하우스 길
# 모래 · 바다 위에는 풀/꽃/나무를 두지 않음
rep("&&!onPath(x,y,1.1);", "&&!onPath(x,y,1.1)&&!inBeach(x,y);")

# ---------- 기존 숲 배치를 그대로 (옛 폭 WW0 기준) ----------
rep("for(let x=-.2;x<WW+.4;x+=.62+rnd()*.3)", "for(let x=-.2;x<WW0+.4;x+=.62+rnd()*.3)")
rep("put(WW-.2-k*.85-rnd()*.35,y,kindAt(WW-1,y),0)", "put(WW0-.2-k*.85-rnd()*.35,y,kindAt(WW0-1,y),0)")
rep("const x=1+rnd()*(WW-2),y=27+rnd()*6.5;", "const x=1+rnd()*(WW0-2),y=27+rnd()*6.5;")
rep("const x=1+rnd()*(WW-2),y=1+rnd()*(WH-2);const nearT", "const x=1+rnd()*(WW0-2),y=1+rnd()*(WH-2);const nearT")
# 바닷가 나무: 따로 굴린 난수 (기존 배치에 영향 없음)
rep(" // 5. 홀로 선 나무 몇 그루\n",
    " // 6. 바닷가: 북 · 남쪽 숲 테두리 + 초원 군락 + 해변 야자수\n"
    " {let sd2=4242;const r2=()=>(sd2=(sd2*16807)%2147483647)/2147483647;\n"
    "  const put2=(x,y,kind,s)=>{if(!ok(x,y,kind==='pine'?.75:.95))return 0;TREES.push({x,y,v:{kind,fruit:0},s:s||.88+r2()*.3});return 1};\n"
    "  for(let x=62.3;x<80;x+=.62+r2()*.3)for(let k=0;k<4;k++){if(k>=2&&r2()<.45)continue;const yt=.5+k*.95+r2()*.4,yb=WH-.1-k*.95-r2()*.4;\n"
    "   if(x<coastS(yt)-1.2)put2(x+(r2()-.5)*.35,yt,r2()<.45?'pine':'round',1+(.15*(3-k))*r2());if(x<coastS(yb)-1.2)put2(x+(r2()-.5)*.35,yb,r2()<.6?'pine':'round',1+(.15*(3-k))*r2())}\n"
    "  for(const [cx,cy,n] of[[65.4,5.4,4],[65.6,18.6,4],[64.6,27.6,5],[68.8,29.6,4],[75.4,29.2,2]]){let c=0;for(let tr=0;c<n&&tr<200;tr++){const a=r2()*6.28,d=Math.sqrt(r2())*1.9;if(put2(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.7,r2()<.35?'pine':'round'))c++}}\n"
    "  for(const [x,y] of[[63.6,15.4],[71.4,9.6],[72.8,16.6],[67.2,25.6]])put2(x,y,'round');\n"
    "  for(const [x,y,s] of[[74.7,9.2,1],[73.3,15.4,.94],[75.8,17.4,1.04],[73.4,26.0,1],[74.6,27.8,.92],[72.6,5.4,1],[76.1,3.2,.96],[75.4,31.6,1],[72.2,32.6,.95]])TREES.push({x,y,v:{kind:'palm',fruit:0},s});}\n"
    " // 5. 홀로 선 나무 몇 그루\n")

# ---------- 새 지역 · 개척 · 건물 ----------
rex(r"(south:\{x0:0,y0:26,x1:62,y1:34,n:'남쪽 숲',lab:\[[^\]]*\]\})\};",
    r"\1,sea:{x0:62,y0:0,x1:88,y1:34,n:'바닷가 마을',lab:[64,10.4]}};")
rep("const camW=()=>G.built.east?WW:44+3.2,camH=()=>G.built.south?WH:26+3.2;",
    "const camW=()=>G.built.sea?WW:G.built.east?62+5:44+3.2,camH=()=>G.built.south||G.built.sea?WH:26+3.2;")
rex(r"(\{id:'clock',[^\n]*?req:'south'\})\n\];",
    r"\1,\n  {id:'sea',n:'바닷가 개척',d:'숲 너머 바닷가 마을 · 시장 배 부두',lv:18,cost:10000,work:66,site:'sea',req:'east'}\n];")
rex(r"(\{id:'balloon',[^\n]*?site:'balloon'\})\];",
    r"\1,\n  {id:'boathouse',n:'갈매기 보트하우스',d:'바다 낚시 · 바닷물고기 6종',lv:19,cost:9000,work:58,site:'boathouse',req:'sea'},"
    r"\n  {id:'fishmkt',n:'바닷가 수산시장',d:'바닷물고기 판매가 +25%',lv:20,cost:11000,work:62,site:'fishmkt',req:'sea'},"
    r"\n  {id:'lighthouse',n:'바닷가 등대',d:'밤에 로봇 이동 +20% · 시장 수익 +10%',lv:21,cost:14000,work:70,site:'lighthouse',req:'sea'}];")
rep("  balloon:{x:38.2,y:19.6,r:2,reg:'main'}};",
    "  balloon:{x:38.2,y:19.6,r:2,reg:'main'},\n  boathouse:{x:73.2,y:22.6,r:1.9,reg:'sea'},\n  fishmkt:{x:65.4,y:10.2,r:1.9,reg:'sea'},\n  lighthouse:{x:79.6,y:6.8,r:1.4,reg:'sea'}};")
rep("if(s==='east')return{x:46.2,y:12.4,r:1.2};", "if(s==='east')return{x:46.2,y:12.4,r:1.2};if(s==='sea')return{x:63.6,y:12.4,r:1.2};")
# 안개: 바닷가도 왼쪽 가장자리부터
rep("if(k==='east')for(let y=-1;y<=r.y1+1;y+=1.3)", "if(k==='east'||k==='sea')for(let y=-1;y<=r.y1+1;y+=1.3)")

# ---------- 가로등 ----------
rex(r"const LAMPS=\[(.*?)\];", r"const LAMPS=[\1,[68.2,13.4],[75.4,13.4],[68.6,22.4]];")

# ---------- 바다 낚시 ----------
rex(r"(\{id:'bottle',n:'병 속의 편지',spot:'river'[^\n]*?\})\];",
    r"\1,\n"
    r"  {id:'mackerel',n:'고등어',spot:'sea',r:1,p:45,se:null,tm:null,d:'등에 푸른 물결무늬가 있는 바다의 단골손님.'},"
    r"\n  {id:'flounder',n:'광어',spot:'sea',r:2,p:130,se:null,tm:'day',d:'모래 바닥에 납작 엎드려 숨어 있어요.'},"
    r"\n  {id:'squid',n:'오징어',spot:'sea',r:2,p:120,se:null,tm:'night',d:'밤바다 불빛을 따라 모여들어요.'},"
    r"\n  {id:'snapper',n:'참돔',spot:'sea',r:3,p:340,se:null,tm:null,d:'분홍빛 비늘이 반짝이는 바다의 귀한 손님.'},"
    r"\n  {id:'tuna',n:'참다랑어',spot:'sea',r:4,p:1100,se:1,tm:null,d:'여름 바다를 가로지르는 은빛 탄환.'},"
    r"\n  {id:'conch',n:'소라 껍데기',spot:'sea',r:0,p:6,se:null,tm:null,d:'귀에 대면 파도 소리가 들려요.'}];")
rep("${I(spot==='river'?'waves':'droplet')}${spot==='river'?'강변 낚시터':'농장 연못'}",
    "${I(spot==='river'?'waves':spot==='sea'?'anchor':'droplet')}${spot==='river'?'강변 낚시터':spot==='sea'?'바다 낚시터':'농장 연못'}")
rep("x.spot==='river'?'강':'연못'", "x.spot==='river'?'강':x.spot==='sea'?'바다':'연못'", 2)

# ---------- 이동: 해안 길 · 등대 ----------
rep("v=speedOf(W)*dt;", "v=speedOf(W)*dt*(typeof routeMul==='function'?routeMul(W):1);")
# ---------- 밤 불빛 ----------
rep("lights.push([P.GACHA.x*TS,P.GACHA.y*TS-78,46,'255,160,210']);",
    "if(typeof worldLights==='function')worldLights(lights,t);lights.push([P.GACHA.x*TS,P.GACHA.y*TS-78,46,'255,160,210']);")

open(f, 'w', encoding='utf-8').write(s)
print('patch13_world ok')
