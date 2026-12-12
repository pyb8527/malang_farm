/* ===================================================================
   맵 v3 — 설계된 지형: 숲 경계 · 시냇물과 다리 · 돌 광장 · 구역별 성격
=================================================================== */
const RIVER=[[43.7,-1.5],[43.3,3],[43.9,7.5],[43.15,12.4],[42.6,16.5],[43.3,20.5],[42.2,24.2],[39.5,25.4],[34,25.1],[29,25.6],[25.65,25.45],[21,25.1],[15,25.7],[9,25.2],[3,25.6],[-1.5,25.4]];
function riverD(x,y){let d=1e9;for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i];d=Math.min(d,distSeg(x,y,a[0],a[1],b[0],b[1]))}return d}
const BRIDGES=[{x:43.15,y:12.4,dir:'h',len:3.6},{x:25.65,y:25.45,dir:'v',len:3.2}];
const ZONE=(x,y)=>y>25.8?'forest':x>44?'meadow':'farm';
const TREES=[];
{const ok=(x,y,sp=.9)=>free(x,y)&&riverD(x,y)>1.5&&!TREES.some(t=>Math.abs(t.x-x)<sp&&Math.abs(t.y-y)<sp*.75);
 const put=(x,y,kind,fruit,s)=>{if(!ok(x,y,kind==='pine'?.75:.95))return 0;TREES.push({x,y,v:{kind,fruit},s:s||.88+rnd()*.3});return 1};
 const kindAt=(x,y)=>ZONE(x,y)==='forest'?(rnd()<.7?'pine':'round'):(rnd()<.35?'pine':'round');
 // 1. 맵을 감싸는 숲 경계 (3~4겹, 바깥일수록 빽빽)
 for(let x=-.2;x<WW+.4;x+=.62+rnd()*.3){for(let k=0;k<4;k++){if(k>=2&&rnd()<.45)continue;
   const yt=.5+k*.95+rnd()*.4;put(x+(rnd()-.5)*.35,yt,kindAt(x,yt),0,1+(.15*(3-k))*rnd());
   const yb=WH-.1-k*.95-rnd()*.4;put(x+(rnd()-.5)*.35,yb,kindAt(x,yb),0,1+(.15*(3-k))*rnd())}}
 for(let y=1;y<WH;y+=.55+rnd()*.3){for(let k=0;k<4;k++){if(k>=2&&rnd()<.45)continue;
   put(.2+k*.85+rnd()*.35,y,kindAt(1,y),0);put(WW-.2-k*.85-rnd()*.35,y,kindAt(WW-1,y),0)}}
 // 2. 숲 (남쪽): 침엽수 군락이 빽빽
 for(let i=0,tr=0;i<120&&tr<4000;tr++){const x=1+rnd()*(WW-2),y=27+rnd()*6.5;if(put(x,y,rnd()<.72?'pine':'round',0,.9+rnd()*.35))i++}
 // 3. 농장 · 마을 군락 (몇 그루씩 모인 덤불숲)
 const GROVES=[[19.5,3.8,7],[2.8,18,6],[6.5,22.8,8],[16.5,23.2,6],[36.5,21.6,7],[39.6,4.2,6],[30.6,22.8,5],[20.4,16.8,3],[40.2,15.6,4]];
 for(const [cx,cy,n] of GROVES){let c=0;for(let tr=0;c<n&&tr<200;tr++){const a=rnd()*6.28,d=Math.sqrt(rnd())*2.1;if(put(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.7,rnd()<.3?'pine':'round',rnd()<.18))c++}}
 // 4. 동쪽 과수원 (줄 맞춘 과일나무) + 초원 군락
 for(let x=45.6;x<54;x+=1.75)for(const y of[22.4,23.8])put(x+(rnd()-.5)*.1,y,'round',1,.82);
 for(let x=52.2;x<56;x+=1.7)for(const y of[3.6,5])put(x,y,'round',1,.82);
 for(const [cx,cy,n] of[[59,14,5],[46.4,16,4],[53.5,13.8,3]]){let c=0;for(let tr=0;c<n&&tr<150;tr++){const a=rnd()*6.28,d=Math.sqrt(rnd())*1.8;if(put(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.7,'round',0))c++}}
 // 5. 홀로 선 나무 몇 그루
 for(const [x,y] of[[17.6,10],[33.8,14.6],[24,17],[5,15.6],[48.6,3.6]])put(x,y,'round',rnd()<.3);
}
const BUSH=[];{const okB=(x,y)=>free(x,y)&&riverD(x,y)>1.2&&!TREES.some(t=>Math.hypot(t.x-x,t.y-y)<.6)&&!BUSH.some(b=>Math.hypot(b.x-x,b.y-y)<.8);
 // 숲 가장자리 · 물가를 따라 덤불
 for(let i=0,tr=0;i<70&&tr<5000;tr++){const x=1+rnd()*(WW-2),y=1+rnd()*(WH-2);const nearT=TREES.filter(t=>Math.hypot(t.x-x,t.y-y)<1.7).length,rv=riverD(x,y);
   if(!(nearT>=2&&nearT<=5)&&!(rv>1.3&&rv<2))continue;if(!okB(x,y))continue;BUSH.push({x,y,s:.65+rnd()*.45,b:rnd()<.4});i++}}
/* ---------- 바닥: 구역 색 ---------- */
function mapTint(g,r){const W=WW*TS,H=WH*TS;
  const fg=g.createLinearGradient(0,25.2*TS,0,27.5*TS);fg.addColorStop(0,'rgba(40,85,50,0)');fg.addColorStop(1,'rgba(40,85,50,.22)');g.fillStyle=fg;g.fillRect(0,25.2*TS,W,H);
  for(let i=0;i<260;i++){const x=r()*W,y=(26.5+r()*7.5)*TS;g.fillStyle=r()<.5?'rgba(30,70,40,.12)':'rgba(120,100,60,.1)';g.beginPath();g.ellipse(x,y,8+r()*22,4+r()*8,0,0,7);g.fill()}
  const mg=g.createLinearGradient(43*TS,0,47*TS,0);mg.addColorStop(0,'rgba(250,235,150,0)');mg.addColorStop(1,'rgba(250,235,150,.14)');g.fillStyle=mg;g.fillRect(43*TS,0,W,25.5*TS);
  // 농장 마당: 밟혀서 옅어진 풀
  for(const [x,y,rx,ry] of[[11,16.4,6,4.2],[24,9.6,3.4,2.2]]){const rg=g.createRadialGradient(x*TS,y*TS,0,x*TS,y*TS,rx*TS);rg.addColorStop(0,'rgba(215,200,140,.22)');rg.addColorStop(1,'rgba(215,200,140,0)');g.fillStyle=rg;g.save();g.translate(x*TS,y*TS);g.scale(1,ry/rx);g.translate(-x*TS,-y*TS);g.beginPath();g.arc(x*TS,y*TS,rx*TS,0,7);g.fill();g.restore()}}
/* ---------- 바닥: 시냇물 · 돌길 · 다리 ---------- */
function smoothLine(g,pts){g.beginPath();g.moveTo(pts[0][0]*TS,pts[0][1]*TS);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;g.quadraticCurveTo(pts[i][0]*TS,pts[i][1]*TS,mx*TS,my*TS)}const L=pts[pts.length-1];g.lineTo(L[0]*TS,L[1]*TS)}
function mapOver(g,r){
  // 시냇물
  g.lineCap='round';g.lineJoin='round';
  const st=(w,c,blur,sc)=>{g.save();if(blur){g.shadowColor=sc;g.shadowBlur=blur}g.strokeStyle=c;g.lineWidth=w;smoothLine(g,RIVER);g.stroke();g.restore()};
  st(104,'rgba(60,100,50,.35)',12,'rgba(40,80,40,.5)');st(94,'#7B9A55');st(86,'#9C8460');st(80,'#7E6A4C');
  st(72,'#3E7C99');st(60,'#4C8FAB');st(40,'#5A9EB8');st(16,'rgba(150,205,220,.35)');
  // 물가 돌 · 갈대 · 수련
  const N=520;for(let i=0;i<N;i++){const k=Math.floor(r()*(RIVER.length-1)),a=RIVER[k],b=RIVER[k+1],u=r(),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len,sg=r()<.5?-1:1;
    if(BRIDGES.some(B=>Math.hypot(B.x-x,B.y-y)<B.len*.6))continue;const q=r();
    if(q<.45){const d=.72+r()*.2,px=(x+nx*sg*d)*TS,py=(y+ny*sg*d)*TS,s=3+r()*5;g.fillStyle='rgba(30,40,30,.25)';g.beginPath();g.ellipse(px+1,py+2,s*1.1,s*.6,0,0,7);g.fill();g.fillStyle=sh('#9C958A',(r()-.5)*.3);g.beginPath();g.ellipse(px,py,s,s*.7,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.ellipse(px-s*.25,py-s*.25,s*.45,s*.25,0,0,7);g.fill()}
    else if(q<.75){const d=.85+r()*.15,px=(x+nx*sg*d)*TS,py=(y+ny*sg*d)*TS;for(let j=0;j<5;j++){g.strokeStyle=j%2?'#5E8B45':'#7DA052';g.lineWidth=1.6;g.beginPath();g.moveTo(px+j*2-4,py);g.quadraticCurveTo(px+j*2-4+(r()-.5)*3,py-8,px+j*2-4+(r()-.5)*6,py-14-r()*6);g.stroke()}if(r()<.4){g.fillStyle='#7B5333';g.beginPath();g.ellipse(px,py-16,1.8,4.5,0,0,7);g.fill()}}
    else if(q<.84){const d=r()*.45,px=(x+nx*sg*d)*TS,py=(y+ny*sg*d)*TS;g.fillStyle='#5E8B45';g.beginPath();g.ellipse(px,py,6,3.6,0,.3,6.1);g.lineTo(px,py);g.fill();if(r()<.4){g.fillStyle='#EBD3DC';g.beginPath();g.arc(px+1,py-1,2,0,7);g.fill()}}}
  for(let i=0;i<90;i++){const k=Math.floor(r()*(RIVER.length-1)),a=RIVER[k],b=RIVER[k+1],u=r();g.strokeStyle='rgba(200,230,240,.35)';g.lineWidth=1.2;const x=(a[0]+(b[0]-a[0])*u)*TS,y=(a[1]+(b[1]-a[1])*u)*TS;g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.stroke()}
  // 마을 돌길 · 광장 (임시 캔버스에 돌을 깔고 길 모양으로 오려냄)
  const bx=21*TS,by=7.6*TS,bw=21.4*TS,bh=7.6*TS,tc=document.createElement('canvas');tc.width=bw*GS;tc.height=bh*GS;const t2=tc.getContext('2d');t2.scale(GS,GS);t2.translate(-bx,-by);
  t2.fillStyle='#9A9080';t2.fillRect(bx,by,bw,bh);for(let y=by;y<by+bh;y+=9)for(let x=bx-(Math.floor(y/9)%2)*6;x<bx+bw;x+=12+r()*3){const w=10+r()*3,h=7+r()*1.5;t2.fillStyle=sh(r()<.5?'#C9BDA6':'#BDB09A',(r()-.5)*.2);t2.beginPath();t2.roundRect(x,y+(r()-.5),w,h,3);t2.fill();t2.fillStyle='rgba(255,255,255,.22)';t2.fillRect(x+2,y+1,w-5,1.2);if(r()<.05){t2.fillStyle='rgba(110,140,70,.55)';t2.beginPath();t2.ellipse(x,y+h,3,1.6,0,0,7);t2.fill()}}
  const mc=document.createElement('canvas');mc.width=tc.width;mc.height=tc.height;const m2=mc.getContext('2d');m2.scale(GS,GS);m2.translate(-bx,-by);{const t2=m2;t2.strokeStyle='#000';t2.lineCap='round';t2.lineJoin='round';t2.lineWidth=50;
  const VR=[[22.6,12.5],[24,12.05],[26,11.95],[30,12.3],[34,11.95],[38,12.2],[41.2,12.35]];t2.beginPath();VR.forEach(([x,y],i)=>i?t2.lineTo(x*TS,y*TS):t2.moveTo(x*TS,y*TS));t2.stroke();
  t2.lineWidth=34;for(const pl of[[[30,12.3],[31.2,9.8],[31.6,8.4]],[[34,11.95],[36,10],[36.4,9.1]],[[29.8,12.4],[29.4,14.8]],[[26,11.95],[28.3,10.9]]]){t2.beginPath();pl.forEach(([x,y],i)=>i?t2.lineTo(x*TS,y*TS):t2.moveTo(x*TS,y*TS));t2.stroke()}
  t2.fillStyle='#000';t2.beginPath();t2.ellipse(29.7*TS,11.7*TS,2.6*TS,1.9*TS,0,0,7);t2.fill();}t2.setTransform(1,0,0,1,0,0);t2.globalCompositeOperation='destination-in';t2.drawImage(mc,0,0);
  g.save();g.shadowColor='rgba(60,50,30,.45)';g.shadowBlur=6;g.shadowOffsetY=2;g.drawImage(tc,bx,by,bw,bh);g.restore();
  // 광장 가운데 화단 링
  {const cx=27.3*TS,cy=13.15*TS;g.fillStyle='#8E8676';g.beginPath();g.ellipse(cx,cy,30,13,0,0,7);g.fill();g.fillStyle='#6E5A3E';g.beginPath();g.ellipse(cx,cy-1,25,10,0,0,7);g.fill();for(let i=0;i<16;i++){const a=i/16*6.28;g.fillStyle=['#5E8B45','#6E9A4E'][i%2];g.beginPath();g.ellipse(cx+Math.cos(a)*15,cy-2+Math.sin(a)*5,5,4,0,0,7);g.fill();g.fillStyle=['#D9637A','#E7A13C','#F2EBDD','#9C7CC9'][i%4];g.beginPath();g.arc(cx+Math.cos(a)*15,cy-4+Math.sin(a)*5,2,0,7);g.fill()}g.fillStyle='#5E8B45';g.beginPath();g.ellipse(cx,cy-4,7,5,0,0,7);g.fill()}
  // 다리
  for(const B of BRIDGES){const x=B.x*TS,y=B.y*TS,L=B.len*TS,Wd=1.3*TS;g.save();g.translate(x,y);
    if(B.dir==='h'){g.fillStyle='rgba(20,30,30,.35)';g.fillRect(-L/2+4,-Wd/2+6,L-8,Wd);
      for(let px=-L/2;px<L/2;px+=9){g.fillStyle=sh('#A8784C',(r()-.5)*.18);g.fillRect(px,-Wd/2,8.2,Wd);g.fillStyle='rgba(60,35,15,.45)';g.fillRect(px+8.2,-Wd/2,.8,Wd);g.fillStyle='#4C4540';g.fillRect(px+3,-Wd/2+3,1.4,1.4);g.fillRect(px+3,Wd/2-4,1.4,1.4)}
      for(const s of[-1,1]){const ry=s*Wd/2;g.fillStyle='#6E4A2E';for(let px=-L/2;px<=L/2+1;px+=L/4)g.fillRect(px-3,ry-16,6,18);g.fillStyle='#8A6240';g.fillRect(-L/2-3,ry-17,L+6,5);g.fillStyle='#A47A52';g.fillRect(-L/2-3,ry-17,L+6,1.4);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(-L/2-3,ry-17,L+6,5)}}
    else{g.fillStyle='rgba(20,30,30,.35)';g.fillRect(-Wd/2+5,-L/2+6,Wd,L);g.save();g.beginPath();g.rect(-Wd/2,-L/2,Wd,L);g.clip();stonework(g,-Wd/2,-L/2,Wd,L,'#B3AC9E',r,11);g.restore();
      for(const s of[-1,1]){const x0=s<0?-Wd/2-7:Wd/2-3;g.save();g.beginPath();g.rect(x0,-L/2-4,10,L+8);g.clip();stonework(g,x0,-L/2-4,10,L+8,'#9C958A',r,7);g.restore();g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(x0,-L/2-4,10,L+8)}}
    g.restore()}}
/* ---------- 실시간: 물결 반짝임 ---------- */
let RIVPTS=null;
function drawRiverFX(t){if(!RIVPTS){RIVPTS=[];for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*1.3);for(let k=0;k<n;k++){const u=k/n;RIVPTS.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.random()*6.28,Math.atan2(b[1]-a[1],b[0]-a[0])])}}}
  const hw=VW/2/cam.z/TS+1,hh=VH/2/cam.z/TS+1;ctx.lineCap='round';
  for(const [x,y,ph,ang] of RIVPTS){if(Math.abs(x-cam.x)>hw||Math.abs(y-cam.y)>hh)continue;const a=Math.sin(t*1.6+ph);if(a<.2)continue;const o=Math.sin(t*.8+ph)*.25;
    ctx.strokeStyle=`rgba(235,248,252,${(a-.2)*.55})`;ctx.lineWidth=1.6;const px=(x+Math.cos(ang+1.57)*o)*TS,py=(y+Math.sin(ang+1.57)*o)*TS,dx=Math.cos(ang)*6,dy=Math.sin(ang)*6;ctx.beginPath();ctx.moveTo(px-dx,py-dy);ctx.lineTo(px+dx,py+dy);ctx.stroke()}}
/* ---------- 실시간: 집 앞 울타리 ---------- */
function picket(x1,x2,y){const n=Math.max(2,Math.round((x2-x1)/14));ctx.fillStyle='rgba(40,28,12,.2)';ctx.fillRect(x1,y-1,x2-x1,4);
  ctx.fillStyle='#D9CDB2';ctx.fillRect(x1,y-15,x2-x1,3);ctx.fillRect(x1,y-7,x2-x1,3);
  for(let i=0;i<=n;i++){const px=x1+(x2-x1)*i/n;ctx.fillStyle='#EFE6D2';ctx.beginPath();ctx.moveTo(px-3,y);ctx.lineTo(px-3,y-19);ctx.lineTo(px,y-23);ctx.lineTo(px+3,y-19);ctx.lineTo(px+3,y);ctx.closePath();ctx.fill();ctx.strokeStyle=AOL;ctx.lineWidth=.9;ctx.stroke();ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(px+1,y-19,2,19)}}
function mapObjects(add,t){
  for(const k of['A','B']){const built=k==='A'||G.built.house2;if(!built)continue;const h=P[k],y=(h.y+.95)*TS;
    add(y,()=>{picket((h.x-2.2)*TS,(h.x-.6)*TS,y);picket((h.x+.6)*TS,(h.x+2.2)*TS,y)})}
  {const y=20*TS;add(y,()=>{picket(7.6*TS,10.3*TS,y)})}}
