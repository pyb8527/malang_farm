# -*- coding: utf-8 -*-
# 패치 1: 데이터 · 상태 · 로봇 그리기 · 메카닉
import sys
SRC, DST = sys.argv[1], sys.argv[2]
s = open(SRC, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'[patch1] expected {cnt} got {n}: {old[:90]!r}')
    s = s.replace(old, new)

# ---------- 로봇 데이터 ----------
rep("base:[6,6,6,6,8]}\n};", r"""base:[6,6,6,6,8]},
  g:{name:'개굴',en:'Gaegul',sp:'개구리',r:'R',m:'#C8F0A0',s:'#A6DC78',o:'#4E9A3A',a:'#FFE066',i:'#F2FFD8',job:'water',pas:'비 감지 센서: 비 오는 날엔 이동 속도 +40%',base:[5,5,6,6,5]},
  c:{name:'삐삐',en:'Pippi',sp:'병아리',r:'R',m:'#FFF0A0',s:'#FFE070',o:'#C9A020',a:'#FF9A4A',i:'#FFFBE0',job:'plant',pas:'부지런한 아침: 아침(6~10시)엔 작업 속도 +50%',base:[6,3,6,6,6]},
  f:{name:'코코',en:'Koko',sp:'여우',r:'SR',m:'#FFC08A',s:'#F5A268',o:'#C0602A',a:'#FFE066',i:'#FFF4E8',job:'market',pas:'흥정의 달인: 시장 판매 금액 +25%',base:[8,5,5,5,6]},
  x:{name:'뭉치',en:'Mungchi',sp:'판다',r:'SR',m:'#F4F6FA',s:'#DCE1EA',o:'#4A4F62',a:'#7CE08A',i:'#3A3F52',job:'build',pas:'대나무 파워: 건설 속도 +60%',base:[4,9,5,6,4]},
  u:{name:'유니',en:'Uni',sp:'유니콘',r:'SSR',m:'#FFF4FC',s:'#F0DDF5',o:'#A86ACB',a:'#FF8FD0',i:'#FFD6F0',job:'quest',pas:'무지개 축복: 행운 효과 2배, 사연 보상 +30%',base:[7,5,6,6,9]},
  d:{name:'미르',en:'Mir',sp:'아기 용',r:'SSR',m:'#B8F0E0',s:'#8EDCC4',o:'#2E8A70',a:'#FFB347',i:'#FFE9A8',job:'build',pas:'하늘을 나는 용: 날아다녀서 이동 +50%, 건설 +80%',base:[8,8,5,6,5]}
};""")
rep("const ORDER=['m','w','n','r','p','h','t','o'];", "const ORDER=['m','w','n','r','g','c','p','h','t','f','x','o','u','d'];")

rep(r"""{id:'rocket',n:'로켓 부스터',slot:'back',r:'SSR',st:{spd:4,bat:1},d:'속도 +4, 슝!'}""",
r"""{id:'rocket',n:'로켓 부스터',slot:'back',r:'SSR',st:{spd:4,bat:1},d:'속도 +4, 슝!'},
 {id:'beret',n:'화가 베레모',slot:'hat',r:'R',st:{luk:2,dex:1},d:'영감이 샘솟아요'},
 {id:'headset',n:'무전 헤드셋',slot:'hat',r:'SR',st:{spd:2,dex:2},sp:{carry:6},d:'배달 적재 +6'},
 {id:'basket',n:'대나무 바구니',slot:'tool',r:'R',st:{pow:1,luk:1},sp:{harvest:.25},d:'수확 +25%'},
 {id:'scanner',n:'사연 스캐너',slot:'tool',r:'SR',st:{luk:2,dex:2},sp:{quest:.25},d:'사연 +25%'},
 {id:'cape',n:'바람 망토',slot:'back',r:'R',st:{spd:2,luk:1},sp:{move:.1},d:'이동 속도 +10%'},
 {id:'umbrella',n:'우산 드론',slot:'back',r:'SR',st:{bat:3,spd:1},d:'비가 와도 끄떡없어요'}""")

# ---------- 상태 / 저장 ----------
rep("const newBot=(k,job)=>({lv:1,xp:0,star:1,", "const newBot=(k,job)=>({lv:1,xp:0,star:1,pts:0,alloc:[0,0,0,0,0],")
rep("tut:0,seq:0,pity:0}}", "tut:0,seq:0,pity:0,pityE:0,gear:0,ach:{},cnt:{},rain:0,last:Date.now(),firstFree:1}}")
rep("let G;try{const s=JSON.parse(localStorage.getItem('mallang-farm-v3'));",
    "const SAVEKEY='mallang-farm-v3';let RESET=false;\nlet G;try{const s=JSON.parse(localStorage.getItem(SAVEKEY));")
rep("CROPS.forEach(c=>{if(!G.mult[c.id])G.mult[c.id]=1});G.reqs.forEach(r=>r.taken=null);",
r"""CROPS.forEach(c=>{if(!G.mult[c.id])G.mult[c.id]=1});G.reqs.forEach(r=>r.taken=null);
// 이전 세이브 이전 (v3 초기 버전 호환)
for(const k in G.bots){const b=G.bots[k];if(!b.alloc)b.alloc=[0,0,0,0,0];if(b.pts==null)b.pts=Math.max(0,b.lv-1)}
G.items.forEach(it=>{if(it.lv==null)it.lv=0;if(it.sub===undefined)it.sub=rollSub(EB[it.id].r);if(it.lock==null)it.lock=false});
if(!G.ach)G.ach={};if(!G.cnt)G.cnt={};if(G.gear==null)G.gear=0;if(G.pityE==null)G.pityE=0;if(G.firstFree==null)G.firstFree=0;if(G.rain==null)G.rain=0;
const LAST=G.last||Date.now();""")
rep("const save=()=>{try{localStorage.setItem('mallang-farm-v3',JSON.stringify(G))}catch(e){}};",
    "const save=()=>{if(RESET||TITLE)return;try{G.last=Date.now();localStorage.setItem(SAVEKEY,JSON.stringify(G))}catch(e){}};")

# 스탯 계산 (기본 성장 + 배분 포인트 + 장비/강화/보조옵션)
rep("function stat(k,i){const b=G.bots[k],base=CH[k].base[i];let v=base*(1+.05*(b.lv-1))*(1+.12*(b.star-1));for(const s of['hat','tool','back']){const it=b.eq[s]&&itemOf(b.eq[s]);if(it)v+=(EB[it.id].st[STATK[i]]||0)}return Math.round(v*10)/10}",
r"""const capLv=b=>10+b.star*10;
const enh=it=>1+.15*(it.lv||0);
function statBase(k,i){const b=G.bots[k];return CH[k].base[i]*(1+.035*(b.lv-1))*(1+.12*(b.star-1))}
function statEq(k,i){const b=G.bots[k];let v=0;for(const s of['hat','tool','back']){const it=b.eq[s]&&itemOf(b.eq[s]);if(it){v+=(EB[it.id].st[STATK[i]]||0)*enh(it);if(it.sub&&it.sub.s===STATK[i])v+=it.sub.v}}return v}
function stat(k,i,extra=0){const b=G.bots[k];return Math.round((statBase(k,i)+((b.alloc[i]||0)+extra)*.5+statEq(k,i))*10)/10}
const power=k=>Math.round([0,1,2,3,4].reduce((a,i)=>a+stat(k,i),0)*10+G.bots[k].star*50);
function rollSub(r){const v={N:1,R:1.5,SR:2,SSR:3}[r]*(.6+Math.random()*.4);return{s:STATK[Math.floor(Math.random()*5)],v:Math.max(.5,Math.round(v*2)/2)}}""")
rep("if(key!=='carry'&&key!=='solar'&&key!=='double'&&key!=='quest')", "if(key!=='carry'&&key!=='solar'&&key!=='double'&&key!=='quest'&&key!=='move')")

# ---------- 로봇 그리기: 새 종 ----------
rep("  if(eq.back==='pack')fs(g,RR(-30,-48,60,34,12),'#B98A56','#5E3A1E',2.5);",
r"""  if(eq.back==='pack')fs(g,RR(-30,-48,60,34,12),'#B98A56','#5E3A1E',2.5);
  if(eq.back==='cape'){const w1=Math.sin(t*6)*3,w2=Math.sin(t*6)*4;const cp=PP(`M -18 -40 Q 0 -44 18 -40 Q ${28+w1} -14 ${24+w2} 4 Q 0 ${8+Math.sin(t*5)*2} ${-24-w2} 4 Q ${-28-w1} -14 -18 -40 Z`);fs(g,cp,'#7CC8FF','#24507E',2.5);shade(g,cp,E(0,6,30,10),'#5FA8EA')}
  if(eq.back==='umbrella'){g.save();g.translate(-22,-58);g.rotate(-.28+Math.sin(t*2)*.04);fs(g,RR(-1.5,0,3,40,1.5),'#5E3A1E');const um=PP('M -30 0 Q -28 -26 0 -28 Q 28 -26 30 0 Q 22 -6 15 0 Q 8 -6 0 0 Q -8 -6 -15 0 Q -22 -6 -30 0 Z');fs(g,um,'#FF8FB0','#A8325A',2.5);shade(g,um,PP('M -6 -30 L 6 -30 L 4 0 L -4 0 Z'),'#FFFFFF');g.restore()}
  if(k==='d'){const fl=Math.sin(t*(o.moving?14:3))*.25;for(const s of[-1,1]){g.save();g.translate(s*16,-40);g.rotate(s*(-.3+fl));fs(g,PP(`M 0 0 L ${s*30} -26 L ${s*34} -6 L ${s*26} 2 L ${s*16} -2 L ${s*8} 6 Z`),c.s,OL,LW*2);g.strokeStyle=OL;g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.lineTo(s*26,2);g.moveTo(0,0);g.lineTo(s*34,-6);g.stroke();g.restore()}}""")

rep("  if(k==='r')fs(g,E(22,-12,9,8),'#FFFFFF',OL,LW*2),fs(g,E(22,-12,9,8),'#FFFFFF');",
r"""  if(k==='r')fs(g,E(22,-12,9,8),'#FFFFFF',OL,LW*2),fs(g,E(22,-12,9,8),'#FFFFFF');
  if(k==='f'){const tw=Math.sin(t*3)*4;const tl=PP(`M 12 -10 C 40 -8 ${56+tw} -30 ${50+tw} -54 C ${46+tw} -64 ${32+tw} -60 ${30+tw} -50 C 30 -36 22 -24 12 -10 Z`);fs(g,tl,c.m,OL,LW*2);shade(g,tl,E(38+tw,-22,12,20),c.s);shade(g,tl,E(48+tw,-56,13,11),'#FFFFFF')}
  if(k==='u'){const tw=Math.sin(t*3)*4,mc=['#FF8FC8','#FFD84D','#7CE08A','#7CC8FF','#B7A8FF'];g.lineCap='round';for(const pass of[0,1])mc.forEach((col,i)=>{g.beginPath();g.moveTo(12,-12+i*1.6);g.quadraticCurveTo(34+i*2,-14+i,28+tw+i*3,-36+i*5);g.lineWidth=pass?4.6:8;g.strokeStyle=pass?col:OL;g.stroke()})}
  if(k==='d'){const tw=Math.sin(t*2.5)*3;fs(g,PP(`M 10 -6 C 34 -2 ${48+tw} -6 ${56+tw} -24 C ${48+tw} -14 30 -14 14 -18 Z`),c.m,OL,LW*2);for(let i=0;i<3;i++){const x=22+i*10+tw*i/3,y=-12-i*3;fs(g,PP(`M ${x-4} ${y} L ${x} ${y-9} L ${x+4} ${y-1} Z`),c.i,OL,1.8)}}
  if(k==='x')fs(g,E(20,-10,7,7),'#3A3F52',OL,LW*2);
  if(k==='c')for(const a of[-1,0,1])fs(g,xf(E(0,-8,4,9),18,-12,60+a*30),c.m,OL,LW*2);""")

rep("  S.push([BODYP,c.m]);S.push([HEADP,c.m]);",
r"""  if(k==='g'){for(const s of[-1,1])S.push([E(s*21,-94,13,12),c.m])}
  if(k==='c'){S.push([earRot(PP('M -2 -95 Q -12 -110 -6 -116 Q 0 -108 2 -95 Z'),0,-95,ear*.1),c.m]);S.push([earRot(PP('M 1 -95 Q 6 -114 14 -112 Q 8 -104 5 -94 Z'),0,-95,ear*.1),c.m])}
  if(k==='f'){for(const s of[-1,1])S.push([earRot(PP(`M ${s*38} -74 L ${s*46} -118 L ${s*10} -92 Z`),s*28,-86,ear*s*.12),c.m])}
  if(k==='x'){for(const s of[-1,1])S.push([E(s*30,-89,13,13),'#3A3F52'])}
  if(k==='u'){const mc=['#FF8FC8','#FFD84D','#7CE08A','#7CC8FF','#B7A8FF'];for(let i=0;i<5;i++)S.push([E(-36+i*6,-82-i*4,9,8),mc[i]]);for(const s of[-1,1])S.push([earRot(PP(`M ${s*32} -82 L ${s*36} -106 L ${s*16} -92 Z`),s*26,-88,ear*s*.1),c.m]);S.push([PP('M -7 -93 L 0 -132 L 7 -93 Z'),'#FFE08A'])}
  if(k==='d'){for(const s of[-1,1]){S.push([PP(`M ${s*14} -92 Q ${s*20} -114 ${s*30} -122 Q ${s*30} -104 ${s*26} -90 Z`),c.i]);S.push([E(s*42,-70,7,12,s*.5),c.s])}}
  S.push([BODYP,c.m]);S.push([HEADP,c.m]);""")
rep("const fc=k==='p'?'#FFB347':c.m;", "const fc=k==='p'||k==='c'?'#FFB347':k==='x'?'#3A3F52':c.m;")
rep("const armP=(k==='p'||k==='o')?E(0,11,8,15):ARMP;", "const armP=(k==='p'||k==='o'||k==='c')?E(0,11,8,15):ARMP;")
rep("  if(k==='h')for(const s of[-1,1])fs(g,E(s*27,-92,4.5,4.5),'#FFB3C1');",
r"""  if(k==='h')for(const s of[-1,1])fs(g,E(s*27,-92,4.5,4.5),'#FFB3C1');
  if(k==='g')for(const s of[-1,1]){fs(g,E(s*21,-97,7,7),'#26305E','#141A3A',1.6);g.fillStyle=c.a;g.fill(E(s*21,-97,3,3));g.fillStyle='rgba(255,255,255,.85)';g.fill(E(s*21+2,-99,1.4,1.4))}
  if(k==='f')for(const s of[-1,1])fs(g,earRot(PP(`M ${s*34} -80 L ${s*40} -108 L ${s*18} -92 Z`),s*28,-86,ear*s*.12),c.i);
  if(k==='x')for(const s of[-1,1])fs(g,E(s*30,-89,6,6),'#5A607A');
  if(k==='u'){for(const s of[-1,1])fs(g,earRot(PP(`M ${s*29} -86 L ${s*32} -100 L ${s*20} -92 Z`),s*26,-88,ear*s*.1),c.i);g.strokeStyle='#D9A520';g.lineWidth=1.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-5+i*1.5,-100-i*8);g.lineTo(5-i*1.5,-104-i*8);g.stroke()}}
  if(k==='c'||k==='g'||k==='d')fs(g,E(0,-17,11.5,10.5),c.i);
  if(k==='f'||k==='x')fs(g,E(0,-16,11.5,11),'#FFFFFF');
  if(k==='d'){g.strokeStyle=c.s;g.lineWidth=1.6;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-8,-24+i*5);g.lineTo(8,-24+i*5);g.stroke()}}""")
rep("  // 바이저 + 얼굴\n", "  if(k==='x')for(const s of[-1,1])fs(g,E(s*21,-57,16,18,s*-.4),'#3A3F52');\n  // 바이저 + 얼굴\n")
rep("  sil(g,[[LA,c.m],[RA,c.m]],OL,LW*.85);", "  const ac=k==='x'?'#3A3F52':c.m;sil(g,[[LA,ac],[RA,ac]],OL,LW*.85);")

# 모자 · 도구 · 등 장비 그리기
rep("  else if(h==='crown'){",
r"""  else if(h==='beret'){fs(g,PP('M -24 2 Q -30 -16 -4 -20 Q 26 -22 24 -4 Q 22 4 -24 2 Z'),'#E8534A','#6E1E18',2.4);fs(g,RR(-1.5,-26,3,7,1.5),'#6E1E18');g.fillStyle='rgba(255,255,255,.35)';g.fill(E(-8,-12,7,3,-.3))}
  else if(h==='headset'){g.strokeStyle='#3B4560';g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(0,22,42,Math.PI*1.13,Math.PI*1.87);g.stroke();g.strokeStyle='#9AA6BF';g.lineWidth=2;g.stroke();for(const s of[-1,1])fs(g,RR(s*40-7,10,14,22,6),'#7CC8FF','#24507E',2.2);g.strokeStyle='#3B4560';g.lineWidth=2.5;g.beginPath();g.moveTo(-40,28);g.quadraticCurveTo(-34,44,-16,42);g.stroke();fs(g,E(-15,42,3.5,3),'#E8534A')}
  else if(h==='crown'){""")
rep("  else if(id==='multi'){",
r"""  else if(id==='basket'){fs(g,PP('M -10 -10 L 10 -10 L 7 4 L -7 4 Z'),'#D9A866','#7A5530',1.8);g.strokeStyle='#7A5530';g.lineWidth=1.6;g.beginPath();g.arc(0,-10,8,Math.PI,0);g.stroke();fs(g,E(-3,-11,3,3),'#FF9A4A');fs(g,E(3,-12,3,3),'#FF6B6B')}
  else if(id==='scanner'){fs(g,RR(-7,-14,14,20,4),'#E8EEF5','#3B4560',1.8);fs(g,RR(-5,-12,10,9,2),'#26305E');g.fillStyle='#7CE08A';g.fillRect(-4,-9,8,1.5);fs(g,E(0,2,2.5,2.5),'#E8534A')}
  else if(id==='multi'){""")
rep("    else if(id==='rocket'){",
r"""    else if(id==='cape'){fs(g,PP('M -18 -62 Q 0 -66 18 -62 Q 30 -30 26 -8 Q 0 -2 -26 -8 Q -30 -30 -18 -62 Z'),'#7CC8FF','#24507E',3);g.fillStyle='#5FA8EA';g.fill(E(0,-12,22,6))}
    else if(id==='umbrella'){g.translate(0,-24);fs(g,RR(-2,-10,4,40,2),'#5E3A1E');fs(g,PP('M -36 -6 Q -34 -38 0 -40 Q 34 -38 36 -6 Q 26 -14 18 -6 Q 9 -14 0 -6 Q -9 -14 -18 -6 Q -26 -14 -36 -6 Z'),'#FF8FB0','#A8325A',3)}
    else if(id==='rocket'){""")

# ---------- 메카닉 ----------
rep("const speedOf=W=>(1.5+stat(W.k,0)*.13)*(bot(W.k).bat<=0?.45:1)*(W.k==='o'&&isNight()?1.3:1);",
    "const speedOf=W=>Math.min(5.5,1.5+stat(W.k,0)*.13)*(bot(W.k).bat<=0?.45:1)*(W.k==='o'&&isNight()?1.3:1)*(W.k==='g'&&G.rain>0?1.4:1)*(W.k==='d'?1.5:1)*(1+eqSp(W.k,'move'));")
rep("const dexMul=(W,job)=>8/(stat(W.k,2)+3)*(trait(W,job)?.6:1)/(1+eqSp(W.k,job))/(W.k==='o'&&isNight()?1.6:1);",
    "const dexMul=(W,job)=>8/(stat(W.k,2)+3)*(trait(W,job)?.6:1)/(1+eqSp(W.k,job))/(W.k==='o'&&isNight()?1.6:1)/(W.k==='c'&&G.time>.25&&G.time<.42?1.5:1);")
rep("const luck=W=>stat(W.k,4)*.025+(W.k==='w'?.075:0);",
    "const luck=W=>Math.min(.6,(stat(W.k,4)*.025+(W.k==='w'?.075:0))*(W.k==='u'?2:1));")
rep("function gainBotXP(W,x){const b=bot(W.k);if(b.lv>=20)return;b.xp+=x;while(b.lv<20&&b.xp>=b.lv*12){b.xp-=b.lv*12;b.lv++;floatT(W,`${CH[W.k].name} Lv ${b.lv}!`,'#3E9E70');W.hop=1;bump()}}",
r"""function gainBotXP(W,x){addBotXP(W.k,x,W)}
function addBotXP(k,x,W){const b=G.bots[k],cap=capLv(b);if(b.lv>=cap){b.xp=Math.min(b.xp+x,b.lv*12);return}b.xp+=x;let up=0;
  while(b.lv<cap&&b.xp>=b.lv*12){b.xp-=b.lv*12;b.lv++;b.pts=(b.pts||0)+1;up++}if(b.lv>=cap)b.xp=Math.min(b.xp,b.lv*12);
  if(up){W=W||R[k];if(W){floatT(W,`${CH[k].name} Lv ${b.lv}! ✨`,'#3E9E70');W.hop=1;fx(W.x,W.y-.8,'spark',10)}beep(990,.1,'triangle',.04,1480);bump()}}""")
rep("if(W.k==='r')v=Math.round(v*1.15);", "if(W.k==='r')v=Math.round(v*1.15);if(W.k==='f')v=Math.round(v*1.25);")
rep("const rate=(stat(W.k,1)+3)/8*(trait(W,'build')?1.7:1)*(1+eqSp(W.k,'build'));",
    "const rate=(stat(W.k,1)+3)/8*(trait(W,'build')?1.7:1)*(1+eqSp(W.k,'build'))*(W.k==='x'?1.6:W.k==='d'?1.8:1);")
rep("const flying=W.k==='m'&&W.moving&&b.job==='water';", "const flying=(W.k==='m'&&W.moving&&b.job==='water')||(W.k==='d'&&W.moving);")
rep("if(W.k==='r')c=Math.round(c*1.2);", "if(W.k==='r')c=Math.round(c*1.2);if(W.k==='u')c=Math.round(c*1.3);G.cnt.quest=(G.cnt.quest||0)+1;")
rep("G.store[c.id]=(G.store[c.id]||0)+n;g.c=null;", "G.store[c.id]=(G.store[c.id]||0)+n;G.cnt.harv=(G.cnt.harv||0)+n;g.c=null;")
rep("G.lv++;G.tix+=2;\n    const un=['🎫 뽑기권 +2'];", "G.lv++;G.tix+=2;G.gear+=10;\n    const un=['🎫 뽑기권 +2 · 🔩 부품 +10'];")
# 충전은 로봇 수가 많아졌으니 조금 빠르게
rep("b.bat=Math.min(100,b.bat+dt*(16-7*dayInfo().night)*(W.k==='n'?1.6:1));", "b.bat=Math.min(100,b.bat+dt*(22-9*dayInfo().night)*(W.k==='n'?1.6:1));")

open(DST, 'w', encoding='utf-8').write(s)
print('patch1 ok')
