# -*- coding: utf-8 -*-
# 패치 4: 콘텐츠 확장 (월드 확장 · 신규 건물/작물 · 시설 강화 · 목표 · 스토리 · 꾸미기 · 상호작용) + 아이콘 채우기
import sys, os, re, json
P = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(P, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'[patch4] expected {cnt} got {n}: {old[:100]!r}')
    s = s.replace(old, new)

CONTENT = open(os.path.join(HERE, 'content.js'), encoding='utf-8').read()

# ---------- 데이터: 작물 · 건물 ----------
rep("  {id:'melon',n:'수박',lv:7,cost:50,t:60,p:140,xp:16}\n];",
    "  {id:'melon',n:'수박',lv:7,cost:50,t:60,p:140,xp:16},\n  {id:'grape',n:'포도',lv:9,cost:80,t:76,p:230,xp:24},\n  {id:'sunflower',n:'해바라기',lv:11,cost:120,t:92,p:340,xp:32},\n  {id:'pineapple',n:'파인애플',lv:13,cost:180,t:110,p:520,xp:44},\n  {id:'starfruit',n:'별사과',lv:16,cost:260,t:130,p:780,xp:60}\n];")
rep("  {id:'shed3',n:'창고 확장 2',d:'창고 120칸',lv:6,cost:400,work:20,site:'shed',req:'shed2',ic:'📦'}\n];",
    """  {id:'shed3',n:'창고 확장 2',d:'창고 120칸',lv:6,cost:400,work:20,site:'shed',req:'shed2',ic:'📦'},
  {id:'east',n:'동쪽 언덕 개척',d:'안개가 걷히고 새 땅이 열려요',lv:7,cost:800,work:30,site:'east'},
  {id:'mill',n:'풍차',d:'작물 판매가 +10%',lv:8,cost:1200,work:34,site:'mill',req:'east'},
  {id:'gh',n:'유리 온실',d:'작물 성장 속도 +20%',lv:9,cost:1600,work:38,site:'gh',req:'east'},
  {id:'shop',n:'로봇 정비소',d:'로봇 경험치 · 충전 속도 +30%',lv:10,cost:2200,work:42,site:'shop',req:'east'},
  {id:'fount',n:'분수 광장',d:'하루 한 번 소원 빌기 · 매일 뽑기권 +2',lv:11,cost:2800,work:44,site:'fount',req:'east'},
  {id:'south',n:'남쪽 숲 개척',d:'숲길과 새 건물 자리가 열려요',lv:12,cost:3500,work:50,site:'south'},
  {id:'bee',n:'양봉장',d:'꿀이 모이면 눌러서 코인으로 바꿔요',lv:13,cost:3000,work:40,site:'bee',req:'south'},
  {id:'annex',n:'우체국 별관',d:'사연이 더 자주 오고 사연 보상 +30%',lv:15,cost:5200,work:56,site:'annex',req:'south'},
  {id:'clock',n:'시계탑',d:'자리 비움 보상 최대 12시간',lv:18,cost:8000,work:64,site:'clock',req:'south'}
];""")

# ---------- 월드 확장 ----------
rep("const WW=44,WH=26;", "const WW=62,WH=34;")
rep("EXIT:{x:44.5,y:12.4}}", "EXIT:{x:62.5,y:12.4}}")
rep("{x:42,y:12.3},{x:44.6,y:12.4}];", "{x:42,y:12.3},{x:48,y:12.4},{x:54,y:12.3},{x:59,y:12.4},{x:62.6,y:12.4}];")
rep("[38,12.2],[45,12.4]],", "[38,12.2],[45,12.4],[52,12.3],[63,12.4]],[[47.6,12.4],[47.6,9]],[[56.2,12.3],[56.2,10.2]],[[50.2,12.4],[50.2,17]],[[56.6,12.3],[56.6,15.8]],[[26,12],[27,19],[25.6,26],[23,29.4],[21.6,31.2]],[[25.6,26],[14,28.4],[7.4,30.6]],[[25.6,26],[34,28.6],[38.4,30.8]],")
rep("[P.C.x,P.C.y-1,2.6]];", "[P.C.x,P.C.y-1,2.6],[47.6,7,3.2],[50.2,18.2,3.8],[56.2,8,3.4],[56.6,17,3.2],[7.4,30,3],[21.6,30.6,3.4],[38.4,29.8,3],[46.2,10.2,1.8],[25.5,27.6,1.6]];")
rep("for(let n=0,tr=0;n<70&&tr<3000;tr++){const x=rnd()*WW,y=rnd()*WH;if(y>4.5&&y<22&&x>1&&x<41&&rnd()<.8)continue;",
    "for(let n=0,tr=0;n<130&&tr<6000;tr++){const x=rnd()*WW,y=rnd()*WH;if(y>4.5&&y<22&&x>1&&x<41&&rnd()<.8)continue;if(((x>45&&x<61&&y>3&&y<22)||(y>27&&y<33&&x>3&&x<45))&&rnd()<.7)continue;")
s = re.sub(r"function clampCam\(\)\{[^\n]*?\}\n", "function clampCam(){const cw=camW(),ch=camH(),hw=VW/2/cam.z/TS,hh=VH/2/cam.z/TS;cam.x=Math.max(Math.min(hw,cw/2),Math.min(Math.max(cw-hw,cw/2),cam.x));cam.y=Math.max(Math.min(hh,ch/2),Math.min(Math.max(ch-hh,ch/2),cam.y))}\n", s, count=1)
assert 'camW()' in s

# ---------- 콘텐츠 코드 삽입 (G 로드 직후) ----------
rep("/* ===================================================================\n   캔버스 기본", CONTENT + "\n/* ===================================================================\n   캔버스 기본")

# ---------- 효과 연결 ----------
rep("tankCap=()=>[0,20,40,80][tankLv()],pumpRate=()=>[0,.3,.55,.9][tankLv()];", "tankCap=()=>Math.round([0,20,40,80][tankLv()]*(1+.2*facLv('tank'))),pumpRate=()=>[0,.3,.55,.9][tankLv()]*(1+.15*facLv('tank'));")
rep("shedCap=()=>G.built.shed3?120:G.built.shed2?60:30;", "shedCap=()=>(G.built.shed3?120:G.built.shed2?60:30)+15*facLv('shed');")
rep("const price=id=>Math.max(1,Math.round(CB[id].p*G.mult[id]));", "const price=id=>Math.max(1,Math.round(CB[id].p*G.mult[id]*sellMul()));")
rep("c.g=Math.min(1,c.g+dt/CB[c.id].t)", "c.g=Math.min(1,c.g+dt*growMul()/CB[c.id].t)")
rep("(22-9*dayInfo().night)*(W.k==='n'?1.6:1)", "(22-9*dayInfo().night)*(W.k==='n'?1.6:1)*chgMul()")
rep("function addBotXP(k,x,W){const b=G.bots[k]", "function addBotXP(k,x,W){x*=botXpMul();const b=G.bots[k]")
rep("G.store[c.id]=(G.store[c.id]||0)+n;", "G.store[c.id]=(G.store[c.id]||0)+n;G.cnt['h_'+c.id]=(G.cnt['h_'+c.id]||0)+n;")
rep("G.tank.w-=1;g.c.w=WET;", "G.tank.w-=1;g.c.w=WET;G.cnt.water=(G.cnt.water||0)+1;")
rep("G.coins+=W.coins;", "G.coins+=W.coins;G.cnt.earn=(G.cnt.earn||0)+W.coins;")
rep("G.coins+=v;if(G.tut===3)", "G.coins+=v;G.cnt.earn=(G.cnt.earn||0)+v;if(G.tut===3)")
rep("G.reqT=30+Math.random()*20", "G.reqT=(30+Math.random()*20)*(G.built.annex?.6:1)")
rep("G.coins+=c;G.hearts", "if(G.built.annex)c=Math.round(c*1.3);G.coins+=c;G.hearts")
rep("Math.min(8*3600", "Math.min(offCap()")
rep("최대 8시간", "최대 ${G.built.clock?12:8}시간")
rep("if(n>=1&&n<=6)", "if(n>=1&&n<=CROPS.length)")
rep("G.lv++;G.tix+=2;", "G.lv++;G.tix+=2;{const lc=50+G.lv*25;G.coins+=lc;if(G.lv%5===0){G.tix+=5;G.gear+=20}}")
rep("if(G.lv===2)un.push('마을 사연 시작');", "if(G.lv===2)un.push('마을 사연 시작');un.push(`💰 +${50+G.lv*25}`);if(G.lv%5===0)un.push('🎁 5레벨 보상 🎫+5 🔩+20');if(G.lv%2===0)un.push('시설 강화 한도 +1');")
s = re.sub(r"function siteInfo\(id\)\{const s=BB\[id\]\.s;?ite;", "function siteInfo(id){const s=BB[id].site;", s)
rep("function siteInfo(id){const s=BB[id].site;", "function siteInfo(id){const s=BB[id].site;if(NB[s])return NB[s];if(s==='east')return{x:46.2,y:12.4,r:1.2};if(s==='south')return{x:25.6,y:25.4,r:1.2};")
rep("  if(b.site==='field')G.N=", "  if(b.site==='east'||b.site==='south')setTimeout(()=>{const r=b.site==='east'?{x:50,y:12.4}:{x:25.6,y:28};cam.x=r.x;cam.y=r.y;clampCam()},300);\n  if(b.site==='field')G.N=")
rep("['team','bot','bag','gacha'].includes(m)", "['team','bot','bag','gacha','build','missions'].includes(m)")
rep("modal!=='settings'&&modal!=='away')renderModal();checkAch()}", "modal!=='settings'&&modal!=='away'&&modal!=='missions')renderModal();checkAch()}")

# ---------- 그리기 ----------
rep("if(G.built.lamps)for(const [x,y] of LAMPS)add", "drawContent(add,t,night);\n  if(G.built.lamps)for(const [x,y] of LAMPS)add")
rep("sortList.sort((a,b)=>a[0]-b[0]);for(const [,fn] of sortList)fn();", "sortList.sort((a,b)=>a[0]-b[0]);for(const [,fn] of sortList)fn();drawFog(t);")
rep("if(G.built.lamps)for(const [x,y] of LAMPS)lights.push", "for(const d of G.deco)if(d.id==='lamp')lights.push([d.x*TS,d.y*TS-62,64,'255,214,120']);\n    if(G.built.fount)lights.push([NB.fount.x*TS,NB.fount.y*TS-30,70,'160,210,255']);if(G.built.gh)lights.push([NB.gh.x*TS,NB.gh.y*TS-50,90,'200,255,200']);\n    if(G.built.lamps)for(const [x,y] of LAMPS)lights.push")
rep("  else if(id==='melon'){", r"""  else if(id==='grape'){fs(g,RR(-2,-34,4,34,2),'#B98256','#6B4527',1.6);fs(g,RR(-14,-34,28,4,2),'#B98256','#6B4527',1.4);leaf(g,-6,-28,-50,14,6);leaf(g,6,-28,50,14,6);for(const [x,y] of[[-6,-22],[0,-22],[6,-22],[-3,-16],[3,-16],[0,-10],[-6,-28],[6,-28]])fs(g,E(x+(y===-28?0:-6),y+4,3.6,3.6),'#9B6BE0','#5A2E9A',1.2);g.fillStyle='rgba(255,255,255,.5)';g.fill(E(-9,-17,1.2,1))}
  else if(id==='sunflower'){g.strokeStyle=LOL;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(sw*.6,-40);g.stroke();g.strokeStyle=LEAF;g.lineWidth=3.4;g.stroke();leaf(g,0,-14,-55,16,6);leaf(g,0,-22,55,16,6);g.save();g.translate(sw*.6,-44);for(let i=0;i<12;i++){g.rotate(Math.PI/6);fs(g,E(0,-11,4,7),'#FFD23F','#C98A12',1.2)}fs(g,E(0,0,8,8),'#8A5A2A','#5E3A1E',1.6);g.fillStyle='#6B4527';for(let i=0;i<6;i++)g.fill(E(Math.cos(i)*4,Math.sin(i)*4,1,1));g.restore()}
  else if(id==='pineapple'){for(const a of[-40,-20,0,20,40])leaf(g,0,-24,a+sw,14,4);const pb=E(0,-12,10,13);fs(g,pb,'#FFC23D','#B8761A',2);g.save();g.clip(pb);g.strokeStyle='#D9952A';g.lineWidth=1.4;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(i*6-10,-26);g.lineTo(i*6+10,2);g.moveTo(i*6+10,-26);g.lineTo(i*6-10,2);g.stroke()}g.restore();g.fillStyle='rgba(255,255,255,.4)';g.fill(E(-4,-16,2.4,3))}
  else if(id==='starfruit'){fs(g,RR(-2.5,-22,5,22,2),'#B98256','#6B4527',1.6);fs(g,E(0,-30,16,13),'#7DC985','#3E8F52',2);for(const [x,y] of[[-7,-28],[6,-32],[1,-22]]){g.save();g.translate(x,y);g.rotate(t+x);fs(g,PP('M 0 -6 L 1.8 -1.8 6 -1.8 2.6 1 3.8 5.4 0 2.8 -3.8 5.4 -2.6 1 -6 -1.8 -1.8 -1.8 Z'),'#FFD23F','#B8861A',1.2);g.restore()}}
  else if(id==='melon'){""")

rep("function renderHotbar(){$('hotbar').innerHTML=CROPS.map((c,i)=>{const lk=G.lv<c.lv;return", "function renderHotbar(){const nx=CROPS.findIndex(x=>x.lv>G.lv);$('hotbar').innerHTML=CROPS.map((c,i)=>{const lk=G.lv<c.lv;if(lk&&i!==nx)return'';return")
# ---------- 입력 ----------
rep("function onTap(sx,sy){\n  const w=toWorld(sx,sy);", "function onTap(sx,sy){\n  const w=toWorld(sx,sy);if(DECO_M.on){decoTap(w);return}if(DLG)return;")
rep("w.y>W.y-1.5){W.hop=1;const b=bot(k);sayW(W,`${JOBS[b.job].e} ${W.status} · 🔋${Math.round(b.bat)}%`,2.2);beep(720,.08);return}", "w.y>W.y-1.5){petBot(k,W);return}")
rep("if(Math.abs(w.x-p.x)<.4&&w.y<p.y+.15&&w.y>p.y-1.4){", "if(Math.abs(w.x-p.x)<.4&&w.y<p.y+.15&&w.y>p.y-1.4){talkRes(k);return;")
rep("  const tx=Math.floor(w.x-FX)", "  if(contentTap(w))return;\n  const tx=Math.floor(w.x-FX)")
rep("cv.addEventListener('pointermove',e=>{", "cv.addEventListener('pointermove',e=>{if(DECO_M.on)DECO_M.pt=toWorld(e.clientX,e.clientY);")
rep("uiT-=rdt;", "contentTick(PAUSED?0:rdt*SPEED);uiT-=rdt;")

# ---------- HUD: 목표 카드 · 점 ----------
rep("function renderQuests(){if(G.lv<2){$('quests').innerHTML='';return}", "function renderQuests(){if(G.lv<2){$('quests').innerHTML=goalHTML();bindGoal();return}")
rep("$('quests').innerHTML=`<div class=\"qh wood\">", "$('quests').innerHTML=goalHTML()+`<div class=\"qh wood\">")
rep("$('quests').querySelectorAll('.qc,.qh').forEach(el=>el.onclick=()=>openModal('story'))", "$('quests').querySelectorAll('.qc,.qh').forEach(el=>el.onclick=()=>openModal('story'));bindGoal()")
rep("const dots={", "const facUp=FAC.some(f=>facLv(f.k)<facMax()&&G.coins>=facCost(f,facLv(f.k)).c&&G.gear>=facCost(f,facLv(f.k)).g);const dots={")
rep("build:buildable?'!':0,", "build:buildable||facUp?'!':0,")
rep("  TH.botL={};", "  TH.deco={};DECO.forEach(d=>TH.deco[d.id]=thumb(g=>{g.translate(50,104);g.scale(.92,.92);drawDeco(g,d.id,0)},100,110));\n  TH.botL={};")

# ---------- HTML: 대화창 ----------
rep('<div id="ask"></div>', '''<div id="ask"></div>
<div id="dlg"><div class="dtitle" id="dtitle"></div><div class="dbox"><div class="dpic" id="dpic"></div><div class="dmain"><div class="dname" id="dname"></div><div class="dtext" id="dtext"></div></div><div class="dnext">{{I:chevron-down}}</div></div><button class="dskip" id="dskip">건너뛰기 {{I:fast-forward}}</button></div>''')
rep("$('tankchip').onclick=", "$('tl').onclick=()=>openModal('missions');$('dlg').onclick=()=>nextLine();$('dskip').onclick=e=>{e.stopPropagation();endScene()};$('tankchip').onclick=")

# ---------- 아이콘 채우기 (모든 패치 후 한 번에) ----------
LUC = os.path.join(HERE, 'vendor', 'lucide')
def luc(n):
    t = open(os.path.join(LUC, n + '.svg'), encoding='utf-8').read()
    t = t[t.index('>', t.index('<svg')) + 1:t.rindex('</svg>')]
    return re.sub(r'\s+', ' ', t).strip()
names = set(n for n in re.findall(r"'([a-z][a-z0-9-]*)'", s) if os.path.exists(os.path.join(LUC, n + '.svg')))
names |= set(re.findall(r'\{\{I:([a-z0-9-]+)\}\}', s))
rep('const LI=__LUCIDE__;', 'const LI=' + json.dumps({n: luc(n) for n in sorted(names)}, ensure_ascii=False) + ';')
s = re.sub(r'\{\{I:([a-z0-9-]+)\}\}', lambda m: f'<svg class="li" viewBox="0 0 24 24" aria-hidden="true">{luc(m.group(1))}</svg>', s)
open(P, 'w', encoding='utf-8').write(s)
print('patch4 ok · icons', len(names))
