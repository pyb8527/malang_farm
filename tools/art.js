/* ===================================================================
   건물 아트 v2 — 손으로 그린 농장 게임 질감
   (판자 · 기와 · 돌 기초 · 덧창 · 생활 소품, 따뜻한 저채도 팔레트)
=================================================================== */
const AOL='#3B2717';
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
function hx(c){c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255]}
function sh(c,a){const [r,g,b]=hx(c);const f=v=>Math.round(a<0?v*(1+a):v+(255-v)*a);return`rgb(${f(r)},${f(g)},${f(b)})`}
function mkR(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function ln(g,x0,y0,x1,y1,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
/* 기와 지붕: 엇갈린 줄, 장마다 미세한 색 차이, 아래쪽일수록 그늘 */
function shingles(g,clip,x0,y0,x1,y1,base,rh,tw,r){g.save();g.clip(clip);g.fillStyle=sh(base,-.25);g.fillRect(x0,y0,x1-x0,y1-y0);
  for(let y=y0,row=0;y<y1;y+=rh,row++){const off=(row%2)*tw/2,dk=-.12*(y-y0)/(y1-y0);
    for(let x=x0-off-tw;x<x1+tw;x+=tw){const v=(r()-.5)*.12+dk;const w=tw-.6;
      g.fillStyle=sh(base,v);g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+rh-2);g.quadraticCurveTo(x+w,y+rh+1.6,x+w-3,y+rh+1.6);g.lineTo(x+3,y+rh+1.6);g.quadraticCurveTo(x,y+rh+1.6,x,y+rh-2);g.closePath();g.fill();
      g.fillStyle=sh(base,v+.16);g.fillRect(x+1.5,y+1,w-3,1.3);
      if(r()<.06){g.fillStyle='rgba(110,140,70,.45)';g.beginPath();g.ellipse(x+w*.5,y+rh-1,w*.3,2,0,0,7);g.fill()}}
    g.fillStyle='rgba(30,15,5,.22)';g.fillRect(x0,y+rh+1,x1-x0,1.1)}
  g.restore()}
/* 판자벽 */
function clapboard(g,x,y,w,h,base,r){g.fillStyle=base;g.fillRect(x,y,w,h);for(let yy=y,i=0;yy<y+h;yy+=8,i++){g.fillStyle=sh(base,(r()-.5)*.1);g.fillRect(x,yy,w,8);g.fillStyle=sh(base,-.28);g.fillRect(x,yy+7,w,1.2);g.fillStyle=sh(base,.14);g.fillRect(x,yy,w,1);
    if(r()<.5){g.fillStyle=sh(base,-.12);g.fillRect(x+r()*w,yy+3,8+r()*14,.8)}}}
function vplanks(g,x,y,w,h,base,r,pw=9){for(let xx=x;xx<x+w;xx+=pw){g.fillStyle=sh(base,(r()-.5)*.14);g.fillRect(xx,y,pw,h);g.fillStyle=sh(base,-.3);g.fillRect(xx+pw-1.1,y,1.1,h);g.fillStyle=sh(base,.1);g.fillRect(xx,y,1,h);
    if(r()<.6){g.fillStyle=sh(base,-.15);g.fillRect(xx+2+r()*4,y+r()*h,.9,6+r()*10)}}}
/* 회벽 + 얼룩 */
function plaster(g,x,y,w,h,base,r){g.fillStyle=base;g.fillRect(x,y,w,h);for(let i=0;i<28;i++){g.fillStyle=r()<.5?'rgba(120,90,60,.07)':'rgba(255,255,255,.12)';g.beginPath();g.ellipse(x+r()*w,y+r()*h,3+r()*9,2+r()*5,0,0,7);g.fill()}}
/* 돌 기초 */
function stonework(g,x,y,w,h,base,r,sz=10){g.fillStyle=sh(base,-.45);g.fillRect(x,y,w,h);for(let yy=y,row=0;yy<y+h-.5;yy+=sz*.7,row++){let xx=x-(row%2)*sz*.5;while(xx<x+w){const sw=sz*(.8+r()*.6),shh=Math.min(sz*.7,y+h-yy);
    const bw=Math.min(sw,x+w-Math.max(x,xx))-1.6;if(bw>1){g.fillStyle=sh(base,(r()-.5)*.22);g.beginPath();g.roundRect(Math.max(x,xx)+.8,yy+.8,bw,Math.max(1,shh-1.6),2.4);g.fill();g.fillStyle=sh(base,.22);g.fillRect(Math.max(x,xx)+2,yy+1.4,Math.max(0,bw-4),1)}xx+=sw}}}
function bricks(g,x,y,w,h,base,r){g.fillStyle=sh(base,-.4);g.fillRect(x,y,w,h);for(let yy=y,row=0;yy<y+h;yy+=5,row++)for(let xx=x-(row%2)*5;xx<x+w;xx+=10){g.fillStyle=sh(base,(r()-.5)*.2);g.fillRect(Math.max(x,xx)+.6,yy+.6,Math.min(9,x+w-Math.max(x,xx))-1.2,3.8)}}
/* 창문: 틀, 격자, 커튼, 반사, 창턱 화분 */
function windowA(g,cx,cy,w,h,o,r){const fr=o.trim,lit=o.lit;
  if(o.shut){for(const s of[-1,1]){const sx=cx+s*(w/2+6)-6;g.fillStyle=o.shut;g.fillRect(sx,cy-h/2-1,12,h+2);for(let i=0;i<5;i++){g.fillStyle=sh(o.shut,-.25);g.fillRect(sx+1.5,cy-h/2+2+i*(h/5),9,1.2)}g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(sx,cy-h/2-1,12,h+2)}}
  g.fillStyle=sh(fr,-.35);g.fillRect(cx-w/2-3,cy-h/2-3,w+6,h+6);g.fillStyle=fr;g.fillRect(cx-w/2-2,cy-h/2-2,w+4,h+4);
  const gr=g.createLinearGradient(0,cy-h/2,0,cy+h/2);if(lit){gr.addColorStop(0,'#FFE7A0');gr.addColorStop(1,'#F6B85A')}else{gr.addColorStop(0,'#5F7C8F');gr.addColorStop(1,'#93AEB9')}
  g.fillStyle=gr;g.fillRect(cx-w/2,cy-h/2,w,h);
  g.fillStyle=lit?'rgba(255,240,200,.7)':'#E9DFC8';g.beginPath();g.moveTo(cx-w/2,cy-h/2);g.lineTo(cx-w/2+w*.28,cy-h/2);g.quadraticCurveTo(cx-w/2+w*.12,cy,cx-w/2+w*.2,cy+h/2);g.lineTo(cx-w/2,cy+h/2);g.fill();
  g.beginPath();g.moveTo(cx+w/2,cy-h/2);g.lineTo(cx+w/2-w*.28,cy-h/2);g.quadraticCurveTo(cx+w/2-w*.12,cy,cx+w/2-w*.2,cy+h/2);g.lineTo(cx+w/2,cy+h/2);g.fill();
  if(!lit){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.moveTo(cx-w*.1,cy+h/2-2);g.lineTo(cx+w*.25,cy-h/2+2);g.stroke()}
  g.fillStyle=fr;g.fillRect(cx-1.2,cy-h/2,2.4,h);g.fillRect(cx-w/2,cy-1.2,w,2.4);
  g.strokeStyle=AOL;g.lineWidth=1.3;g.strokeRect(cx-w/2-3,cy-h/2-3,w+6,h+6);
  g.fillStyle=sh(fr,-.1);g.fillRect(cx-w/2-5,cy+h/2+2,w+10,4);g.fillStyle=sh(fr,-.45);g.fillRect(cx-w/2-5,cy+h/2+6,w+10,1.4);
  if(o.box){const by=cy+h/2+7;g.fillStyle='#8B5E3C';g.fillRect(cx-w/2-3,by,w+6,7);g.fillStyle='#6E4729';g.fillRect(cx-w/2-3,by+3,w+6,1);g.strokeStyle=AOL;g.lineWidth=1.1;g.strokeRect(cx-w/2-3,by,w+6,7);
    for(let i=0;i<7;i++){const fx=cx-w/2+i*(w/6),fy=by-1-r()*3;g.fillStyle=['#5E8B45','#6E9A4E'][i%2];g.beginPath();g.ellipse(fx,fy+1,3.4,2.6,0,0,7);g.fill();g.fillStyle=o.box[i%o.box.length];g.beginPath();g.arc(fx+(r()-.5)*2,fy-1.5,1.9,0,7);g.fill()}}}
function doorA(g,cx,base,w,h,col,r,o={}){const top=base-h;
  g.fillStyle=sh(o.frame||'#5A3A24',0);g.beginPath();g.moveTo(cx-w/2-4,base);g.lineTo(cx-w/2-4,top+w/2);g.arc(cx,top+w/2,w/2+4,Math.PI,0);g.lineTo(cx+w/2+4,base);g.fill();
  g.save();g.beginPath();g.moveTo(cx-w/2,base);g.lineTo(cx-w/2,top+w/2);g.arc(cx,top+w/2,w/2,Math.PI,0);g.lineTo(cx+w/2,base);g.closePath();g.clip();vplanks(g,cx-w/2,top,w,h,col,r,w/4);
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(cx-w/2,top,w,4);g.restore();
  g.fillStyle='#3E3A3A';for(const y of[top+w/2+2,base-10]){g.fillRect(cx-w/2,y,w*.55,2.6);g.beginPath();g.arc(cx-w/2+w*.55,y+1.3,1.8,0,7);g.fill()}
  g.fillStyle='#D9B45A';g.beginPath();g.arc(cx+w/2-5,base-h*.45,2,0,7);g.fill();g.fillStyle='#6E5420';g.beginPath();g.arc(cx+w/2-5,base-h*.45,2,0,3.14);g.fill();
  if(o.win){g.fillStyle=o.lit?'#FFD978':'#6E8796';g.beginPath();g.arc(cx,top+w/2,w*.28,Math.PI,0);g.fill();g.strokeStyle=AOL;g.lineWidth=1;g.stroke()}
  g.strokeStyle=AOL;g.lineWidth=1.4;g.beginPath();g.moveTo(cx-w/2-4,base);g.lineTo(cx-w/2-4,top+w/2);g.arc(cx,top+w/2,w/2+4,Math.PI,0);g.lineTo(cx+w/2+4,base);g.stroke();
  g.fillStyle='#9A9488';g.beginPath();g.roundRect(cx-w/2-6,base-1,w+12,5,2);g.fill();g.fillStyle='#B9B3A6';g.fillRect(cx-w/2-5,base-1,w+10,1.5)}
function woodSign(g,cx,cy,txt,o={}){g.font=`${o.fs||13}px Jua, sans-serif`;const w=Math.max(46,g.measureText(txt).width+22),h=o.h||19;
  if(o.hang){g.strokeStyle='#4A3A2A';g.lineWidth=1.2;ln(g,cx-w/2+8,cy-h/2-9,cx-w/2+8,cy-h/2,'#4A3A2A',1.2);ln(g,cx+w/2-8,cy-h/2-9,cx+w/2-8,cy-h/2,'#4A3A2A',1.2)}
  g.fillStyle='#6B4428';g.beginPath();g.roundRect(cx-w/2-1.5,cy-h/2-1.5,w+3,h+3,4);g.fill();
  g.fillStyle=o.bg||'#C99862';g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,3);g.fill();
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(cx-w/2+2,cy-h/2+1.5,w-4,1.4);g.fillStyle='rgba(80,40,10,.18)';g.fillRect(cx-w/2+4,cy+1,w-8,.8);
  g.fillStyle='#5A3A20';for(const s of[-1,1]){g.beginPath();g.arc(cx+s*(w/2-4),cy,1.3,0,7);g.fill()}
  g.fillStyle='rgba(255,240,210,.35)';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cx,cy+1.6);g.fillStyle=o.ink||'#3F2614';g.fillText(txt,cx,cy+.6);g.textBaseline='alphabetic'}
/* 생활 소품 */
function prop(g,k,x,y,r){g.save();g.translate(x,y);
  if(k==='barrel'){g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,11,3.5,0,0,7);g.fill();g.save();g.beginPath();g.roundRect(-9,-24,18,24,4);g.clip();vplanks(g,-9,-24,18,24,'#9A6A42',r,4.5);g.restore();for(const yy of[-20,-6]){g.fillStyle='#4C4540';g.fillRect(-9.5,yy,19,2.6)}g.fillStyle='#7B5333';g.beginPath();g.ellipse(0,-24,9,2.6,0,0,7);g.fill();g.strokeStyle=AOL;g.lineWidth=1.2;g.beginPath();g.roundRect(-9,-24,18,24,4);g.stroke()}
  else if(k==='crate'){g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,12,3.5,0,0,7);g.fill();g.save();g.beginPath();g.rect(-11,-18,22,18);g.clip();clapboard(g,-11,-18,22,18,'#B8875A',r);g.restore();g.strokeStyle='#7B5333';g.lineWidth=2.2;g.beginPath();g.moveTo(-10,-17);g.lineTo(10,-1);g.stroke();g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(-11,-18,22,18)}
  else if(k==='pot'){g.fillStyle='#B4623F';g.beginPath();g.moveTo(-6,-10);g.lineTo(6,-10);g.lineTo(4.5,0);g.lineTo(-4.5,0);g.fill();g.fillStyle='#C9774F';g.fillRect(-7,-12,14,3);g.fillStyle='#5E8B45';for(const [a,b] of[[-4,-15],[0,-19],[4,-15],[-1,-13]]){g.beginPath();g.ellipse(a,b,3,4,a*.1,0,7);g.fill()}g.fillStyle=r()<.5?'#E7A13C':'#D9637A';g.beginPath();g.arc(0,-20,2.4,0,7);g.fill()}
  else if(k==='wood'){for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){const lx=-12+j*8+i*4,ly=-4-i*6.5;g.fillStyle='#8B5E3C';g.beginPath();g.arc(lx,ly,3.8,0,7);g.fill();g.fillStyle='#D9B07A';g.beginPath();g.arc(lx,ly,2.6,0,7);g.fill();g.strokeStyle='#A9784A';g.lineWidth=.6;g.beginPath();g.arc(lx,ly,1.3,0,7);g.stroke()}}
  else if(k==='mailbox'){g.fillStyle='#6B4428';g.fillRect(-1.6,-22,3.2,22);g.fillStyle='#B0382E';g.beginPath();g.moveTo(-8,-22);g.lineTo(8,-22);g.lineTo(8,-32);g.arc(0,-32,8,0,Math.PI,true);g.closePath();g.fill();g.fillStyle='#7E2620';g.fillRect(-8,-24,16,2);g.fillStyle='#E9DFC8';g.fillRect(9,-38,1.6,10);g.fillStyle='#D9A63A';g.fillRect(10.6,-38,5,3.5);g.strokeStyle=AOL;g.lineWidth=1.1;g.beginPath();g.moveTo(-8,-22);g.lineTo(8,-22);g.lineTo(8,-32);g.arc(0,-32,8,0,Math.PI,true);g.closePath();g.stroke()}
  else if(k==='sack'){g.fillStyle='#CDB48A';g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(-11,-12,-4,-16);g.lineTo(4,-16);g.quadraticCurveTo(11,-12,8,0);g.closePath();g.fill();g.fillStyle='#A88E63';g.fillRect(-4,-17,8,2.4);g.strokeStyle=AOL;g.lineWidth=1;g.stroke()}
  else if(k==='lantern'){g.fillStyle='#3E3A3A';g.fillRect(-.8,-8,1.6,4);g.fillStyle='#3E3A3A';g.fillRect(-4,-4,8,1.6);g.fillStyle=r.lit?'#FFD978':'#C9C2A8';g.fillRect(-3,-2.4,6,7);g.fillStyle='#3E3A3A';g.fillRect(-4,4.6,8,1.6)}
  g.restore()}
/* ---------- 오두막 (집 · 우편부 · 빵집 · 정비소 · 별관) ---------- */
function drawCottage(g,wall,roof,trim,opt={}){const r=mkR(opt.seed||(wall.length*977+roof.charCodeAt(2)*31+7));const lit=!!opt.win,wt=opt.wt||'plank';
  g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,2,92,13,0,0,7);g.fill();
  // 굴뚝
  const chx=opt.chx??34;g.save();g.beginPath();g.rect(chx-9,-168,18,60);g.clip();bricks(g,chx-9,-168,18,60,'#A5644A',r);g.restore();g.fillStyle='#5C514B';g.fillRect(chx-11,-171,22,5);g.strokeStyle=AOL;g.lineWidth=1.4;g.strokeRect(chx-9,-168,18,60);g.strokeRect(chx-11,-171,22,5);
  // 벽
  const WX=-64,WY=-86,WWd=128,WH2=86;g.save();g.beginPath();g.rect(WX,WY,WWd,WH2);g.clip();
  if(wt==='plank')clapboard(g,WX,WY,WWd,WH2,wall,r);else if(wt==='stone')stonework(g,WX,WY,WWd,WH2,wall,r,13);else plaster(g,WX,WY,WWd,WH2,wall,r);
  if(wt==='plaster'){g.fillStyle=trim;for(const x of[WX,WX+WWd-7])g.fillRect(x,WY,7,WH2);g.fillRect(WX,WY+30,WWd,5);g.fillStyle=sh(trim,-.3);g.fillRect(WX,WY+35,WWd,1)}
  else{g.fillStyle=trim;for(const x of[WX,WX+WWd-6])g.fillRect(x,WY,6,WH2);g.fillStyle=sh(trim,.18);for(const x of[WX,WX+WWd-6])g.fillRect(x+1,WY,1.2,WH2)}
  const eg=g.createLinearGradient(0,WY,0,WY+18);eg.addColorStop(0,'rgba(30,15,5,.38)');eg.addColorStop(1,'rgba(30,15,5,0)');g.fillStyle=eg;g.fillRect(WX,WY,WWd,18);
  stonework(g,WX,-13,WWd,13,'#9C958A',r,11);
  if(opt.ivy){for(let i=0;i<46;i++){const a=r(),x=WX+2+a*16+(r()<.5?0:WWd-22),y=WY+10+r()*(WH2-14);g.fillStyle=r()<.5?'#5E8B45':'#4F7A3B';g.beginPath();g.ellipse(x,y,3,2.3,r()*3,0,7);g.fill()}}
  g.restore();g.strokeStyle=AOL;g.lineWidth=2;g.strokeRect(WX,WY,WWd,WH2);
  // 차양
  if(opt.awning){const ac=opt.awning===1?'#B5483B':opt.awning;for(let i=0;i<8;i++){const x=-60+i*15;g.fillStyle=i%2?'#EFE3C8':ac;g.beginPath();g.moveTo(x,WY+4);g.lineTo(x+15,WY+4);g.lineTo(x+16,WY+18);g.quadraticCurveTo(x+7.5,WY+23,x-1,WY+18);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,WY+4,15,3)}g.strokeStyle=AOL;g.lineWidth=1.1;g.beginPath();for(let i=0;i<8;i++){const x=-60+i*15;g.moveTo(x-1,WY+18);g.quadraticCurveTo(x+7.5,WY+23,x+16,WY+18)}g.stroke()}
  // 창문 · 문
  for(const s of[-1,1])windowA(g,s*38,-52,24,22,{trim:opt.wtrim||'#EFE6D2',lit,shut:opt.shut,box:opt.flowers||['#E7A13C','#D9637A','#F2EBDD']},r);
  doorA(g,opt.doorx||0,-12,26,44,opt.door||'#7E5434',r,{lit,win:1});
  if(opt.lamp){g.save();g.translate((opt.doorx||0)+24,-50);prop(g,'lantern',0,0,Object.assign(()=>.5,{lit}));g.restore()}
  // 지붕
  const rf=PP('M -86 -80 L -58 -142 L 58 -142 L 86 -80 Z');g.fillStyle='rgba(30,15,5,.3)';g.fill(PP('M -86 -78 L 86 -78 L 84 -74 L -84 -74 Z'));
  shingles(g,rf,-90,-144,90,-78,roof,9,13,r);
  g.fillStyle=sh(roof,-.45);g.beginPath();g.moveTo(-88,-80);g.lineTo(88,-80);g.lineTo(86,-75);g.lineTo(-86,-75);g.fill();
  g.fillStyle=trim;g.beginPath();g.moveTo(-60,-146);g.lineTo(60,-146);g.lineTo(58,-140);g.lineTo(-58,-140);g.fill();
  g.strokeStyle=AOL;g.lineWidth=2;g.beginPath();g.moveTo(-88,-75);g.lineTo(-88,-80);g.lineTo(-60,-146);g.lineTo(60,-146);g.lineTo(88,-80);g.lineTo(88,-75);g.closePath();g.stroke();
  if(opt.dormer){const dx=-30;g.fillStyle=sh(roof,-.3);g.beginPath();g.moveTo(dx-15,-104);g.lineTo(dx,-126);g.lineTo(dx+15,-104);g.fill();g.fillStyle=wall;g.fillRect(dx-11,-110,22,10);windowA(g,dx,-113,12,10,{trim:opt.wtrim||'#EFE6D2',lit},r)}
  if(opt.sign)woodSign(g,0,-96,opt.sign,{ink:opt.signc&&opt.signc!=='#C8578A'?'#3F2614':'#3F2614',fs:13});
  // 소품
  for(const [k,x,y] of(opt.props||[]))prop(g,k,x,y??2,r);
}
function rebuildSprites(){
  const HO={wt:'plaster',sign:'말랑 우편부',props:[['mailbox',78],['pot',-74],['pot',-82,4]],flowers:['#D9637A','#F2EBDD','#E7A13C'],lamp:1,seed:41,chx:-36};
  SPR.home=sprite(190,180,95,170,g=>drawCottage(g,'#E9DCC2','#B4553F','#6A4630',HO));
  SPR.homeN=sprite(190,180,95,170,g=>drawCottage(g,'#E9DCC2','#B4553F','#6A4630',{...HO,win:'#FFE08A'}));
  const H={A:['#C49A6C','#5E7590','#7A5638',{shut:'#5E7590',props:[['wood',-74],['barrel',78]],seed:77,dormer:1}],
    B:['#CFC6B3','#6F8F4E','#5A4636',{wt:'stone',props:[['crate',76],['pot',-76]],seed:93,ivy:1,chx:-34}],
    C:['#E3CFAE','#8A5A3C','#6A4630',{wt:'plaster',awning:1,sign:'보람 빵집',props:[['sack',-76],['sack',-84,5],['barrel',78]],seed:57,lamp:1}]};
  for(const k in H){const [w,r,t,o]=H[k];SPR['h'+k]=sprite(190,180,95,170,g=>drawCottage(g,w,r,t,o));SPR['h'+k+'N']=sprite(190,180,95,170,g=>drawCottage(g,w,r,t,{...o,win:'#FFE08A'}))}
  SPR.gacha=sprite(90,120,45,112,g=>drawGacha(g));
  SPR.shed=sprite(190,170,95,158,g=>drawShed(g));
  SPR.ship=sprite(64,48,32,40,g=>drawShipBox(g));
  SPR.chg=null;SPR.tank=[];
}
/* ---------- 헛간 창고 ---------- */
function drawShed(g){const r=mkR(311);
  g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,2,84,13,0,0,7);g.fill();
  const fac=PP('M -62 0 L -62 -76 L -48 -106 L 0 -128 L 48 -106 L 62 -76 L 62 0 Z');g.save();g.clip(fac);vplanks(g,-62,-130,124,130,'#A2473A',r,8);
  const eg=g.createLinearGradient(0,-128,0,-96);eg.addColorStop(0,'rgba(30,10,5,.35)');eg.addColorStop(1,'rgba(30,10,5,0)');g.fillStyle=eg;g.fillRect(-62,-130,124,34);
  stonework(g,-62,-11,124,11,'#9C958A',r,10);g.restore();
  // 지붕 가장자리
  g.lineJoin='round';g.strokeStyle='#4E4038';g.lineWidth=11;g.beginPath();g.moveTo(-70,-70);g.lineTo(-54,-106);g.lineTo(0,-132);g.lineTo(54,-106);g.lineTo(70,-70);g.stroke();
  g.strokeStyle='#6E5C50';g.lineWidth=4;g.beginPath();g.moveTo(-70,-73);g.lineTo(-54,-109);g.lineTo(0,-135);g.lineTo(54,-109);g.lineTo(70,-73);g.stroke();
  g.fillStyle='#EFE6D2';for(const s of[-1,1])g.fillRect(s*62-(s>0?6:0),-74,6,62);
  // 다락문
  g.fillStyle='#EFE6D2';g.fillRect(-17,-104,34,28);g.fillStyle='#2E1E14';g.fillRect(-13,-100,26,24);g.fillStyle='#D9B65A';for(let i=0;i<9;i++){g.save();g.translate(-12+r()*24,-80+r()*4);g.rotate((r()-.5)*1.4);g.fillRect(-.6,-7,1.2,8);g.restore()}g.fillStyle='#E0C060';g.fillRect(-13,-80,26,4);
  g.strokeStyle='#EFE6D2';g.lineWidth=2.4;g.beginPath();g.moveTo(-13,-100);g.lineTo(13,-76);g.stroke();
  // 큰 문
  g.fillStyle='#EFE6D2';g.fillRect(-36,-66,72,55);for(const s of[-1,1]){const x0=s<0?-32:2;g.save();g.beginPath();g.rect(x0,-62,30,51);g.clip();vplanks(g,x0,-62,30,51,'#963F33',r,7.5);g.restore();g.strokeStyle='#EFE6D2';g.lineWidth=3.6;g.beginPath();g.moveTo(x0+1,-61);g.lineTo(x0+29,-12);g.moveTo(x0+29,-61);g.lineTo(x0+1,-12);g.stroke();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.strokeRect(x0,-62,30,51)}
  g.fillStyle='#3E3A3A';g.fillRect(-4,-40,3,6);g.fillRect(1,-40,3,6);
  g.strokeStyle=AOL;g.lineWidth=1.3;g.strokeRect(-36,-66,72,55);g.strokeRect(-17,-104,34,28);
  woodSign(g,0,-72,'창고',{fs:11,h:14,bg:'#D8B07C'});
  g.strokeStyle=AOL;g.lineWidth=2;g.stroke(fac);
  // 건초 · 쇠스랑
  g.save();g.translate(-78,0);g.fillStyle='#D2AF55';g.beginPath();g.roundRect(-13,-20,26,20,4);g.fill();for(let i=0;i<14;i++){g.fillStyle=r()<.5?'#B8923C':'#E6C76E';g.fillRect(-12+r()*24,-19+r()*18,7,1)}g.fillStyle='#8E6A2E';g.fillRect(-13,-13,26,1.6);g.fillRect(-13,-6,26,1.6);g.strokeStyle=AOL;g.lineWidth=1.1;g.beginPath();g.roundRect(-13,-20,26,20,4);g.stroke();g.restore();
  g.save();g.translate(-68,-6);g.rotate(.32);g.fillStyle='#7B5333';g.fillRect(-1.2,-44,2.4,44);g.fillStyle='#6A6A70';g.fillRect(-6,-50,12,2);for(const x of[-6,-1,4])g.fillRect(x,-58,1.6,8);g.restore()}
/* ---------- 출하 상자 ---------- */
function drawShipBox(g){const r=mkR(55);g.fillStyle='rgba(40,28,12,.25)';g.beginPath();g.ellipse(0,1,26,6,0,0,7);g.fill();
  g.save();g.beginPath();g.rect(-24,-24,48,24);g.clip();clapboard(g,-24,-24,48,24,'#A8754A',r);g.restore();
  g.fillStyle='#8B5E3C';g.beginPath();g.moveTo(-26,-24);g.lineTo(26,-24);g.lineTo(23,-33);g.lineTo(-23,-33);g.closePath();g.fill();g.fillStyle='#A8754A';g.fillRect(-23,-33,46,3);
  g.fillStyle='#4C4540';for(const x of[-24,20])g.fillRect(x,-24,4,24);for(const x of[-23,19])g.fillRect(x,-33,4,9);
  g.fillStyle='#EFE3C8';g.fillRect(-11,-17,22,9);g.fillStyle='#6A4630';g.font='8px Jua, sans-serif';g.textAlign='center';g.fillText('출하',0,-10);
  g.strokeStyle=AOL;g.lineWidth=1.4;g.strokeRect(-24,-24,48,24);g.beginPath();g.moveTo(-26,-24);g.lineTo(26,-24);g.lineTo(23,-33);g.lineTo(-23,-33);g.closePath();g.stroke()}
/* ---------- 물탱크 (나무 급수탑) ---------- */
function tankSprite(lv){const r=mkR(171+lv);return sprite(150,190,75,180,g=>{
  g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,2,40,10,0,0,7);g.fill();
  for(const s of[-1,1]){g.fillStyle='#6E4A2E';g.fillRect(s*18-2.5,-70,5,64)}
  g.strokeStyle='#6E4A2E';g.lineWidth=3;g.beginPath();g.moveTo(-18,-14);g.lineTo(18,-56);g.moveTo(18,-14);g.lineTo(-18,-56);g.stroke();
  for(const s of[-1,1]){g.fillStyle='#8A6240';g.fillRect(s*26-3.5,-72,7,72);g.fillStyle='#A47A52';g.fillRect(s*26-3.5,-72,2,72);g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(s*26-3.5,-72,7,72)}
  g.strokeStyle='#8A6240';g.lineWidth=4;g.beginPath();g.moveTo(-26,-20);g.lineTo(26,-50);g.moveTo(26,-20);g.lineTo(-26,-50);g.stroke();g.strokeStyle=AOL;g.lineWidth=.8;g.stroke();
  g.fillStyle='#4C4540';g.beginPath();g.arc(0,-35,2.4,0,7);g.fill();
  g.save();g.beginPath();g.rect(-38,-80,76,9);g.clip();clapboard(g,-38,-80,76,9,'#9A6A42',r);g.restore();g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(-38,-80,76,9);
  const bx=PP('M -32 -142 L 32 -142 Q 35 -112 32 -80 L -32 -80 Q -35 -112 -32 -142 Z');g.save();g.clip(bx);vplanks(g,-36,-144,72,66,'#A8784C',r,8);
  const bg2=g.createLinearGradient(-34,0,34,0);bg2.addColorStop(0,'rgba(0,0,0,.25)');bg2.addColorStop(.35,'rgba(255,255,255,.08)');bg2.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=bg2;g.fillRect(-36,-144,72,66);g.restore();
  for(const y of[-134,-111,-88]){g.fillStyle='#45403C';g.fillRect(-34,y,68,3.4);g.fillStyle='#6A6460';g.fillRect(-34,y,68,1);g.fillStyle='#8A8480';for(let x=-28;x<30;x+=14){g.beginPath();g.arc(x,y+1.8,.9,0,7);g.fill()}}
  g.strokeStyle=AOL;g.lineWidth=1.8;g.stroke(bx);
  g.fillStyle='#3E3A3A';g.beginPath();g.roundRect(-5,-130,10,46,3);g.fill();
  const rf=PP('M -40 -140 L 0 -172 L 40 -140 Z');shingles(g,rf,-42,-174,42,-138,'#5E7590',6,8,r);g.strokeStyle=AOL;g.lineWidth=1.8;g.stroke(rf);g.fillStyle='#45403C';g.fillRect(-1.5,-180,3,9);g.beginPath();g.arc(0,-181,2.6,0,7);g.fill();
  // 사다리
  g.strokeStyle='#7B5333';g.lineWidth=2.2;g.beginPath();g.moveTo(-46,0);g.lineTo(-40,-84);g.moveTo(-38,0);g.lineTo(-32,-84);g.stroke();for(let i=1;i<10;i++){const y=-i*8.4;ln(g,-46+i*.6,y,-38+i*.6,y,'#7B5333',1.6)}
  // 펌프 받침 + 파이프
  g.strokeStyle='#5E5A56';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(10,-82);g.lineTo(10,-60);g.quadraticCurveTo(10,-48,24,-48);g.lineTo(32,-48);g.stroke();g.strokeStyle='#8A8480';g.lineWidth=1.4;g.stroke();
  g.fillStyle='#45403C';g.beginPath();g.arc(10,-66,4,0,7);g.fill();g.fillStyle='#B0382E';g.fillRect(5,-68,10,4);
  woodSign(g,0,-60,'물탱크',{fs:9,h:12,bg:'#D8B07C'});
},lv)}
function drawTankLive(t){const lv=tankLv(),sc=[0,1,1.12,1.24][lv];if(!SPR.tank)SPR.tank=[];if(!SPR.tank[lv])SPR.tank[lv]=tankSprite(lv);
  const x=P.TANK.x*TS,y=P.TANK.y*TS;ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
  ctx.strokeStyle='#5E5A56';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-26,-4);ctx.quadraticCurveTo(-80,2,-120/sc,20);ctx.stroke();ctx.strokeStyle='#8A8480';ctx.lineWidth=1.2;ctx.stroke();
  blit(SPR.tank[lv],0,0);
  const w=G.tank.w/tankCap();ctx.fillStyle='#2A3A48';ctx.fillRect(-3.5,-128,7,42);const wg=ctx.createLinearGradient(0,-128,0,-86);wg.addColorStop(0,'#7FC4E8');wg.addColorStop(1,'#3D8DC0');ctx.fillStyle=wg;ctx.fillRect(-3.5,-86-42*w,7,42*w);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(-2.5,-86-42*w,1.4,42*w);
  for(let i=1;i<4;i++){ctx.fillStyle='#E9DFC8';ctx.fillRect(-5,-128+i*10.5,3,1.2)}
  ctx.save();ctx.translate(34,-8);ctx.fillStyle='#4C4540';ctx.beginPath();ctx.roundRect(-6,-36,12,36,3);ctx.fill();ctx.fillStyle='#6A6460';ctx.fillRect(-6,-36,3,36);ctx.fillStyle='#45403C';ctx.fillRect(-9,-40,18,5);
  ctx.save();ctx.translate(0,-38);ctx.rotate(-.7+Math.sin(pumpAnim*Math.PI*2)*.6);ctx.fillStyle='#45403C';ctx.fillRect(-1.6,-22,3.2,22);ctx.fillStyle='#7B5333';ctx.beginPath();ctx.roundRect(-3,-28,6,8,2);ctx.fill();ctx.restore();
  ctx.fillStyle='#5E5A56';ctx.fillRect(4,-26,10,4);if(pumpAnim>.05){ctx.fillStyle='rgba(120,190,230,.8)';ctx.beginPath();ctx.ellipse(14,-20+((1-pumpAnim)*10),2,3,0,0,7);ctx.fill()}
  ctx.strokeStyle=AOL;ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(-6,-36,12,36,3);ctx.stroke();ctx.restore();
  ctx.restore()}
/* ---------- 충전소 (나무 지붕 · 태양광 · 충전 기둥) ---------- */
function chgSprite(n){const r=mkR(901+n);return sprite(220,170,110,150,g=>{
  g.fillStyle='rgba(40,28,12,.2)';g.beginPath();g.ellipse(0,4,98,16,0,0,7);g.fill();
  // 뒤 기둥
  for(const s of[-1,1]){g.fillStyle='#6E4A2E';g.fillRect(s*70-3,-108,6,90)}
  // 콘크리트 바닥
  g.save();g.beginPath();g.roundRect(-90,-28,180,36,6);g.clip();g.fillStyle='#B7B0A2';g.fillRect(-90,-28,180,36);for(let i=0;i<40;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.08)';g.beginPath();g.ellipse(-90+r()*180,-28+r()*36,2+r()*6,1+r()*3,0,0,7);g.fill()}
  g.strokeStyle='rgba(60,50,40,.3)';g.lineWidth=1;for(const x of[-30,30]){g.beginPath();g.moveTo(x,-28);g.lineTo(x,8);g.stroke()}g.strokeStyle='rgba(60,50,40,.25)';g.beginPath();g.moveTo(-60,-12);g.lineTo(-52,-4);g.lineTo(-56,6);g.stroke();
  g.fillStyle='rgba(110,140,70,.5)';for(let i=0;i<8;i++){g.beginPath();g.ellipse(-88+r()*176,4+r()*3,3,1.6,0,0,7);g.fill()}g.restore();
  g.fillStyle='#8E877A';g.fillRect(-90,4,180,4);g.strokeStyle=AOL;g.lineWidth=1.6;g.beginPath();g.roundRect(-90,-28,180,36,6);g.stroke();
  // 충전판 · 기둥
  for(let i=0;i<3;i++){const px=(i-1)*55,on=i<n;
    if(on){g.fillStyle='#4C4540';g.beginPath();g.ellipse(px,-8,23,9,0,0,7);g.fill();g.fillStyle='#6B6560';g.beginPath();g.ellipse(px,-9,20,7.6,0,0,7);g.fill();g.strokeStyle='#8A8480';g.lineWidth=1;g.beginPath();g.ellipse(px,-9,13,4.8,0,0,7);g.stroke();
      // 기둥(뒤쪽)
      g.fillStyle='#5A6470';g.beginPath();g.roundRect(px-7,-62,14,38,3);g.fill();g.fillStyle='#727C88';g.fillRect(px-7,-62,4,38);g.fillStyle='#E0B53C';g.fillRect(px-7,-34,14,3);g.fillStyle='#2A2E36';g.fillRect(px-4.5,-57,9,8);
      g.strokeStyle=AOL;g.lineWidth=1.2;g.beginPath();g.roundRect(px-7,-62,14,38,3);g.stroke();
      g.strokeStyle='#2A2E36';g.lineWidth=2.4;g.beginPath();g.moveTo(px+7,-40);g.bezierCurveTo(px+18,-38,px+16,-22,px+8,-18);g.stroke()}
    else{g.save();g.translate(px,-9);for(let j=-1;j<=1;j++){g.fillStyle=sh('#A8784C',j*.06);g.beginPath();g.roundRect(-22,j*6-3,44,6,2);g.fill()}g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(-22,-9,44,18);g.restore()}}
  // 배터리 함
  g.save();g.translate(-96,-6);g.fillStyle='#5A6470';g.beginPath();g.roundRect(-10,-34,20,34,3);g.fill();g.fillStyle='#727C88';g.fillRect(-10,-34,5,34);g.fillStyle='#E0B53C';g.beginPath();g.moveTo(1,-26);g.lineTo(-3,-18);g.lineTo(1,-18);g.lineTo(-1,-11);g.lineTo(4,-20);g.lineTo(0,-20);g.closePath();g.fill();g.strokeStyle=AOL;g.lineWidth=1.2;g.beginPath();g.roundRect(-10,-34,20,34,3);g.stroke();g.restore();
  // 앞 기둥 · 보
  for(const s of[-1,1]){g.fillStyle='#8A6240';g.fillRect(s*84-4,-104,8,104);g.fillStyle='#A47A52';g.fillRect(s*84-4,-104,2.4,104);g.fillStyle='#6E4A2E';g.fillRect(s*84-6,-6,12,6);g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(s*84-4,-104,8,104)}
  g.fillStyle='#8A6240';g.fillRect(-92,-106,184,8);g.fillStyle='#A47A52';g.fillRect(-92,-106,184,2);g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(-92,-106,184,8);
  for(const s of[-1,1]){g.strokeStyle='#8A6240';g.lineWidth=5;g.beginPath();g.moveTo(s*84,-80);g.lineTo(s*64,-100);g.stroke()}
  // 함석 지붕
  const rf=PP('M -100 -100 L 100 -100 L 90 -134 L -90 -134 Z');g.save();g.clip(rf);g.fillStyle='#8C969A';g.fillRect(-102,-136,204,38);for(let x=-100;x<100;x+=6){g.fillStyle='#A3ADB0';g.fillRect(x,-136,2.2,38);g.fillStyle='#6E777B';g.fillRect(x+4,-136,1.2,38)}
  for(let i=0;i<10;i++){g.fillStyle='rgba(150,90,50,.22)';g.beginPath();g.ellipse(-96+r()*192,-102-r()*30,2+r()*5,1+r()*2,0,0,7);g.fill()}g.restore();g.strokeStyle=AOL;g.lineWidth=1.6;g.stroke(rf);
  g.fillStyle='#5E676B';g.fillRect(-100,-101,200,3);
  // 태양광 패널
  for(const s of[-1,1]){const pc=PP(`M ${s*6} -104 L ${s*86} -104 L ${s*78} -130 L ${s*10} -130 Z`);g.fillStyle='#C9CDD0';g.fill(pc);g.save();g.translate(0,0);const ip=PP(`M ${s*9} -106.5 L ${s*83} -106.5 L ${s*76} -127.5 L ${s*12} -127.5 Z`);g.clip(ip);
    g.fillStyle='#2E3D57';g.fillRect(-90,-132,180,30);g.strokeStyle='rgba(170,190,215,.45)';g.lineWidth=.8;for(let k=0;k<=7;k++){const a=k/7;g.beginPath();g.moveTo(s*(9+a*74),-106.5);g.lineTo(s*(12+a*64),-127.5);g.stroke()}for(const y of[-113.5,-120.5]){g.beginPath();g.moveTo(-90,y);g.lineTo(90,y);g.stroke()}
    g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(s*20,-128);g.lineTo(s*34,-128);g.lineTo(s*26,-106);g.lineTo(s*12,-106);g.fill();g.restore();g.strokeStyle=AOL;g.lineWidth=1.1;g.stroke(pc)}
  // 간판
  g.strokeStyle='#4A3A2A';g.lineWidth=1.2;ln(g,-22,-98,-22,-92,'#4A3A2A',1.2);ln(g,22,-98,22,-92,'#4A3A2A',1.2);
  g.fillStyle='#2F4A3A';g.beginPath();g.roundRect(-30,-92,60,17,3);g.fill();g.strokeStyle='#D8C9A2';g.lineWidth=1;g.beginPath();g.roundRect(-28,-90,56,13,2);g.stroke();
  g.fillStyle='#EBD9A8';g.font='11px Jua, sans-serif';g.textAlign='center';g.fillText('충전소',4,-80);g.fillStyle='#E0B53C';g.beginPath();g.moveTo(-17,-88);g.lineTo(-21,-82);g.lineTo(-18,-82);g.lineTo(-20,-77);g.lineTo(-15,-84);g.lineTo(-18,-84);g.closePath();g.fill();
},n)}
function drawChargerLive(t){const n=docks();if(!SPR.chg||SPR.chg.n!==n){SPR.chg=chgSprite(n);SPR.chg.n=n}
  const x=P.CHG.x*TS,y=P.CHG.y*TS;blit(SPR.chg,x,y);ctx.save();ctx.translate(x,y);
  for(let i=0;i<n;i++){const px=(i-1)*55,busy=dockOwner[i];const a=busy?.55+.45*Math.sin(t*5+i):.35;
    ctx.fillStyle=busy?`rgba(120,230,150,${a*.35})`:'rgba(120,230,150,.12)';ctx.beginPath();ctx.ellipse(px,-9,16,5.6,0,0,7);ctx.fill();
    ctx.fillStyle=busy?(Math.sin(t*6+i)>0?'#9BF0A8':'#5FD27A'):'#4E7A5A';ctx.fillRect(px-3.5,-55,7,4);
    if(busy){const b=G.bots[busy]&&G.bots[busy].bat||0;ctx.fillStyle='#2A2E36';ctx.fillRect(px-4.5,-49,9,2.4);ctx.fillStyle='#E0B53C';ctx.fillRect(px-4.5,-49,9*b/100,2.4)}}
  ctx.restore()}
/* ---------- 게시판 · 우체통 ---------- */
function drawBoardLive(t){const x=P.BOARD.x*TS,y=P.BOARD.y*TS;if(!SPR.board){const r=mkR(401);SPR.board=sprite(120,110,60,100,g=>{
    g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(-14,2,36,7,0,0,7);g.fill();
    for(const px of[-46,-12]){g.fillStyle='#7B5333';g.fillRect(px-2.5,-62,5,62);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(px-2.5,-62,5,62)}
    g.save();g.beginPath();g.rect(-52,-70,46,34);g.clip();clapboard(g,-52,-70,46,34,'#B08458',r);g.restore();g.strokeStyle='#6B4428';g.lineWidth=3;g.strokeRect(-52,-70,46,34);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(-53.5,-71.5,49,37);
    const rf=PP('M -58 -70 L -29 -84 L 0 -70 Z');shingles(g,rf,-60,-86,2,-68,'#5E7590',5,7,r);g.strokeStyle=AOL;g.lineWidth=1.2;g.stroke(rf);
    prop(g,'mailbox',22,0,r)})}
  blit(SPR.board,x,y);ctx.save();ctx.translate(x,y);
  const cols=['#F2EBDD','#EFD9A8','#E9C9C9'];for(let i=0;i<G.reqs.length;i++){const px=-47+i*14,py=-66+(i%2)*5;ctx.save();ctx.translate(px+6,py+8);ctx.rotate((i-1)*.08);ctx.fillStyle=cols[i];ctx.fillRect(-6,-8,12,15);ctx.fillStyle='rgba(60,40,20,.35)';for(let k=0;k<3;k++)ctx.fillRect(-4,-4+k*3.6,8,.9);ctx.fillStyle='#B0382E';ctx.beginPath();ctx.arc(0,-7,1.4,0,7);ctx.fill();ctx.restore()}
  if(G.reqs.length){ctx.fillStyle='#D9A63A';ctx.save();ctx.translate(32,-38);ctx.fillRect(-1,-1,5,3.5);ctx.restore()}
  ctx.restore()}
/* ---------- 새 지역 건물 (정적 부분은 스프라이트로 캐시) ---------- */
const ASPR={};
function aspr(k,w,h,ax,ay,fn){return ASPR[k]||(ASPR[k]=sprite(w,h,ax,ay,fn))}
function dGH(g){blit2(g,aspr('gh',200,150,100,140,g=>{const r=mkR(611);
  g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,3,90,14,0,0,7);g.fill();
  stonework(g,-80,-16,160,16,'#9C958A',r,10);g.strokeStyle=AOL;g.lineWidth=1.4;g.strokeRect(-80,-16,160,16);
  const body=PP('M -74 -16 L -74 -66 L 0 -108 L 74 -66 L 74 -16 Z');g.save();g.clip(body);
  const gl=g.createLinearGradient(0,-108,0,-16);gl.addColorStop(0,'#BFD9DF');gl.addColorStop(1,'#8FB3B5');g.fillStyle=gl;g.fillRect(-80,-110,160,96);
  // 안쪽 화분 선반 · 덩굴
  g.fillStyle='#7B5333';g.fillRect(-70,-36,140,4);for(let i=0;i<11;i++){const x=-64+i*13;g.fillStyle='#B4623F';g.fillRect(x-4,-44,8,8);g.fillStyle=['#5E8B45','#6E9A4E','#4F7A3B'][i%3];g.beginPath();g.ellipse(x,-50,7,7,0,0,7);g.fill();if(r()<.6){g.fillStyle=['#D9637A','#E7A13C','#C24A3A'][i%3];g.beginPath();g.arc(x+(r()-.5)*6,-50+(r()-.5)*5,1.8,0,7);g.fill()}}
  for(const x of[-50,0,50]){g.strokeStyle='#4F7A3B';g.lineWidth=1.6;g.beginPath();g.moveTo(x,-36);for(let y=-36;y>-92;y-=6)g.lineTo(x+Math.sin(y*.3)*4,y);g.stroke();for(let y=-42;y>-90;y-=9){g.fillStyle='#6E9A4E';g.beginPath();g.ellipse(x+Math.sin(y*.3)*4+4,y,4,2.6,.5,0,7);g.fill();if(r()<.4){g.fillStyle='#C24A3A';g.beginPath();g.arc(x-3,y+2,2.2,0,7);g.fill()}}}
  g.fillStyle='rgba(225,240,242,.28)';g.fillRect(-80,-110,160,96);
  g.fillStyle='rgba(255,255,255,.35)';for(const x of[-60,-18,30]){g.beginPath();g.moveTo(x,-16);g.lineTo(x+10,-16);g.lineTo(x+40,-90);g.lineTo(x+30,-90);g.fill()}
  g.restore();
  g.strokeStyle='#EDE6D6';g.lineWidth=3;for(let x=-74;x<=74;x+=18.5){g.beginPath();g.moveTo(x,-16);g.lineTo(x,-66+Math.min(0,-(74-Math.abs(x))*42/74));g.stroke()}g.beginPath();g.moveTo(-74,-44);g.lineTo(74,-44);g.stroke();
  for(let k=1;k<4;k++){const f=k/4;g.beginPath();g.moveTo(-74+74*f,-66-42*f);g.lineTo(74-74*f,-66-42*f);g.stroke()}
  g.strokeStyle=AOL;g.lineWidth=2;g.stroke(body);g.strokeStyle='#C9C2B0';g.lineWidth=1;g.stroke(body);
  g.fillStyle='#6A8A8C';g.fillRect(-10,-108,20,6);g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(-10,-108,20,6);
  g.fillStyle='#EDE6D6';g.fillRect(-13,-48,26,32);g.fillStyle='rgba(150,190,195,.9)';g.fillRect(-10,-45,9,28);g.fillRect(1,-45,9,28);g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(-13,-48,26,32);g.fillStyle='#D9B45A';g.beginPath();g.arc(-3,-30,1.4,0,7);g.arc(3,-30,1.4,0,7);g.fill();
  for(const [x,c] of[[-84,'#9C7CC9'],[-92,'#B79CDD'],[86,'#E7A13C']]){g.fillStyle='#5E8B45';g.beginPath();g.ellipse(x,-4,7,5,0,0,7);g.fill();for(let i=0;i<5;i++){g.fillStyle=c;g.fillRect(x-5+i*2.5,-14-r()*4,1.6,6)}}
}),0,0)}
function blit2(g,s,x,y){g.drawImage(s.c,x-s.ax,y-s.ay,s.w,s.h)}
function dMill(g,t){blit2(g,aspr('mill',140,190,70,170,g=>{const r=mkR(733);
  g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,3,56,12,0,0,7);g.fill();
  const body=PP('M -36 0 L -24 -116 L 24 -116 L 36 0 Z');g.save();g.clip(body);stonework(g,-40,-50,80,50,'#A39B8D',r,11);clapboard(g,-40,-118,80,68,'#C9B48E',r);
  const bg=g.createLinearGradient(-36,0,36,0);bg.addColorStop(0,'rgba(0,0,0,.18)');bg.addColorStop(.4,'rgba(255,255,255,.06)');bg.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=bg;g.fillRect(-40,-118,80,118);g.restore();
  g.fillStyle='#7B5333';g.fillRect(-32,-52,64,4);g.strokeStyle=AOL;g.lineWidth=1.8;g.stroke(body);
  doorA(g,0,-1,18,30,'#7E5434',r,{});windowA(g,0,-82,12,14,{trim:'#EFE6D2'},r);
  const cap=PP('M -32 -112 Q -30 -150 0 -158 Q 30 -150 32 -112 Z');shingles(g,cap,-34,-160,34,-110,'#6B4A3A',7,9,r);g.strokeStyle=AOL;g.lineWidth=1.8;g.stroke(cap);g.fillStyle='#4C4540';g.fillRect(-34,-114,68,4);
  prop(g,'sack',-42,2,r);prop(g,'sack',-50,5,r);
}),0,0);
  g.save();g.translate(0,-124);g.rotate(t*.6);for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle='#6E4A2E';g.fillRect(-2.4,-80,4.8,76);
    g.fillStyle='rgba(239,228,204,.95)';g.fillRect(3,-78,18,58);g.strokeStyle='#7B5333';g.lineWidth=1.2;for(let k=0;k<6;k++){g.beginPath();g.moveTo(3,-76+k*11);g.lineTo(21,-76+k*11);g.stroke()}g.beginPath();g.moveTo(12,-78);g.lineTo(12,-20);g.stroke();g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(3,-78,18,58)}
  g.fillStyle='#4C4540';g.beginPath();g.arc(0,0,6,0,7);g.fill();g.fillStyle='#8A8480';g.beginPath();g.arc(-1.5,-1.5,2,0,7);g.fill();g.restore()}
function dFount(g,t){blit2(g,aspr('fount',170,110,85,90,g=>{const r=mkR(811);
  g.fillStyle='rgba(40,28,12,.2)';g.beginPath();g.ellipse(0,4,74,15,0,0,7);g.fill();
  g.save();g.beginPath();g.ellipse(0,-4,66,20,0,0,7);g.clip();stonework(g,-68,-26,136,32,'#B3AC9E',r,10);g.restore();g.strokeStyle=AOL;g.lineWidth=1.6;g.beginPath();g.ellipse(0,-4,66,20,0,0,7);g.stroke();
  g.fillStyle='#CFC8B8';g.beginPath();g.ellipse(0,-10,64,17,0,0,7);g.fill();
  g.fillStyle='#4E8BA0';g.beginPath();g.ellipse(0,-10,56,13,0,0,7);g.fill();g.fillStyle='rgba(140,200,215,.6)';g.beginPath();g.ellipse(0,-12,50,10,0,0,7);g.fill();
  for(let i=0;i<5;i++){g.fillStyle='#D9A63A';g.beginPath();g.ellipse(-30+r()*60,-10+(r()-.5)*8,1.8,1,0,0,7);g.fill()}
  g.save();g.beginPath();g.rect(-8,-50,16,42);g.clip();stonework(g,-8,-50,16,42,'#BDB6A8',r,7);g.restore();g.strokeStyle=AOL;g.lineWidth=1.2;g.strokeRect(-8,-50,16,42);
  g.fillStyle='#BDB6A8';g.beginPath();g.ellipse(0,-50,24,7,0,0,7);g.fill();g.strokeStyle=AOL;g.lineWidth=1.2;g.stroke();g.fillStyle='#5E9CB0';g.beginPath();g.ellipse(0,-51.5,19,4.6,0,0,7);g.fill();
  g.fillStyle='#A39B8D';g.beginPath();g.moveTo(-4,-52);g.lineTo(4,-52);g.lineTo(2.4,-62);g.lineTo(-2.4,-62);g.fill();g.beginPath();g.arc(0,-64,4,0,7);g.fill();
}),0,0);
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.2;for(let i=0;i<3;i++){const q=((t*.5+i/3)%1);g.globalAlpha=1-q;g.beginPath();g.ellipse(0,-11,12+q*38,3+q*8,0,0,7);g.stroke()}g.globalAlpha=1;
  g.strokeStyle='rgba(200,232,245,.85)';g.lineWidth=2.2;g.setLineDash([5,4]);g.lineDashOffset=-t*30;for(const s of[-1,1]){g.beginPath();g.moveTo(0,-66);g.quadraticCurveTo(s*20,-84,s*22,-52);g.stroke();g.beginPath();g.moveTo(s*18,-52);g.quadraticCurveTo(s*34,-56,s*44,-14);g.stroke()}g.setLineDash([]);
  if(G.wishDay!==G.day){const s=Math.sin(t*4)*.5+.5;g.globalAlpha=.55+.45*s;g.fillStyle='#FFE08A';g.beginPath();g.arc(0,-92,5+s*1.5,0,7);g.fill();g.fillStyle='#FFF6D8';g.beginPath();g.arc(0,-92,2.4,0,7);g.fill();g.globalAlpha=1}}
function dBee(g,t){blit2(g,aspr('bee',150,110,75,92,g=>{const r=mkR(911);
  g.fillStyle='rgba(40,28,12,.2)';g.beginPath();g.ellipse(0,3,66,11,0,0,7);g.fill();
  for(const [ox,n] of[[-24,3],[24,2]]){g.save();g.translate(ox,0);g.fillStyle='#6E4A2E';for(const x of[-15,13])g.fillRect(x,-12,3,12);g.fillStyle='#8A6240';g.fillRect(-19,-15,38,4);
    for(let k=0;k<n;k++){const y=-15-(k+1)*17,c=['#E6DCC4','#D9C58C','#E6DCC4'][k];g.save();g.beginPath();g.rect(-17,y,34,17);g.clip();clapboard(g,-17,y,34,17,c,r);g.restore();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-17,y+15,34,2);g.fillStyle='#6E4A2E';g.fillRect(-6,y+7,12,2.4);g.strokeStyle=AOL;g.lineWidth=1.1;g.strokeRect(-17,y,34,17)}
    const top=-15-n*17;g.fillStyle='#8C969A';g.beginPath();g.moveTo(-21,top);g.lineTo(21,top);g.lineTo(18,top-7);g.lineTo(-18,top-7);g.closePath();g.fill();g.strokeStyle=AOL;g.lineWidth=1.1;g.stroke();g.fillStyle='#6E777B';g.fillRect(-21,top-1.6,42,1.6);
    g.fillStyle='#2E1E14';g.fillRect(-7,-19,14,2.4);g.restore()}
  for(let i=0;i<14;i++){const x=-66+r()*132;if(Math.abs(x)<44)continue;g.fillStyle='#5E8B45';g.fillRect(x,-10,1.2,10);g.fillStyle=r()<.6?'#9C7CC9':'#B79CDD';for(let k=0;k<4;k++)g.fillRect(x-1,-12-k*2.2,3,1.8)}
}),0,0);
  for(let i=0;i<6;i++){const a=t*2.2+i*1.1,x=Math.cos(a)*(34+i*3),y=-50+Math.sin(a*1.4)*14;g.fillStyle='#E0B53C';g.beginPath();g.ellipse(x,y,2.6,2,0,0,7);g.fill();g.fillStyle='#2E1E14';g.fillRect(x-.6,y-2,1.2,4);g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(x-.5,y-2.6,1.8,1.1,0,0,7);g.fill()}
  const f=Math.min(1,G.honey/honeyCap());if(f>.25){g.save();g.translate(0,-88);g.fillStyle='rgba(255,250,235,.9)';g.beginPath();g.roundRect(-8,-12,16,20,3);g.fill();g.fillStyle='#D9952A';g.fillRect(-6,-10+16*(1-f),12,16*f);g.fillStyle='#7B5333';g.fillRect(-9,-15,18,4);g.strokeStyle=AOL;g.lineWidth=1.1;g.beginPath();g.roundRect(-8,-12,16,20,3);g.stroke();
    if(f>=1){g.fillStyle='#3F2614';g.font="800 9px 'Pretendard Variable',sans-serif";g.textAlign='center';g.fillText('가득!',0,-19)}g.restore()}}
function dClock(g,t){blit2(g,aspr('clock',110,250,55,232,g=>{const r=mkR(1011);
  g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,3,44,10,0,0,7);g.fill();
  g.save();g.beginPath();g.rect(-28,-150,56,150);g.clip();stonework(g,-28,-150,56,150,'#B5A890',r,12);const bg=g.createLinearGradient(-28,0,28,0);bg.addColorStop(0,'rgba(0,0,0,.12)');bg.addColorStop(.6,'rgba(255,255,255,.05)');bg.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=bg;g.fillRect(-28,-150,56,150);g.restore();
  g.fillStyle='#7B5333';for(const y of[-150,-92])g.fillRect(-31,y,62,6);g.strokeStyle=AOL;g.lineWidth=1.8;g.strokeRect(-28,-150,56,150);
  doorA(g,0,-1,20,34,'#6E4A2E',r,{});windowA(g,0,-64,10,14,{trim:'#EFE6D2'},r);
  g.fillStyle='#2E1E14';g.beginPath();g.moveTo(-12,-152);g.lineTo(-12,-168);g.arc(0,-168,12,Math.PI,0);g.lineTo(12,-152);g.fill();g.fillStyle='#B8923C';g.beginPath();g.moveTo(-6,-156);g.quadraticCurveTo(-6,-170,0,-171);g.quadraticCurveTo(6,-170,6,-156);g.fill();
  g.save();g.beginPath();g.rect(-26,-182,52,32);g.clip();stonework(g,-26,-182,52,32,'#B5A890',r,10);g.restore();g.fillStyle='#2E1E14';g.beginPath();g.moveTo(-10,-152);g.lineTo(-10,-166);g.arc(0,-166,10,Math.PI,0);g.lineTo(10,-152);g.fill();g.fillStyle='#B8923C';g.beginPath();g.moveTo(-5,-155);g.quadraticCurveTo(-5,-168,0,-169);g.quadraticCurveTo(5,-168,5,-155);g.fill();g.strokeStyle=AOL;g.lineWidth=1.4;g.strokeRect(-26,-182,52,32);
  const sp=PP('M -32 -180 L 0 -226 L 32 -180 Z');shingles(g,sp,-34,-228,34,-178,'#4A5468',7,8,r);g.strokeStyle=AOL;g.lineWidth=1.8;g.stroke(sp);g.fillStyle='#45403C';g.fillRect(-1.4,-238,2.8,14);
  g.fillStyle='#EFE6D2';g.beginPath();g.arc(0,-118,19,0,7);g.fill();g.strokeStyle='#45403C';g.lineWidth=3;g.stroke();g.strokeStyle=AOL;g.lineWidth=1;g.beginPath();g.arc(0,-118,20.6,0,7);g.stroke();
  g.strokeStyle='#45403C';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.lineWidth=i%3?1:2;g.beginPath();g.moveTo(Math.cos(a)*13.5,-118+Math.sin(a)*13.5);g.lineTo(Math.cos(a)*16.5,-118+Math.sin(a)*16.5);g.stroke()}
}),0,0);
  const hm=G.time*24,ha=(hm%12)/12*Math.PI*2-Math.PI/2,ma=(hm%1)*Math.PI*2-Math.PI/2;g.strokeStyle='#2E1E14';g.lineCap='round';g.lineWidth=2.6;g.beginPath();g.moveTo(0,-118);g.lineTo(Math.cos(ha)*8,-118+Math.sin(ha)*8);g.stroke();g.lineWidth=1.6;g.beginPath();g.moveTo(0,-118);g.lineTo(Math.cos(ma)*13,-118+Math.sin(ma)*13);g.stroke();g.fillStyle='#B8923C';g.beginPath();g.arc(0,-118,2,0,7);g.fill();
  g.save();g.translate(0,-238);g.fillStyle='#B0382E';g.beginPath();g.moveTo(1.4,0);g.lineTo(13+Math.sin(t*3)*1.5,4);g.lineTo(1.4,8);g.fill();g.restore()}
function dPlot(g,b,ok){const r=mkR(5);g.strokeStyle='rgba(120,90,50,.55)';g.lineWidth=1.2;g.setLineDash([4,3]);g.beginPath();g.moveTo(-46,-12);g.lineTo(46,-12);g.lineTo(52,6);g.lineTo(-52,6);g.closePath();g.stroke();g.setLineDash([]);
  for(const [x,y] of[[-46,-12],[46,-12],[52,6],[-52,6]]){g.fillStyle='#8A6240';g.fillRect(x-1.6,y-10,3.2,11);g.fillStyle='#D8C9A2';g.fillRect(x-1.6,y-10,3.2,2)}
  g.fillStyle='#7B5333';g.fillRect(-2,-40,4,40);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(-2,-40,4,40);
  woodSign(g,0,-52,b.n,{fs:11,h:17,bg:ok?'#D8B07C':'#BFAF94'});
  g.font="800 10px 'Pretendard Variable',Pretendard,sans-serif";g.textAlign='center';const tx=ok?'건설 가능':`Lv ${b.lv} 해금`;const tw=g.measureText(tx).width+12;
  g.fillStyle=ok?'rgba(63,110,60,.92)':'rgba(60,50,40,.75)';g.beginPath();g.roundRect(-tw/2,-38,tw,14,7);g.fill();g.fillStyle='#F4EAD4';g.fillText(tx,0,-27.5)}
/* ---------- 뽑기 기계 (빈티지 주물 캡슐 기계) ---------- */
function drawGacha(g){const r=mkR(1201);
  g.fillStyle='rgba(40,28,12,.25)';g.beginPath();g.ellipse(0,2,30,8,0,0,7);g.fill();
  g.fillStyle='#7E2A22';g.beginPath();g.moveTo(-22,0);g.lineTo(22,0);g.lineTo(18,-40);g.lineTo(-18,-40);g.closePath();g.fill();
  const bg=g.createLinearGradient(-22,0,22,0);bg.addColorStop(0,'#8E2F26');bg.addColorStop(.35,'#C24A3A');bg.addColorStop(.6,'#A83C30');bg.addColorStop(1,'#6E241D');g.fillStyle=bg;g.beginPath();g.moveTo(-20,-2);g.lineTo(20,-2);g.lineTo(16.5,-40);g.lineTo(-16.5,-40);g.closePath();g.fill();
  g.fillStyle='#C9A24A';g.fillRect(-24,-4,48,4);g.fillRect(-20,-44,40,5);g.fillStyle='#E6C76E';g.fillRect(-20,-44,40,1.4);
  g.fillStyle='#2E1E14';g.beginPath();g.roundRect(-7,-17,14,11,2);g.fill();g.fillStyle='#45403C';g.fillRect(-7,-17,14,2.4);
  g.fillStyle='#C9A24A';g.beginPath();g.arc(0,-29,7,0,7);g.fill();g.fillStyle='#8E7030';g.beginPath();g.arc(0,-29,4.4,0,7);g.fill();g.fillStyle='#E6C76E';g.fillRect(-1,-34,2,10);
  g.strokeStyle=AOL;g.lineWidth=1.4;g.beginPath();g.moveTo(-22,0);g.lineTo(22,0);g.lineTo(18,-40);g.lineTo(-18,-40);g.closePath();g.stroke();
  const gl=E(0,-72,27,28);g.save();g.clip(gl);g.fillStyle='rgba(205,225,230,.55)';g.fill(gl);const cs=['#C24A3A','#3F6E8C','#D9A63A','#5E8B45','#8A6BB0','#E3CFAE'];
  for(let y=-50,row=0;y>-102;y-=8.5,row++)for(let x=-30+(row%2)*4.5;x<32;x+=9){const c=cs[Math.floor(r()*6)];g.fillStyle=c;g.beginPath();g.arc(x,y,4.4,0,7);g.fill();g.fillStyle='#F2EBDD';g.beginPath();g.arc(x,y,4.4,0,Math.PI);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x-1.5,y-1.8,1.2,0,7);g.fill()}
  g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-11,-82,5,12,-.4,0,7);g.fill();g.restore();g.strokeStyle='#45403C';g.lineWidth=2;g.stroke(gl);
  g.fillStyle='#7E2A22';g.beginPath();g.ellipse(0,-99,14,5,0,0,7);g.fill();g.fillStyle='#C9A24A';g.beginPath();g.ellipse(0,-100,9,3,0,0,7);g.fill();g.beginPath();g.arc(0,-104,3.4,0,7);g.fill();
  woodSign(g,0,-114,'말랑 캡슐',{fs:9,h:12,bg:'#E3CFAE'})}
function drawLampPost(g,on){g.fillStyle='rgba(40,28,12,.25)';g.beginPath();g.ellipse(0,1,9,3,0,0,7);g.fill();
  g.fillStyle='#35322F';g.fillRect(-5,-6,10,6);g.fillRect(-2,-58,4,54);g.fillStyle='#55504B';g.fillRect(-2,-58,1.2,54);g.fillRect(-3.4,-30,6.8,3);
  g.fillStyle='#35322F';g.beginPath();g.moveTo(-8,-60);g.lineTo(8,-60);g.lineTo(6,-63);g.lineTo(-6,-63);g.fill();
  g.fillStyle=on?'#FFD978':'#C9C6B4';g.beginPath();g.moveTo(-6,-62);g.lineTo(6,-62);g.lineTo(7.5,-76);g.lineTo(-7.5,-76);g.closePath();g.fill();if(on){g.fillStyle='#FFF2C4';g.fillRect(-2.4,-73,4.8,9)}
  g.strokeStyle='#35322F';g.lineWidth=1.2;g.stroke();g.beginPath();g.moveTo(0,-62);g.lineTo(0,-76);g.stroke();
  g.fillStyle='#35322F';g.beginPath();g.moveTo(-10,-76);g.lineTo(10,-76);g.lineTo(0,-84);g.closePath();g.fill();g.beginPath();g.arc(0,-85,1.8,0,7);g.fill()}
