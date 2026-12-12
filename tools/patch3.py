# -*- coding: utf-8 -*-
# 패치 3: 월드맵 비주얼 (바닥 · 나무 · 연못 · 색보정 · 말풍선 · 앰비언트)
import sys
P = sys.argv[1]
s = open(P, encoding='utf-8').read()

def seg(start, end, new):
    global s
    a = s.find(start); b = s.find(end, a + 1)
    if a < 0 or b < 0 or s.count(start) != 1:
        raise SystemExit(f'[patch3] seg fail: {start[:60]!r}')
    s = s[:a] + new + s[b:]

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit(f'[patch3] expected {cnt} got {n}: {old[:90]!r}')
    s = s.replace(old, new)

# ---------- 나무: 덩어리 음영 · 림라이트 · 다양한 수종 ----------
seg("function drawTree(g,v){", "function drawCottage(", r"""const TPAL=[{c0:'#5FAE6A',c1:'#7DC985',c2:'#B0E6A6',ol:'#3A7F4D'},{c0:'#6AB56A',c1:'#8FD38A',c2:'#C4EDAA',ol:'#3E8650'},{c0:'#55A579',c1:'#74C397',c2:'#A9E2BE',ol:'#33795A'},{c0:'#8AAF57',c1:'#A9CB6C',c2:'#D6EBA2',ol:'#5A7C33'},{c0:'#E48AAE',c1:'#F6B3CB',c2:'#FFE0EA',ol:'#AE5479'}];
function drawTree(g,v){
  g.fillStyle='rgba(38,70,44,.2)';g.fill(E(4,0,36,11));g.fillStyle='rgba(38,70,44,.14)';g.fill(E(4,0,24,7));
  if(v.kind==='pine'){
    fs(g,PP('M -6 0 Q -5 -10 -4 -20 L 4 -20 Q 5 -10 7 0 Q 0 3 -6 0 Z'),'#B07A4E','#5E3B22',2.4);
    const T=[[-14,34],[-34,28],[-52,22],[-68,15]];
    for(let i=0;i<T.length;i++){const [y,w]=T[i];const p=PP(`M ${-w} ${y} Q ${-w*.4} ${y-14} 0 ${y-30} Q ${w*.4} ${y-14} ${w} ${y} Q 0 ${y+9} ${-w} ${y} Z`);
      fs(g,p,'#5FAF72','#2F6E45',2.6);g.save();g.clip(p);g.fillStyle='#4C9A61';g.fill(E(w*.45,y+2,w*.8,10));g.fillStyle='#8ED39A';g.fill(E(-w*.45,y-12,w*.35,6,-.5));g.restore()}
    g.fillStyle='rgba(255,255,255,.55)';g.fill(E(-3,-92,3,2));return}
  const Q=TPAL[v.pal||0];
  fs(g,PP('M -8 0 Q -6 -12 -5 -32 L 5 -32 Q 6 -12 9 0 Q 0 4 -8 0 Z'),'#B98256','#6B4527',2.4);
  g.strokeStyle='rgba(107,69,39,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(-1,-6);g.lineTo(0,-24);g.moveTo(3,-4);g.lineTo(3,-14);g.stroke();
  const C=[[0,-58,32,27],[-22,-44,19,16],[22,-46,19,16],[-12,-76,20,17],[13,-74,20,18],[0,-88,15,12],[-26,-60,14,13],[26,-62,14,13]];
  const U=new Path2D();for(const c of C)U.addPath(E(...c));
  g.lineJoin='round';g.lineWidth=5.2;g.strokeStyle=Q.ol;for(const c of C)g.stroke(E(...c));
  g.fillStyle=Q.c1;g.fill(U);
  g.save();g.clip(U);
  g.fillStyle=Q.c0;g.fill(E(10,-34,40,20));g.fill(E(26,-56,14,22));
  for(const [x,y,r] of[[-14,-62,9],[6,-80,10],[-24,-46,7],[18,-60,8],[-4,-46,8]]){g.fillStyle=Q.c2;g.fill(E(x-2,y-3,r,r*.75))}
  g.fillStyle=Q.c1;for(const [x,y,r] of[[-12,-58,6],[8,-76,7],[16,-56,5]])g.fill(E(x+1,y+2,r,r*.7));
  g.fillStyle='rgba(255,255,255,.35)';for(const [x,y] of[[-16,-70],[-6,-86],[-28,-52],[2,-66]])g.fill(E(x,y,2.4,1.6));
  g.restore();
  if(v.pal===4){g.fillStyle='#FFF5F8';for(const [x,y] of[[-18,-50],[12,-70],[22,-48],[-6,-84],[-26,-64],[4,-58]])g.fill(E(x,y,2.6,2.6));g.fillStyle='#F07AA4';for(const [x,y] of[[-18,-50],[12,-70],[22,-48],[-6,-84]])g.fill(E(x,y,1,1))}
  if(v.fruit)for(const [x,y] of[[-16,-46],[10,-38],[20,-60],[-4,-62],[-24,-62]]){fs(g,E(x,y,4.4,4.4),'#FF6F6F','#A8323A',1.4);g.fillStyle='rgba(255,255,255,.7)';g.fill(E(x-1.5,y-1.6,1.4,1.1))}
}
""")
seg("const TREESPR=[];", "/* ---------- 바닥 레이어 ---------- */", r"""const TREESPR=[];
function makeTreeSprites(){const V=[{kind:'pine'},{kind:'pine'},{kind:'round',pal:0},{kind:'round',pal:1},{kind:'round',pal:2},{kind:'round',pal:3},{kind:'round',pal:4},{kind:'round',pal:1,fruit:1}];
  V.forEach(v=>TREESPR.push(sprite(96,150,48,136,g=>drawTree(g,v))));
  let sd=23;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  TREES.forEach(t=>{if(t.v.kind==='pine'){t.sp=TREESPR[r()<.5?0:1];return}if(t.v.fruit){t.sp=TREESPR[7];return}const q=r();t.sp=TREESPR[q<.06?6:q<.3?5:q<.55?4:q<.8?3:2]})}

""")

# ---------- 바닥: 노이즈 잔디 · 부드러운 흙길 · 꽃 군락 · 돌 ----------
seg("function buildGround(){", "/* ---------- 정적 건물 스프라이트 ---------- */", r"""function buildGround(){
  const c=document.createElement('canvas');c.width=WW*TS*GS;c.height=WH*TS*GS;const g=c.getContext('2d');g.scale(GS,GS);
  let sd=91;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;const W=WW*TS,H=WH*TS;
  // 1. 잔디 색 변화 (값 노이즈 2옥타브 → 부드럽게 확대)
  const nw=WW*3,nh=WH*3,nc=document.createElement('canvas');nc.width=nw;nc.height=nh;const ng=nc.getContext('2d'),im=ng.createImageData(nw,nh);
  const lat=()=>{const L=new Map();return(i,j)=>{const k=i*1009+j;if(!L.has(k))L.set(k,r());return L.get(k)}};const L1=lat(),L2=lat(),L3=lat();
  const vn=(f,x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),a=f(i,j),b=f(i+1,j),cc=f(i,j+1),d=f(i+1,j+1);return a+(b-a)*sx+(cc-a)*sy+(a-b-cc+d)*sx*sy};
  const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const C0=hx('#86C46A'),C1=hx('#A0D683'),C2=hx('#B9E49B'),C3=hx('#C9E89E');
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const v=.55*vn(L1,x/10,y/10)+.3*vn(L2,x/4,y/4)+.15*vn(L3,x/1.6,y/1.6);let A,B,t;
    if(v<.42){A=C0;B=C1;t=v/.42}else if(v<.72){A=C1;B=C2;t=(v-.42)/.3}else{A=C2;B=C3;t=(v-.72)/.28}t=Math.max(0,Math.min(1,t));
    const o=(y*nw+x)*4;for(let k=0;k<3;k++)im.data[o+k]=A[k]+(B[k]-A[k])*t;im.data[o+3]=255}
  ng.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(nc,0,0,W,H);
  // 2. 미세한 결
  for(let i=0;i<5200;i++){const x=r()*W,y=r()*H;g.fillStyle=r()<.5?'rgba(255,255,230,.10)':'rgba(40,90,40,.08)';g.fillRect(x,y,2,2)}
  // 3. 흙길 (그림자 가장자리 → 흙 → 밝은 가운데)
  const drawPaths=(w,col,blur,sc)=>{g.save();if(blur){g.shadowColor=sc;g.shadowBlur=blur}g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';for(const pl of PATHS){g.beginPath();pl.forEach(([x,y],i)=>i?g.lineTo(x*TS,y*TS):g.moveTo(x*TS,y*TS));g.stroke()}g.restore()};
  drawPaths(64,'rgba(90,120,50,.28)',14,'rgba(60,90,40,.45)');
  drawPaths(58,'#D2B37C');drawPaths(52,'#E6CC9B');drawPaths(30,'#EEDAB0');drawPaths(12,'rgba(255,248,226,.45)');
  for(let i=0;i<900;i++){const x=r()*WW,y=r()*WH;if(!onPath(x,y,.5))continue;const px=x*TS,py=y*TS;g.fillStyle=r()<.5?'rgba(170,130,80,.28)':'rgba(255,250,230,.45)';g.fill(E(px,py,1.2+r()*2.4,1+r()*1.4,r()*3))}
  for(let i=0;i<140;i++){const x=r()*WW,y=r()*WH;if(!onPath(x,y,.42))continue;const px=x*TS,py=y*TS,s2=1.8+r()*2.6;g.fillStyle='rgba(120,90,50,.22)';g.fill(E(px+1,py+1.4,s2+.6,s2*.7));g.fillStyle=r()<.5?'#CDBFA6':'#E2D6BF';g.fill(E(px,py,s2,s2*.72));g.fillStyle='rgba(255,255,255,.55)';g.fill(E(px-s2*.3,py-s2*.25,s2*.35,s2*.22))}
  // 길가 풀 (가장자리를 덮는 잎)
  const tuft=(x,y,s2,cA,cB)=>{g.lineCap='round';g.lineWidth=2*s2;g.strokeStyle=cA;g.beginPath();g.moveTo(x-3*s2,y);g.quadraticCurveTo(x-4*s2,y-4*s2,x-6*s2,y-7*s2);g.moveTo(x,y);g.quadraticCurveTo(x,y-6*s2,x+1*s2,y-10*s2);g.moveTo(x+3*s2,y);g.quadraticCurveTo(x+4*s2,y-4*s2,x+7*s2,y-6*s2);g.stroke();g.strokeStyle=cB;g.lineWidth=1.4*s2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,y-6*s2,x+1*s2,y-10*s2);g.stroke()};
  for(const pl of PATHS)for(let k=0;k<pl.length-1;k++){const [x1,y1]=pl[k],[x2,y2]=pl[k+1],len=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/len,ny=(x2-x1)/len;for(let d=0;d<len;d+=.45+r()*.5){for(const sgn of[-1,1]){if(r()<.45)continue;const x=x1+(x2-x1)*d/len+nx*sgn*(.82+r()*.12),y=y1+(y2-y1)*d/len+ny*sgn*(.82+r()*.12);tuft(x*TS,y*TS+6,.75+r()*.4,'#7DBF61','#A6DA86')}}}
  // 4. 연못 둑
  g.fillStyle='rgba(70,120,60,.25)';g.fill(E(P.POND.x*TS,P.POND.y*TS+10,3.05*TS,2.15*TS));g.fillStyle='#93CA74';g.fill(E(P.POND.x*TS,P.POND.y*TS+6,2.9*TS,2.0*TS));
  // 5. 풀 덤불 (군락)
  for(let i=0;i<300;i++){const cx=r()*WW,cy=r()*WH;if(onPath(cx,cy,.9))continue;const n=2+Math.floor(r()*4);for(let k=0;k<n;k++){const x=cx+(r()-.5)*.9,y=cy+(r()-.5)*.5;if(onPath(x,y,.85))continue;const dk=r()<.5;tuft(x*TS,y*TS,.8+r()*.5,dk?'#79BA5E':'#8CCB6C',dk?'#9ED27F':'#B8E39A')}}
  // 6. 클로버 · 작은 돌
  for(let i=0;i<60;i++){const x=r()*WW,y=r()*WH;if(!free(x,y))continue;const px=x*TS,py=y*TS;for(let k=0;k<5;k++){const a=k*1.25,ox=px+Math.cos(a)*7+(r()-.5)*6,oy=py+Math.sin(a)*4;for(let l=0;l<3;l++){g.fillStyle=l===0?'#76B85B':'#86C66A';g.fill(E(ox+Math.cos(l*2.1)*2.2,oy+Math.sin(l*2.1)*1.6,2.4,1.9))}}}
  for(let i=0;i<46;i++){const x=r()*WW,y=r()*WH;if(!free(x,y))continue;const px=x*TS,py=y*TS,s2=3+r()*4;g.fillStyle='rgba(50,80,40,.22)';g.fill(E(px+1.5,py+2,s2*1.2,s2*.55));g.fillStyle='#B7BEC4';g.fill(E(px,py,s2,s2*.72));g.fillStyle='#D8DEE2';g.fill(E(px-s2*.2,py-s2*.25,s2*.6,s2*.38))}
  // 7. 꽃 군락
  const FL=[['#FF8FC8','#FFD1E6'],['#FFD84D','#FFF0A8'],['#FFFFFF','#FFFFFF'],['#B7A8FF','#DCD4FF'],['#FF9A6B','#FFC9A8'],['#7FC8FF','#C8E8FF']];
  for(let i=0;i<95;i++){const cx=r()*WW,cy=r()*WH;if(!free(cx,cy))continue;const [fc,hc]=FL[Math.floor(r()*FL.length)];const n=4+Math.floor(r()*7);
    for(let k=0;k<n;k++){const x=(cx+(r()-.5)*1.3)*TS,y=(cy+(r()-.5)*.7)*TS;if(!free(x/TS,y/TS))continue;const s2=.8+r()*.45;
      g.strokeStyle='#5FA84A';g.lineWidth=1.4;g.beginPath();g.moveTo(x,y+5*s2);g.quadraticCurveTo(x+1,y+2,x,y);g.stroke();g.fillStyle='#6DB556';g.fill(E(x+2.6*s2,y+3.4*s2,2.2*s2,1*s2,-.5));
      g.fillStyle='rgba(40,80,40,.18)';g.fill(E(x+1,y+5.5*s2,3.2*s2,1.2*s2));
      g.fillStyle=fc;for(let p=0;p<5;p++)g.fill(E(x+Math.cos(p*1.26)*2.7*s2,y-2*s2+Math.sin(p*1.26)*2.5*s2,2.1*s2,2.1*s2));
      g.fillStyle=hc;g.fill(E(x-1*s2,y-3*s2,1.1*s2,.9*s2));g.fillStyle='#FFC93C';g.fill(E(x,y-2*s2,1.3*s2,1.3*s2))}}
  GROUND=c;
}

""")

# ---------- 연못: 깊이 그라데이션 · 수련 · 갈대 ----------
rep("const pond=E(px,py,2.6*TS,1.7*TS);fs(ctx,pond,'#7CC6F2','#5E8BA8',3);ctx.save();ctx.clip(pond);ctx.fillStyle='#5FB0E8';ctx.fill(E(px+10,py+14,2.2*TS,1.2*TS));",
    "const pond=E(px,py,2.6*TS,1.7*TS);fs(ctx,pond,'#7CC6F2','#4F7E9C',3);ctx.save();ctx.clip(pond);{const pg=ctx.createRadialGradient(px+8,py+16,10,px,py,2.6*TS);pg.addColorStop(0,'#3E93D6');pg.addColorStop(.7,'#6BBCEE');pg.addColorStop(1,'#A6DDF8');ctx.fillStyle=pg;ctx.fillRect(px-3*TS,py-2*TS,6*TS,4*TS)}ctx.fillStyle='rgba(255,255,255,.35)';ctx.fill(E(px-.9*TS,py-.95*TS,1.1*TS,.22*TS,-.08));ctx.strokeStyle='rgba(40,90,120,.35)';ctx.lineWidth=6;ctx.stroke(pond);")
rep("for(const [ox,oy] of[[-30,10],[20,-14],[44,18]]){fs(ctx,PP(`M ${px+ox} ${py+oy} m -10 0 a 10 7 0 1 0 20 0 a 10 7 0 1 0 -20 0`),'#6FBF5A','#3E8F52',1.6)}}",
    "for(const [ox,oy,fl] of[[-30,10,1],[20,-14,0],[44,18,1],[-58,-12,0]]){const bx=px+ox,by=py+oy+Math.sin(t*1.2+ox)*1.2;fs(ctx,PP(`M ${bx} ${by} L ${bx+10} ${by-3} A 10 7 0 1 1 ${bx+10} ${by+2} Z`),'#6FBF5A','#3E8F52',1.6);ctx.fillStyle='#8FD478';ctx.fill(E(bx-3,by-2,4,2));if(fl){fs(ctx,E(bx-2,by-4,4,3),'#FFC1DA','#D9709B',1.2);ctx.fillStyle='#FFE066';ctx.fill(E(bx-2,by-4.5,1.4,1.2))}}\n    for(const [rx,ry] of[[-2.45,.4],[-2.3,.9],[2.35,-.6],[2.5,-.1]]){const x0=px+rx*TS,y0=py+ry*TS;ctx.strokeStyle='#5E9A48';ctx.lineWidth=2.4;ctx.lineCap='round';for(let k=0;k<4;k++){const sw=Math.sin(t*1.6+k+rx)*2;ctx.beginPath();ctx.moveTo(x0+k*4-6,y0);ctx.quadraticCurveTo(x0+k*4-6,y0-14,x0+k*4-6+sw,y0-24-k%2*6);ctx.stroke()}fs(ctx,RR(x0-1,y0-30,5,11,2.5),'#9A6A42','#5E3B22',1.2)}}")

# ---------- 색보정 · 비네트 · 앰비언트 ----------
rep("const vg=ctx.createRadialGradient(cv.width/2,cv.height*.45,Math.min(cv.width,cv.height)*.45,cv.width/2,cv.height*.45,Math.max(cv.width,cv.height)*.75);vg.addColorStop(0,'rgba(40,20,10,0)');vg.addColorStop(1,'rgba(40,20,10,.25)');ctx.fillStyle=vg;ctx.fillRect(0,0,cv.width,cv.height);",
    r"""if(di.night<.5&&!G.rain){const lg=ctx.createLinearGradient(0,0,cv.width*.7,cv.height);lg.addColorStop(0,`rgba(255,236,180,${.16*(1-di.night*2)})`);lg.addColorStop(.55,'rgba(255,236,180,0)');ctx.fillStyle=lg;ctx.fillRect(0,0,cv.width,cv.height)}
  if(SET.q!=='low'&&di.night<.6&&!G.rain){const n=SET.q==='mid'?10:18,Wc=cv.width,Hc=cv.height;for(let i=0;i<n;i++){const sp=.6+(i%5)*.12,ph=(t*.05*sp+i*.137)%1;const x=((i*.618+t*.018*sp)%1.2-.1)*Wc+Math.sin(t*.9+i)*30*DPR,y=(ph*1.2-.1)*Hc;ctx.save();ctx.translate(x,y);ctx.rotate(t*1.3+i);ctx.scale(1,Math.abs(Math.sin(t*2+i))*.7+.3);ctx.globalAlpha=.75;ctx.fillStyle=i%3?'#FFD6E6':'#FFFFFF';ctx.fill(E(0,0,4*DPR,2.6*DPR));ctx.restore()}ctx.globalAlpha=1}
  const vg=ctx.createRadialGradient(cv.width/2,cv.height*.48,Math.min(cv.width,cv.height)*.42,cv.width/2,cv.height*.48,Math.max(cv.width,cv.height)*.78);vg.addColorStop(0,'rgba(24,30,64,0)');vg.addColorStop(1,'rgba(24,30,64,.26)');ctx.fillStyle=vg;ctx.fillRect(0,0,cv.width,cv.height);""")

# ---------- 말풍선 · 표식 · 떠오르는 글자 (UI 스타일과 통일) ----------
seg("function bubble(wx,wy,txt){", "const LAMPS=", r"""function bubble(wx,wy,txt){const s=toScreen(wx,wy);ctx.font="700 12.5px 'Pretendard Variable',Pretendard,sans-serif";const w=ctx.measureText(txt).width+22;const x=Math.max(6+w/2,Math.min(VW-6-w/2,s.x));const p=RR(x-w/2,s.y-33,w,26,13);const tip=PP(`M ${s.x-6} ${s.y-8} L ${s.x} ${s.y-1} L ${s.x+6} ${s.y-8} Z`);
  ctx.save();ctx.shadowColor='rgba(20,24,50,.28)';ctx.shadowBlur=10;ctx.shadowOffsetY=3;ctx.fillStyle='#FFFFFF';ctx.fill(p);ctx.restore();ctx.fillStyle='#FFFFFF';ctx.fill(tip);ctx.fillStyle='#232742';ctx.textBaseline='middle';ctx.fillText(txt,x,s.y-19.5);ctx.textBaseline='alphabetic'}
""")
rep("const s=toScreen(p.x,p.y-1.55);const b=Math.sin(t*4)*3;fs(ctx,E(s.x,s.y+b,14,14),'#FFE08A','#8A5A12',2.4);ctx.font='14px sans-serif';ctx.fillStyle='#000';ctx.fillText('💌',s.x,s.y+b+5)",
    "const s=toScreen(p.x,p.y-1.55);const b=Math.sin(t*4)*3,y0=s.y+b;ctx.save();ctx.shadowColor='rgba(20,24,50,.3)';ctx.shadowBlur=8;ctx.shadowOffsetY=2;fs(ctx,E(s.x,y0,15,15),'#FF6B8B');ctx.restore();fs(ctx,PP(`M ${s.x-5} ${y0+15} L ${s.x} ${y0+21} L ${s.x+5} ${y0+15} Z`),'#FF6B8B');fs(ctx,RR(s.x-8,y0-5.5,16,11,2),'#FFFFFF');ctx.strokeStyle='#FF6B8B';ctx.lineWidth=1.6;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(s.x-7,y0-4.5);ctx.lineTo(s.x,y0+1);ctx.lineTo(s.x+7,y0-4.5);ctx.stroke()")
rep("fs(ctx,RR(s.x-56,s.y-16,112,32,9),'#FFF6E2','#5E3A1E',2.4);ctx.fillStyle='#4A2D16';ctx.font='12px Jua, sans-serif';ctx.fillText('🔨 '+b.n,s.x,s.y-2);fs(ctx,RR(s.x-44,s.y+4,88,7,3.5),'#5E3A1E');fs(ctx,RR(s.x-44,s.y+4,88*Math.min(1,G.cons.prog/b.work),7,3.5),'#F2B33D')",
    "ctx.save();ctx.shadowColor='rgba(20,24,50,.25)';ctx.shadowBlur=10;ctx.shadowOffsetY=3;fs(ctx,RR(s.x-62,s.y-18,124,36,12),'#FFFFFF');ctx.restore();ctx.fillStyle='#232742';ctx.font=\"800 12px 'Pretendard Variable',Pretendard,sans-serif\";ctx.fillText(b.n+' · '+Math.floor(Math.min(1,G.cons.prog/b.work)*100)+'%',s.x,s.y-3);fs(ctx,RR(s.x-48,s.y+5,96,6,3),'#ECE6DC');fs(ctx,RR(s.x-48,s.y+5,Math.max(6,96*Math.min(1,G.cons.prog/b.work)),6,3),'#FFB627')")
rep("ctx.font='15px Jua, sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#fff';", "ctx.font=\"800 15px 'Pretendard Variable',Pretendard,sans-serif\";ctx.lineWidth=4;ctx.strokeStyle='#fff';")

open(P, 'w', encoding='utf-8').write(s)
print('patch3 ok')
