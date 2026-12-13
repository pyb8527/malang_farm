# -*- coding: utf-8 -*-
# 패치 9: 디테일 다듬기 — 스프라이트 잘림 방지 여백 · 뽑기 NEW 배지 · 로봇 겹침 방지
import sys
P = sys.argv[1]
s = open(P, encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt: raise SystemExit(f'[patch9] expected {cnt} got {n}: {old[:100]!r}')
    s = s.replace(old, new)

# ---------- 1) 모든 스프라이트에 자동 여백: 간판 · 그림자 · 굴뚝이 캔버스 밖으로 나가 잘리던 문제 ----------
rep("function sprite(w,h,ax,ay,fn){const c=document.createElement('canvas');",
    "function sprite(w,h,ax,ay,fn){const pd=Math.round(Math.min(26,Math.max(4,Math.max(w,h)*.14)));w+=pd*2;h+=pd*2;ax+=pd;ay+=pd;const c=document.createElement('canvas');")
# 타이틀 나무: 하드코딩된 크기 대신 스프라이트 실제 크기 사용
rep("g.drawImage(TREESPR[i%TREESPR.length].c,x-45*.8,y-128*.8,90*.8,140*.8)",
    "{const ts=TREESPR[i%TREESPR.length];g.drawImage(ts.c,x-ts.ax*.8,y-ts.ay*.8,ts.w*.8,ts.h*.8)}")

# ---------- 2) 뽑기 기계 NEW: 간판과 겹치지 않게 간판 위 말풍선 배지로 ----------
rep("if(G.tix>0){ctx.fillStyle='#E8534A';ctx.font='bold 13px Jua, sans-serif';ctx.textAlign='center';ctx.fillText('NEW!',P.GACHA.x*TS,P.GACHA.y*TS-130+Math.sin(t*4)*3)}",
    "if(G.tix>0)newBadge(P.GACHA.x*TS,P.GACHA.y*TS-146+Math.sin(t*4)*2.5,G.tix>99?'99+':''+G.tix)")
rep("function drawLampPost(g,on){",
    """function newBadge(x,y,n){ctx.save();ctx.translate(x,y);ctx.font='bold 12px Jua, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const tx='🎫 '+n,w=ctx.measureText(tx).width+22;
  ctx.fillStyle='rgba(60,20,10,.25)';ctx.beginPath();ctx.roundRect(-w/2,-9,w,20,10);ctx.fill();
  ctx.fillStyle='#E8534A';ctx.beginPath();ctx.roundRect(-w/2,-11,w,20,10);ctx.fill();
  ctx.beginPath();ctx.moveTo(-5,8);ctx.lineTo(5,8);ctx.lineTo(0,14);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#FFF';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-w/2,-11,w,20,10);ctx.stroke();
  ctx.fillStyle='#FFF';ctx.fillText(tx,0,-1);ctx.restore()}
function drawLampPost(g,on){""")

rep("woodSign(g,0,-114,'말랑 캡슐',{fs:9,h:12,bg:'#E3CFAE'})","woodSign(g,0,-116,'말랑 캡슐',{fs:11,h:15,bg:'#E3CFAE'})")

# ---------- 3) 로봇 겹침 방지 ----------
# 쉬는 자리: 로봇마다 고유한 자리(황금각 나선)로 흩어지게
rep("const base=c||{x:FX-1.4,y:FY+1+ORDER.indexOf(W.k)%4*1.2};goTo(W,{x:base.x+(Math.random()-.5)*1.4,y:base.y+(Math.random()-.5)*1.2},null)",
    "const i=Math.max(0,ORDER.indexOf(W.k)),a=i*2.39996,rd=.9+Math.sqrt(i)*.55,base=c===SPOT.home?{x:c.x-.6,y:c.y+1.7}:c||{x:FX-1.4,y:FY+2.4};goTo(W,{x:base.x+Math.cos(a)*rd*1.25+(Math.random()-.5)*.4,y:base.y+Math.sin(a)*rd*.8+(Math.random()-.5)*.3},null)")
rep("function idleAt(W,p,msg){W.cd=1.5;if(dist(W,p)>1.2)goTo(W,{x:p.x+(Math.random()-.5)*.8,y:p.y+.3},null);",
    "function idleAt(W,p,msg){W.cd=1.5;const i=Math.max(0,ORDER.indexOf(W.k)),a=i*2.39996,rd=.5+Math.sqrt(i)*.45;if(dist(W,p)>1.2+rd)goTo(W,{x:p.x+Math.cos(a)*rd*1.3,y:p.y+.3+Math.abs(Math.sin(a))*rd*.7},null);")
# 서 있는 로봇끼리 부드럽게 밀어내기 (이동 중인 로봇은 길을 유지)
rep("for(const k in R)updRobot(R[k],dt,T);",
    "for(const k in R)updRobot(R[k],dt,T);sepRobots(dt);")
rep("function idleNear(W,c){",
    """function sepRobots(dt){if(!dt)return;const L=Object.values(R).filter(W=>W.vis!==false&&W.st!=='charge'&&W.st!=='away');const D=.95;
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];let dx=B.x-A.x,dy=(B.y-A.y)*1.6;let d=Math.hypot(dx,dy);if(d>=D)continue;
    if(d<.001){dx=(i%2?1:-1)*.01;dy=.004;d=.011}const push=Math.min(.5,(D-d)*dt*2.4),ux=dx/d*push,uy=dy/d*push/1.6;
    const am=A.st!=='go',bm=B.st!=='go';if(!am&&!bm)continue;const fa=am&&bm?.5:am?1:0,fb=am&&bm?.5:bm?1:0;
    A.x-=ux*fa;A.y-=uy*fa;B.x+=ux*fb;B.y+=uy*fb}
  /* 쉬는 로봇이 뽑기 기계 · 우편부 건물 뒤에 가려지지 않게 */
  const SOL=[[P.GACHA.x,P.GACHA.y-.2,1.25],[P.HOME.x-1.1,P.HOME.y-.8,1.35],[P.HOME.x+1.1,P.HOME.y-.8,1.35]];
  for(const W of L){if(W.st!=='idle')continue;for(const [sx,sy,sr] of SOL){const dx=W.x-sx,dy=W.y-sy,d=Math.hypot(dx,dy);if(d<sr){const k=Math.min(.6,(sr-d)*dt*3)/Math.max(d,.01);W.x+=dx*k;W.y+=(d<.01?.01:dy*k)+Math.abs(dx*k)*.2}}}}
function idleNear(W,c){""")

# ---------- 4) 큰 숫자 줄여 쓰기: 코인이 길어지면 윗줄이 넘쳐 설정 버튼이 날짜 위로 내려오던 문제 ----------
rep("$('coins').textContent=G.coins.toLocaleString();$('tix').textContent=G.tix;$('gears').textContent=G.gear;", "$('coins').textContent=fmtN(G.coins);$('tix').textContent=fmtN(G.tix,1e4);$('gears').textContent=fmtN(G.gear,1e4);fitHUD();")
rep("let bannerT=0;", """let fitK='';function fitHUD(){const tr=document.getElementById('tr'),a=document.getElementById('achbtn'),b=document.getElementById('setbtn');if(!tr||!a||!b)return;
  const k=innerWidth+'|'+$('coins').textContent+'|'+$('tix').textContent+'|'+$('gears').textContent;if(k===fitK)return;fitK=k;tr.classList.remove('t1','t2');
  for(const c of['t1','t2']){if(b.offsetTop<=a.offsetTop+4&&a.offsetTop<30)break;tr.classList.add(c)}}
let bannerT=0;""")
rep("let bannerT=0;", """const fmtN=(n,th=1e5)=>n<th?n.toLocaleString():n<1e8?(n<1e6?(Math.floor(n/1000)/10).toFixed(1).replace(/\\.0$/,''):Math.floor(n/1e4).toLocaleString())+'만':(Math.floor(n/1e6)/100).toFixed(2).replace(/\\.?0+$/,'')+'억';
let bannerT=0;""")

# ---------- 5) 씨앗 칸: 넘칠 때만 오른쪽 페이드 ----------
rep("function idleNear(W,c){", """function hotFade(){const h=document.getElementById('hotbar');if(!h)return;h.classList.toggle('ovf',h.scrollWidth>h.clientWidth+2);h.classList.toggle('end',h.scrollLeft+h.clientWidth>=h.scrollWidth-4);if(!h.dataset.fd){h.dataset.fd=1;h.addEventListener('scroll',hotFade,{passive:true})}}
function idleNear(W,c){""")
rep("renderQuests();renderParty();renderHotbar()}", "renderQuests();renderParty();renderHotbar();hotFade()}")

# ---------- 6) 간판 글씨: 화면에서 너무 작으면(폰 · 축소) 간판을 키워 다시 그림 ----------
# 스프라이트를 만들 때 woodSign 위치를 기록해 두고, 그릴 때 화면상 글자 크기가 SIGN_MIN보다 작으면 같은 자리에 크게 덧그린다.
rep("ay+=pd;const c=document.createElement('canvas');", "ay+=pd;const SR0=SPREC;SPREC=[];const c=document.createElement('canvas');")
rep("g.translate(ax,ay);fn(g);return{c,w,h,ax,ay}}", "g.translate(ax,ay);let sg;try{fn(g)}finally{sg=SPREC;SPREC=SR0}return{c,w,h,ax,ay,signs:sg.length?sg.map(q=>({...q,x:q.x-ax,y:q.y-ay})):null}}")
rep("const blit=(s,x,y,sc=1)=>ctx.drawImage(s.c,x-s.ax*sc,y-s.ay*sc,s.w*sc,s.h*sc);",
    "const blit=(s,x,y,sc=1)=>{ctx.drawImage(s.c,x-s.ax*sc,y-s.ay*sc,s.w*sc,s.h*sc);if(s.signs)signOver(ctx,s,x,y,sc)};")
rep("function blit2(g,s,x,y){g.drawImage(s.c,x-s.ax,y-s.ay,s.w,s.h)}", "function blit2(g,s,x,y){g.drawImage(s.c,x-s.ax,y-s.ay,s.w,s.h);if(s.signs&&g===ctx)signOver(g,s,x,y,1)}")
rep("function woodSign(g,cx,cy,txt,o={}){", """let SPREC=null;const SIGN_MIN=()=>innerWidth<700?12.5:11;
function signK(g,fs){const m=g.getTransform(),px=fs*Math.hypot(m.a,m.b)/(DPR||1);return px<SIGN_MIN()?Math.min(2.6,SIGN_MIN()/px):1}
function signOver(g,s,x,y,sc){for(const q of s.signs){g.save();g.translate(x+q.x*sc,y+q.y*sc);g.scale(sc*q.s,sc*q.s);const k=signK(g,q.o.fs||13);if(k>1.02){g.scale(k,k);woodSign0(g,0,0,q.txt,q.o)}g.restore()}}
function woodSign(g,cx,cy,txt,o={}){if(SPREC){const m=g.getTransform();SPREC.push({x:(m.a*cx+m.c*cy+m.e)/SS,y:(m.b*cx+m.d*cy+m.f)/SS,s:Math.hypot(m.a,m.b)/SS,txt,o})}
  else if(g===ctx){const k=signK(g,o.fs||13);if(k>1.02){g.save();g.translate(cx,cy);g.scale(k,k);woodSign0(g,0,0,txt,o);g.restore();return}}
  woodSign0(g,cx,cy,txt,o)}
function woodSign0(g,cx,cy,txt,o={}){""")

# ---------- CSS ----------
import os
k = s.rindex('</style>')
s = s[:k] + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'skin3.css'), encoding='utf-8').read() + '\n' + s[k:]

open(P, 'w', encoding='utf-8').write(s); print('patch9 ok')
