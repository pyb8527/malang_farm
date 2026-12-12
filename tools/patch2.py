# -*- coding: utf-8 -*-
# 패치 2: HTML/CSS · UI 창 · 뽑기 · 강화 · 설정 · 타이틀 · 사운드 · 업적 · 날씨
import sys
SRC, DST = sys.argv[1], sys.argv[2]
s = open(SRC, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'[patch2] expected {cnt} got {n}: {old[:90]!r}')
    s = s.replace(old, new)

def seg(start, end, new):
    """start 문자열부터 end 문자열 직전까지 교체"""
    global s
    a = s.find(start); b = s.find(end, a + 1)
    if a < 0 or b < 0 or s.count(start) != 1:
        raise SystemExit(f'[patch2] seg fail: {start[:60]!r} .. {end[:60]!r}')
    s = s[:a] + new + s[b:]

CSS = open(sys.argv[3], encoding='utf-8').read()
JS_UI = open(sys.argv[4], encoding='utf-8').read()
JS_SYS = open(sys.argv[5], encoding='utf-8').read()

# ---------- head ----------
rep('<link href="https://fonts.googleapis.com/css2?family=Jua&display=swap" rel="stylesheet">',
    '<link rel="stylesheet" href="fonts/pretendard/pretendard.css">\n<link rel="stylesheet" href="fonts/jua.css">\n<meta name="theme-color" content="#26305E">\n<link rel="icon" href="icon.png">')
rep('<title>말랑 우편부 농장 · Mallang Post Farm</title>', '<title>말랑 우편부 농장 · Mallang Post Farm</title>\n<meta name="description" content="로봇 우편부 친구들과 함께 가꾸는 아늑한 농장 시뮬레이션">')
seg('<style>\n', '</style>', '<style>\n' + CSS + '\n')

# ---------- HTML ----------
seg('<div id="tl" class="hud wood">', '<div id="party" class="hud"></div>', """<div id="tl" class="hud glass">
  <div id="lvl"><div id="ring"></div><b id="lvn">1</b><small>LV</small></div>
  <div class="tlc"><div class="r1">말랑 농장<span class="lvtag">FARM LV</span></div><div class="r2"><span id="clockic"></span><span id="day">1일차</span><span class="sep"></span><span id="clock">08:00</span></div></div>
</div>
<div id="tr" class="hud">
  <div class="currow">
    <div class="cur glass" title="코인"><span data-i="coin"></span><span id="coins">0</span></div>
    <div class="cur glass" title="뽑기권"><span data-i="ticket"></span><span id="tix">0</span></div>
    <div class="cur glass" title="부품"><span data-i="gear"></span><span id="gears">0</span></div>
    <button class="ib glass" id="achbtn" title="업적">{{I:trophy}}</button>
    <button class="ib glass" id="setbtn" title="설정 (Esc)">{{I:settings}}</button>
  </div>
  <div class="chip glass" id="tankchip" title="물탱크"><span data-i="drop"></span><div class="bar"><i id="tankbar"></i></div><span id="tankt"></span></div>
  <div class="chip glass" id="storechip" title="창고"><span data-i="box"></span><span class="cl">창고</span><span id="storet"></span></div>
</div>
""")
seg('<div id="menu" class="hud">', '<div id="banner"', """<div id="menu" class="hud glass">
  <button class="mb" data-m="gacha" title="뽑기 (G)"><span class="tile t-pink">{{I:gift}}</span><em>뽑기</em><span class="dot"></span></button>
  <button class="mb" data-m="team" title="로봇 (R)"><span class="tile t-mint">{{I:bot}}</span><em>로봇</em><span class="dot"></span></button>
  <button class="mb" data-m="bag" title="가방 (I)"><span class="tile t-amber">{{I:backpack}}</span><em>가방</em><span class="dot"></span></button>
  <button class="mb" data-m="build" title="건설 (B)"><span class="tile t-blue">{{I:hammer}}</span><em>건설</em><span class="dot"></span></button>
  <button class="mb" data-m="market" title="시장 (M)"><span class="tile t-green">{{I:store}}</span><em>시장</em><span class="dot"></span></button>
  <button class="mb" data-m="story" title="사연 (Q)"><span class="tile t-rose">{{I:mail}}</span><em>사연</em><span class="dot"></span></button>
</div>
""")
rep('<button class="x" id="wclose">✕</button>', '<button class="x" id="wclose" title="닫기 (Esc)">{{I:x}}</button>')
rep('<div id="flash"></div>', '''<div id="flash"></div>
<div id="toasts"></div>
<div id="pausebadge" class="glass">일시정지<small>Space</small></div>
<div id="reveal"></div>
<div id="ask"></div>
<div id="title"><canvas id="tcv"></canvas>
  <div class="logo"><div class="kicker">MALLANG POST FARM</div><h1>말랑 <span>우편부</span></h1><div class="sub glass">{{I:sprout}}로봇 친구들과 가꾸는 작은 농장</div></div>
  <div class="tbtns" id="tbtns"></div>
  <div class="ver" id="tver"></div>
</div>
<div id="loading"><div class="lbox glass"><div class="lspin"></div>불러오는 중…</div></div>''')

# ---------- 아이콘 ----------
rep(" moon:'<svg", """ gear:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2l2 2.6 3.2-.9.6 3.3 3.1 1.2-1.4 3 1.4 3-3.1 1.2-.6 3.3-3.2-.9L12 22l-2-2.6-3.2.9-.6-3.3-3.1-1.2 1.4-3-1.4-3 3.1-1.2.6-3.3 3.2.9z" fill="#B5BCC8" stroke="#3B4560" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.6" fill="#E8EEF5" stroke="#3B4560" stroke-width="1.8"/></svg>',
 bag:'<svg class="ico" viewBox="0 0 24 24"><path d="M5 9h14l-1 11H6z" fill="#E3A866" stroke="#5E3A1E" stroke-width="2" stroke-linejoin="round"/><path d="M9 9V7a3 3 0 016 0v2" stroke="#5E3A1E" stroke-width="2" fill="none"/><rect x="9" y="12" width="6" height="4" rx="1.5" fill="#FFD66B" stroke="#8A5A12" stroke-width="1.4"/></svg>',
 moon:'<svg""")

# ---------- 시스템 (설정 · 사운드 · 상태 플래그) : 데이터 블록 앞 ----------
rep("/* ===================================================================\n   데이터\n", JS_SYS + "\n/* ===================================================================\n   데이터\n")
rep("DPR=Math.min(devicePixelRatio||1,2);", "DPR=Math.min(devicePixelRatio||1,{high:2,mid:1.5,low:1}[SET.q]||2);")

# ---------- 사운드 ----------
rep("o.connect(g).connect(AC.destination)", "o.connect(g).connect(SFXG||AC.destination)")
rep("addEventListener('pointerdown',()=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}},{once:true});",
    "addEventListener('pointerdown',initAudio);addEventListener('keydown',initAudio);")

# ---------- 뽑기 로직 ----------
seg("const POOL=[", "/* ===================================================================\n   파티클",
r"""const BOT_POOL=ORDER.map(k=>{const r=CH[k].r,n=ORDER.filter(x=>CH[x].r===r).length;return['bot',k,r,{SSR:3,SR:12,R:85}[r]/n]});
const EQ_POOL=EQUIP.map(e=>{const n=EQUIP.filter(x=>x.r===e.r).length;return['eq',e.id,e.r,{SSR:3,SR:12,R:30,N:55}[e.r]/n]});
function roll(pool,minR){if(minR)pool=pool.filter(p=>p[2]==='SR'||p[2]==='SSR');const sum=pool.reduce((a,p)=>a+p[3],0);let r=Math.random()*sum;for(const p of pool){r-=p[3];if(r<=0)return p}return pool[pool.length-1]}
function grant(p){const [type,id,rar]=p;
  if(type==='bot'){if(!G.bots[id]){G.bots[id]=newBot(id);spawnRobot(id,true);return{type,id,rar,isNew:true}}const b=G.bots[id];if(b.star<5){b.star++;return{type,id,rar,star:b.star}}G.gear+=30;return{type,id,rar,gear:30}}
  const isNew=!G.items.some(i=>i.id===id);G.items.push({uid:++G.uid,id,lv:0,sub:rollSub(rar),lock:false});return{type,id,rar,isNew,uid:G.uid}}
const PITY={bot:60,eq:50};
function pull(n,mode,kind){
  if(mode==='f'){if(!G.firstFree)return null;G.firstFree=0}
  else if(mode==='t'){if(G.tix<n){banner('🎫 뽑기권이 부족해요','사연 해결 · 레벨업 · 새 날 · 업적으로 받아요',2.4);return null}G.tix-=n}
  else{const cost=(kind==='bot'?300:150)*(n===10?9:1);if(G.coins<cost){banner('💰 코인이 부족해요','작물을 팔아 코인을 모아요',2);return null}G.coins-=cost}
  const pool=kind==='bot'?BOT_POOL:EQ_POOL,pk=kind==='bot'?'pity':'pityE',PM=PITY[kind];
  const out=[];for(let i=0;i<n;i++){G[pk]++;let p=roll(pool,n===10&&i===9&&!out.some(o=>o.rar==='SR'||o.rar==='SSR'));
    if(G[pk]>=PM&&p[2]!=='SSR'){const ss=pool.filter(q=>q[2]==='SSR');p=ss[Math.floor(Math.random()*ss.length)]}if(p[2]==='SSR')G[pk]=0;out.push(grant(p))}
  G.cnt.pulls=(G.cnt.pulls||0)+n;bump();checkAch();save();return out}

""")

# ---------- 날씨 · 날짜 ----------
rep("G.time+=dt/DAYLEN;if(G.time>=1){G.time-=1;G.day++;G.tix++;",
    "G.time+=dt/DAYLEN;if(G.time>=1){G.time-=1;G.day++;G.tix++;G.rain=Math.random()<.22?DAYLEN*(.18+Math.random()*.22):0;")
rep("banner(`☀️ ${G.day}일차 아침`,'오늘의 시세가 바뀌었어요 · 🎫+1',2.6);",
    "banner(G.rain?`🌧 ${G.day}일차 · 비 소식`:`☀️ ${G.day}일차 아침`,G.rain?'비가 오면 밭에 물이 저절로 차요 · 🎫+1':'오늘의 시세가 바뀌었어요 · 🎫+1',2.6);")
rep("  G.tank.w=Math.min(tankCap(),G.tank.w+pumpRate()*dt);",
    "  if(G.rain>0){G.rain=Math.max(0,G.rain-dt);G.tank.w=Math.min(tankCap(),G.tank.w+dt*.6);for(let i=0;i<36;i++){const g=G.tiles[i];if(g.c&&g.c.g<1&&unlocked(i))g.c.w=WET}}rainAudio(G.rain>0&&!PAUSED);\n  G.tank.w=Math.min(tankCap(),G.tank.w+pumpRate()*dt);")

# ---------- 루프 ----------
rep("function loop(now){\n", "function loop(now){\n  if(TITLE){last=now;T+=.016;drawTitle(T);requestAnimationFrame(loop);return}\n")
rep("let rdt=Math.min(.1,(now-last)/1000);last=now;const dt=rdt*SPEED;", "let rdt=Math.min(.1,(now-last)/1000);last=now;const dt=PAUSED?0:rdt*SPEED;")
rep("modal!=='gacha'&&!(modal==='bot'))renderModal()}", "modal!=='gacha'&&modal!=='bot'&&modal!=='bag'&&modal!=='team'&&modal!=='settings'&&modal!=='away')renderModal();checkAch()}")

# ---------- 그리기: 구름 그림자 · 비 ----------
rep("  if(GROUND)ctx.drawImage(GROUND,0,0,WW*TS,WH*TS);",
    "  if(GROUND)ctx.drawImage(GROUND,0,0,WW*TS,WH*TS);\n  if(SET.q!=='low')for(let i=0;i<4;i++){const cx=((t*.35+i*13)%(WW+16)-8)*TS,cy=(4+i*6.3)*TS;ctx.fillStyle=G.rain>0?'rgba(30,40,70,.1)':'rgba(40,70,40,.07)';ctx.fill(E(cx,cy,5*TS,2*TS));ctx.fill(E(cx+2.6*TS,cy-.6*TS,3.2*TS,1.5*TS))}")
rep("  // 화면 비네트\n", r"""  if(G.rain>0){const a=Math.min(1,G.rain/6),W2=cv.width,H2=cv.height;ctx.fillStyle=`rgba(60,80,130,${.24*a})`;ctx.fillRect(0,0,W2,H2);ctx.strokeStyle=`rgba(235,245,255,${.75*a})`;ctx.lineWidth=2*DPR;ctx.lineCap='round';ctx.beginPath();const n=SET.q==='low'?70:SET.q==='mid'?120:180;
    for(let i=0;i<n;i++){const fx0=(i*0.6180339)%1,fy0=(i*0.4142135)%1,sp=.8+(i%5)*.1;const x=(fx0*W2+t*90*DPR)%W2,y=(fy0*H2+t*700*DPR*sp)%H2;ctx.moveTo(x,y);ctx.lineTo(x-5*DPR,y+22*DPR)}ctx.stroke();
    ctx.fillStyle=`rgba(220,235,255,${.35*a})`;for(let i=0;i<24;i++){const ph=(t*1.7+i*.37)%1;const x=((i*0.7548776)%1)*W2,y=((i*0.5698403)%1)*H2;ctx.globalAlpha=1-ph;ctx.beginPath();ctx.ellipse(x,y,ph*10*DPR,ph*4*DPR,0,0,7);ctx.fill()}ctx.globalAlpha=1}
  // 화면 비네트
""")

# ---------- HUD ----------
rep("$('tix').textContent=G.tix;", "$('tix').textContent=G.tix;$('gears').textContent=G.gear;")
rep("conic-gradient(#7CE08A ${G.xp/need(G.lv)*100}%,#5E3A1E 0)", "conic-gradient(#FFC53D ${G.xp/need(G.lv)*100}%,rgba(38,48,94,.14) 0)")
rep("const thumb=(fn,w=120,h=120)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g);return c.toDataURL()};",
    "const thumb=(fn,w=120,h=120,s=2)=>{const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const g=c.getContext('2d');g.scale(s,s);fn(g);return c.toDataURL()};")
rep("  ORDER.forEach(k=>TH.bot[k]=thumb(", "  TH.botL={};ORDER.forEach(k=>TH.botL[k]=thumb(g=>{g.translate(110,232);g.scale(1.55,1.55);drawRobot(g,k,{face:'happy',a1:.55,a2:-.55,look:1})},220,240));\n  ORDER.forEach(k=>TH.bot[k]=thumb(")
rep("g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,330);", "g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,300,330);")
rep("$('day').textContent=`${G.day}일차`;", "$('day').textContent=`${G.day}일차${G.rain>0?' 🌧':''}`;")
rep("const dots={gacha:G.tix||0,team:0,", "const dots={gacha:G.firstFree?'!':(G.tix||0),team:Object.values(G.bots).some(b=>b.pts>0)?'!':0,bag:0,")
rep("function renderParty(){$('party').innerHTML=ORDER.filter(k=>G.bots[k]).map(k=>{const r=G.bots[k];",
    "function renderParty(){const ks=ORDER.filter(k=>G.bots[k]);$('party').classList.toggle('compact',ks.length>6);$('party').innerHTML=ks.map(k=>{const r=G.bots[k];")
rep('<div class="pt"><img src="${TH.bot[k]}" alt=""></div><div class="bat mbat">',
    '<div class="pt"><img src="${TH.bot[k]}" alt=""></div>${r.pts>0?\'<span class="ptdot"></span>\':\'\'}<span class="lvb">${r.lv}</span><div class="bat mbat">')
rep("const GUIDE=['빈 밭(갈색)을 눌러 당근을 심어요'", "const GUIDE=['빈 밭(갈색)을 눌러 당근을 심어 보세요'")

# ---------- 창 열고 닫기 / 키보드 ----------
rep("function openModal(m,arg){modal=m;marg=arg||null;eqPick=null;detCanvas=null;",
    "function openModal(m,arg){if(m==='item'){bagSel=arg;m='bag';arg=null}if(m==='bot'&&(m!==modal||arg!==marg)&&modal!=='bot')botTab='grow';if(m==='gacha')rateOpen=false;$('modal').classList.toggle('wide',['team','bot','bag','gacha'].includes(m));$('modal').dataset.m=m;if(modal==='settings'&&m!=='settings'&&!TITLE)PAUSED=false;if(m!==modal||arg!==marg)allocPend=null;modal=m;marg=arg==null?null:arg;eqPick=null;detCanvas=null;sfx('open');$('wbody').scrollTop=0;")
rep("function closeModal(){modal=null;", "function closeModal(){if(modal==='settings'&&!TITLE)PAUSED=false;allocPend=null;modal=null;")
rep("if(e.key==='Escape')closeModal()});",
    r"""if(e.key==='Escape'){if(modal)closeModal();else if(!TITLE)openModal('settings')}
  if(!modal&&!TITLE&&!e.repeat&&!e.ctrlKey&&!e.metaKey){const m={g:'gacha',r:'team',i:'bag',b:'build',m:'market',q:'story'}[e.key.toLowerCase()];if(m)openModal(m);if(e.key===' '||e.key.toLowerCase()==='p'){e.preventDefault();PAUSED=!PAUSED;$('pausebadge').style.display=PAUSED?'block':'none'}}
  if(e.key==='F11'){e.preventDefault();toggleFS()}});""")

# ---------- 레이더 ----------
seg("function radar(c,k){", "function renderModal(){", r"""function radar(c,k,pend){const g=c.getContext('2d'),W=c.width,H=c.height,cx=W/2,cy=H/2+8,R0=Math.min(W,H)*.32;g.clearRect(0,0,W,H);
  const pt=(i,r)=>[cx+Math.cos(-Math.PI/2+i*Math.PI*2/5)*r,cy+Math.sin(-Math.PI/2+i*Math.PI*2/5)*r];
  for(let l=4;l>=1;l--){g.beginPath();for(let i=0;i<5;i++){const [x,y]=pt(i,R0*l/4);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fillStyle=l%2?'#FFFFFF':'#F7F2EA';g.fill();g.strokeStyle='#E8E1D5';g.lineWidth=2;g.stroke()}
  for(let i=0;i<5;i++){const [x,y]=pt(i,R0);g.beginPath();g.moveTo(cx,cy);g.lineTo(x,y);g.strokeStyle='#ECE6DC';g.lineWidth=2;g.stroke()}
  const v=[0,1,2,3,4].map(i=>stat(k,i,pend?pend[i]:0)),mxv=Math.max(16,...v);
  g.beginPath();v.forEach((s,i)=>{const [x,y]=pt(i,R0*Math.min(1,s/mxv));i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fillStyle='rgba(38,48,94,.16)';g.fill();g.strokeStyle='#26305E';g.lineWidth=3.5;g.lineJoin='round';g.stroke();
  v.forEach((s,i)=>{const [x,y]=pt(i,R0*Math.min(1,s/mxv));g.fillStyle='#fff';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.strokeStyle='#26305E';g.lineWidth=3;g.stroke()});
  g.font="700 22px 'Pretendard Variable',Pretendard,sans-serif";g.fillStyle='#5D6283';g.textAlign='center';g.textBaseline='middle';STATN.forEach((n,i)=>{const [x,y]=pt(i,R0+28);g.fillText(n,x,y)})}
""")

# ---------- 창 내용: team ~ gacha 교체, item/settings/ach 추가 ----------
seg("  if(modal==='team'){", "  else if(modal==='market'){", JS_UI)
seg("function invHTML(){", "let MACH='';", open(sys.argv[6], encoding='utf-8').read())
rep("let MACH='';", "let MACH='',MACH2='';")
rep("  MACH=thumb(g=>{g.translate(95,212);g.scale(1.6,1.6);drawGacha(g)},190,220);",
    "  MACH=thumb(g=>{g.translate(95,212);g.scale(1.6,1.6);drawGacha(g)},190,220);\n  MACH2=thumb(g=>{g.translate(95,212);g.scale(1.6,1.6);g.filter='hue-rotate(185deg) saturate(1.1)';drawGacha(g);g.filter='none'},190,220);")

# ---------- 시작 ----------
rep("  camFit();clampCam();renderHotbar();renderParty();renderQuests();updHUD();\n  if(G.tut===0&&G.lv===1)setTimeout(()=>banner('🌱 말랑 우편부 농장에 어서 와요!','밭을 눌러 씨앗을 심고, 🎫 뽑기로 로봇 친구를 모아요',3.6),300);\n  requestAnimationFrame(loop);",
    "  camFit();clampCam();renderHotbar();renderParty();renderQuests();updHUD();\n  $('loading').remove();showTitle();if(localStorage.getItem('mallang-autostart')){localStorage.removeItem('mallang-autostart');hideTitle()}\n  requestAnimationFrame(loop);")
rep("window.__dbg={G:()=>G,R,setSpeed:s=>SPEED=s,cam,openModal,addXP,pull,bump};",
    "window.__dbg={G:()=>G,R,setSpeed:s=>SPEED=s,cam,openModal,addXP,pull,bump,hideTitle,addBotXP,checkAch};")

import os, re, glob
LUC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vendor', 'lucide')
def luc(n):
    t = open(os.path.join(LUC, n + '.svg'), encoding='utf-8').read()
    t = t[t.index('>', t.index('<svg')) + 1:t.rindex('</svg>')]
    return re.sub(r'\s+', ' ', t).strip()
ICONS_JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icons.js'), encoding='utf-8').read()
names = set(n for n in re.findall(r"'([a-z][a-z0-9-]*)'", s + ICONS_JS) if os.path.exists(os.path.join(LUC, n + '.svg')))
names |= set(re.findall(r'\{\{I:([a-z0-9-]+)\}\}', s))
import json
LUJS = json.dumps({n: luc(n) for n in sorted(names)}, ensure_ascii=False)
rep("document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=ICON[e.dataset.i]);",
    ICONS_JS + "\ndocument.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=ICON[e.dataset.i]);")
open(DST, 'w', encoding='utf-8').write(s)
print('patch2 ok')
