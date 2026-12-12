/* ===================================================================
   v5 아트: 신규 작물 · 가공품 · 물고기 · 꾸미기 · 건물 · 주민
   (기존 drawCrop/drawDeco의 말랑 스티커 스타일 + art.js 질감 건물)
=================================================================== */
const a2_OL='#5E3A1E';
const a2_RB=['#FF6B8B','#FFA24A','#FFD84D','#7DD87A','#6FB8FF','#B48CFF'];
function a2_hl(g,x,y,rx,ry,a=.55,rot=0){g.fillStyle=`rgba(255,255,255,${a})`;g.fill(E(x,y,rx,ry,rot))}
function a2_starP(cx,cy,r1,r2,n=5,rot=-Math.PI/2){const p=new Path2D();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;i?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();return p}
function a2_spark(g,x,y,s,col='#FFFFFF',a=1){g.save();g.globalAlpha*=a;g.fillStyle=col;g.beginPath();g.moveTo(x,y-s);g.quadraticCurveTo(x+s*.18,y-s*.18,x+s,y);g.quadraticCurveTo(x+s*.18,y+s*.18,x,y+s);g.quadraticCurveTo(x-s*.18,y+s*.18,x-s,y);g.quadraticCurveTo(x-s*.18,y-s*.18,x,y-s);g.fill();g.restore()}
function a2_leaf(g,x,y,a,l,w,fill,ol,vein){const p=xf(PP(`M 0 0 Q ${w} ${-l*.5} 0 ${-l} Q ${-w} ${-l*.5} 0 0 Z`),x,y,a);fs(g,p,fill,ol,2);if(vein){g.strokeStyle=vein;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(a/57.3)*l*.7,y-Math.cos(a/57.3)*l*.7);g.stroke()}}
function a2_stem(g,x0,y0,cx,cy,x1,y1,w=5,c=LEAF,o=LOL){g.lineCap='round';g.strokeStyle=o;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx,cy,x1,y1);g.stroke();g.strokeStyle=c;g.lineWidth=w-2.4;g.stroke()}
function a2_steam(g,x,y,t=0,n=2,h=12,a=.75){g.save();g.lineCap='round';g.lineWidth=2;for(let i=0;i<n;i++){const ox=x+(i-(n-1)/2)*7,ph=t*3+i*1.7;g.strokeStyle=`rgba(255,255,255,${a})`;g.beginPath();g.moveTo(ox,y);g.bezierCurveTo(ox+4+Math.sin(ph)*1.5,y-h*.3,ox-4,y-h*.6,ox+Math.sin(ph)*1.5,y-h);g.stroke()}g.restore()}

/* =========================== 작물 (3단계) =========================== */
function drawCrop2(g,id,t=0){const sw=Math.sin(t*2)*2;g.lineCap='round';g.lineJoin='round';
  if(id==='wheat'){
    a2_leaf(g,-6,-2,-48,16,3.6,'#C9C25A','#7A7A24');a2_leaf(g,6,-2,50,16,3.6,'#C9C25A','#7A7A24');
    const S=[];for(let i=0;i<7;i++){const x=-13+i*4.4,h=28+((i*37)%8),lean=(i-3)*2.2+sw*(.6+(i%3)*.25);S.push([x,h,lean])}
    for(const [x,h,l] of S)a2_stem(g,x*.4,0,x*.6,-h*.5,x+l,-h,3.6,'#E8C25A','#8A6A1A');
    for(const [x,h,l] of S){const a=l*3.2,hx=x+l,hy=-h;g.save();g.translate(hx,hy);g.rotate(a/57.3);
      g.strokeStyle='#B8862A';g.lineWidth=.9;for(const k of[-2,0,2]){g.beginPath();g.moveTo(k*.8,-12);g.lineTo(k*1.6,-19);g.stroke()}
      for(let k=0;k<4;k++)for(const s of[-1,1])fs(g,E(s*2,-2-k*3,2.4,3,s*.45),'#F2CE63','#9A6A14',1.6);
      fs(g,E(0,-14,1.8,2.6),'#F2CE63','#9A6A14',1.4);g.fillStyle='rgba(255,255,255,.55)';g.fill(E(-2,-8,.9,1.4));g.restore()}}
  else if(id==='potato'){fs(g,E(0,-1,19,5.5),'#9A6640');
    for(const a of[-75,-50,-25,0,25,50,75])leaf(g,sw*.3,-6,a+sw*.6,18,7);
    for(const [x,y] of[[-9,-22],[7,-25],[0,-29]]){for(let k=0;k<5;k++){const a=k*1.2566;g.fillStyle='#F4EEFF';g.fill(E(x+Math.cos(a)*2.6,y+Math.sin(a)*2.6,2,2))}g.strokeStyle='rgba(120,90,170,.6)';g.lineWidth=.8;g.stroke(E(x,y,4.4,4.4));g.fillStyle='#FFD84D';g.fill(E(x,y,1.3,1.3))}
    for(const [x,y,rx,ry] of[[-10,-1,7.5,5.2],[9,0,6.5,4.6]]){fs(g,E(x,y,rx,ry,.15),'#D9A66A','#8A5A2A',2);g.fillStyle='#A8763C';g.fill(E(x-2,y-1,.9,.7));g.fill(E(x+3,y+1,.9,.7));a2_hl(g,x-2.4,y-2.4,2.2,1.2,.5)}}
  else if(id==='cabbage'){
    for(const [x,y,rx,ry,r] of[[-14,-8,11,8,-.5],[14,-8,11,8,.5],[0,-4,17,7,0]]){fs(g,E(x,y,rx,ry,r),'#8FCB7A','#3E7A3A',2);g.strokeStyle='#6FAE5E';g.lineWidth=1;g.beginPath();g.moveTo(x*.4,y+2);g.lineTo(x*1.2,y-2);g.stroke()}
    const hd=E(0,-15,13.5,12.5);fs(g,hd,'#CDEBA8','#3E7A3A',2.2);g.save();g.clip(hd);g.strokeStyle='#9CCB7E';g.lineWidth=1.4;
    for(const [x,r] of[[-7,10],[7,10],[0,6]]){g.beginPath();g.arc(x,-15,r,Math.PI*1.1,Math.PI*1.9);g.stroke()}
    g.strokeStyle='#B5DC92';g.beginPath();g.moveTo(0,-4);g.lineTo(0,-20);g.moveTo(0,-10);g.lineTo(-7,-17);g.moveTo(0,-10);g.lineTo(7,-17);g.stroke();g.restore();
    fs(g,E(-11,-17,7,10,-.3),'#A8D98E','#3E7A3A',1.6);fs(g,E(11,-17,7,10,.3),'#A8D98E','#3E7A3A',1.6);a2_hl(g,-4,-21,4,2.4,.5)}
  else if(id==='pepper'){a2_stem(g,0,0,sw*.2,-18,sw*.5,-36,5);a2_stem(g,0,-14,-6,-18,-11,-25,3.6);a2_stem(g,sw*.3,-20,6,-24,11,-29,3.6);
    for(const [x,y,a] of[[0,-8,-60],[0,-12,60],[-11,-25,-30],[11,-29,40],[sw*.5,-36,0],[-4,-30,-20]])leaf(g,x,y,a+sw,13,5.5);
    for(const [x,y,c,r] of[[-10,-24,'#E8433A',10],[11,-28,'#E8433A',-8],[3,-19,'#F2783A',4],[-3,-32,'#E8433A',-14]]){g.save();g.translate(x,y);g.rotate(r/57.3);
      fs(g,PP('M -3.2 0 Q -4.4 9 0 17 Q 1.6 18 1.8 15 Q 3.8 8 3.2 0 Z'),c,'#8A1E18',1.8);g.fillStyle='rgba(255,255,255,.55)';g.fill(E(-1.2,6,.9,4));fs(g,E(0,-.4,3.6,2.2),'#5DB96E',LOL,1.4);g.restore()}}
  else if(id==='blueberry'){fs(g,RR(-2,-10,4,10,2),'#B98256','#6B4527',1.6);const b=E(0,-20,19,15);fs(g,b,LEAF,LOL,2.2);g.save();g.clip(b);g.fillStyle=LDK;g.fill(E(8,-12,16,9));g.fillStyle='#9CE0A6';g.fill(E(-6,-28,8,5));g.restore();
    for(const a of[-60,60])leaf(g,0,-8,a+sw,12,5);
    for(const [cx,cy] of[[-9,-15],[8,-20],[-1,-27],[10,-10]])for(const [dx,dy] of[[0,0],[4.6,1.4],[2,4.4],[-2.6,3.6]]){const x=cx+dx,y=cy+dy;fs(g,E(x,y,3.4,3.4),'#5A6BD0','#232B6A',1.4);g.fillStyle='#2E3A8A';g.fill(a2_starP(x,y-1.6,1.3,.5,5));a2_hl(g,x-1.2,y-.6,.9,.9,.7)}}
  else if(id==='eggplant'){a2_stem(g,0,0,sw*.2,-20,sw*.4,-38,5);a2_stem(g,0,-22,-6,-26,-10,-28,3.4);a2_stem(g,sw*.3,-26,6,-30,10,-31,3.4);
    for(const [x,y,a,l] of[[0,-6,-65,17],[0,-10,65,17],[sw*.4,-38,-25,15],[sw*.4,-38,25,15],[0,-18,-80,14]])leaf(g,x,y,a+sw,l,7);
    for(const [x,y,r,s] of[[-10,-28,14,1],[10,-31,-12,.85]]){g.save();g.translate(x,y);g.rotate(r/57.3);g.scale(s,s);
      fs(g,PP('M 0 0 Q -7 3 -6.5 13 Q -6 22 1 22 Q 8 21 7 11 Q 6 3 0 0 Z'),'#7A4AB8','#3E1F6A',2);g.fillStyle='rgba(255,255,255,.4)';g.fill(E(-3,11,1.4,5,.1));
      fs(g,PP('M -5 4 L -2 1 L 0 5 L 2 1 L 5 4 L 3 -1 L -3 -1 Z'),'#6BAF5A','#2F7A44',1.4);fs(g,RR(-1,-4,2,4,1),'#6BAF5A');g.restore()}}
  else if(id==='rice'){
    for(let i=0;i<9;i++){const a=-46+i*11.5,l=22+((i*13)%9);a2_leaf(g,(i-4)*1.2,0,a+sw*.6,l,2.8,'#9CC95A','#4E7A2A','#B8DC7A')}
    for(const [x,l] of[[-7,-1],[0,0],[7,1]]){const tx=x+sw+l*3,ty=-38+Math.abs(l)*3;a2_stem(g,x*.3,0,x,-24,tx,ty,3.4,'#C9C25A','#6A6A24');
      const ex=tx+l*9+(l?0:7),ey=ty+12;g.strokeStyle='#8A6A1A';g.lineWidth=1.4;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(tx+(ex-tx)*.6,ty-5,ex,ey);g.stroke();
      for(let k=1;k<=6;k++){const f=k/6.4,px=tx+(ex-tx)*f,py=ty+(ey-ty)*f*f-5*Math.sin(f*Math.PI)*.8;for(const s of[-1,1])fs(g,E(px+s*1.6,py+1.4,1.6,2.4,s*.4),'#F2CE63','#9A6A14',1.3)}}}
  else if(id==='lavender'){for(const a of[-60,-35,35,60])a2_leaf(g,0,-1,a,13,3,'#9DB89A','#56704E','#B9D0B4');
    for(let i=0;i<7;i++){const x=(i-3)*4,h=26+((i*29)%8),tx=x*1.6+sw*(.7+(i%2)*.3),ty=-h;a2_stem(g,x*.3,0,x,-h*.5,tx,ty,3,'#8FAE84','#4E6A46');
      for(let k=0;k<6;k++){const s=1-k*.09;fs(g,E(tx+(k%2?1.2:-1.2)*s,ty-k*3.2,2.6*s,2.4*s),k%2?'#A88BE8':'#8E6AD8','#4E3290',1.3)}fs(g,E(tx,ty-19,1.4,1.8),'#C4AFF2','#4E3290',1)}}
  else if(id==='ginseng'){fs(g,E(0,0,14,4),'#9A6640');
    fs(g,PP('M -7 -2 Q -6 -8 0 -8 Q 6 -8 7 -2 Q 8 3 4 5 L 6 8 L 2 6 L 0 9 L -2 6 L -6 8 L -4 4 Q -8 2 -7 -2 Z'),'#F2DDB0','#9A7A4A',1.8);g.strokeStyle='#C9A878';g.lineWidth=.9;for(const y of[-5,-2,1]){g.beginPath();g.moveTo(-4,y);g.lineTo(4,y+.6);g.stroke()}
    a2_stem(g,0,-7,sw*.3,-20,sw*.6,-36,3.6);for(const [x,a] of[[-1,-50],[1,50]])a2_stem(g,sw*.4,-22,x*8,-24,x*15,-27,2.8);
    for(const [cx,cy,ba] of[[-15,-27,-60],[15,-27,60],[sw*.6,-36,0]])for(const d of[-50,-25,0,25,50])leaf(g,cx,cy,ba*.4+d+sw,d===0?13:10,4.5);
    for(let k=0;k<7;k++){const a=k*.9,x=sw*.6+Math.cos(a)*(k?3.4:0),y=-40+Math.sin(a)*(k?3:0);fs(g,E(x,y,2.4,2.4),'#E8333A','#8A1418',1.2);a2_hl(g,x-.7,y-.8,.7,.7,.8)}}
  else if(id==='coffee'){fs(g,RR(-2,-16,4,16,2),'#9A6A42','#5E3A1E',1.6);
    for(const [y,s] of[[-14,1],[-24,.85],[-33,.65]]){g.strokeStyle='#8A5A32';g.lineWidth=2.4;g.beginPath();g.moveTo(-17*s,y+3);g.quadraticCurveTo(0,y-3+sw*.3,17*s,y+3);g.stroke();
      for(const x of[-15,-8,8,15])a2_leaf(g,x*s,y+(Math.abs(x)>10?2:-1),(x<0?-70:70)+sw,11*s+3,5,'#3E8A4A','#1E5A2E','#6FB878');
      for(const x of[-11,-4,4,11]){const cx=x*s,cy=y+3;for(const [dx,dy,c] of[[0,0,'#D8343A'],[2.8,1.6,'#C8242A'],[-2.4,1.8,x>0?'#E8A030':'#D8343A']]){fs(g,E(cx+dx,cy+dy,2.3,2.5),c,'#6A1014',1.2);a2_hl(g,cx+dx-.7,cy+dy-.8,.7,.7,.75)}}}
    a2_leaf(g,0,-34,0+sw,11,5,'#3E8A4A','#1E5A2E','#6FB878')}
  else if(id==='rose'){a2_stem(g,0,0,-4,-14,-9,-24,3.4);a2_stem(g,0,0,6,-16,9,-28,3.4);a2_stem(g,0,0,sw*.3,-20,sw*.5,-37,3.4);
    for(const [x,y,a] of[[-5,-10,-70],[5,-12,70],[-6,-20,-40],[7,-22,45],[0,-28,-20]])leaf(g,x,y,a+sw,12,5.5);
    for(const [x,y,r,k] of[[-9,-26,7,0],[9,-30,7,2],[sw*.5,-40,8,4]]){g.save();g.translate(x,y);g.rotate(Math.sin(t*1.5+k)*.08);
      fs(g,E(0,3,r*.75,r*.45),'#5DB96E',LOL,1.4);
      for(let i=0;i<5;i++){const a=i*1.2566-1.57;fs(g,E(Math.cos(a)*r*.52,Math.sin(a)*r*.5,r*.56,r*.5,a),a2_RB[(i+k)%6],'#7A2A4A',1.6)}
      fs(g,E(0,0,r*.5,r*.48),a2_RB[(k+5)%6],'#7A2A4A',1.4);g.strokeStyle='rgba(122,42,74,.6)';g.lineWidth=1;g.beginPath();g.arc(0,0,r*.26,0,Math.PI*1.4);g.stroke();a2_hl(g,-r*.3,-r*.35,r*.18,r*.12,.8);g.restore()}
    a2_spark(g,15,-41,3.2,'#FFFFFF',.5+.5*Math.sin(t*4));a2_spark(g,-16,-34,2.4,'#FFF6C0',.5+.5*Math.sin(t*4+2))}
  else if(id==='goldmelon'){leaf(g,15,-2,60+sw,12,6);leaf(g,-16,-2,-65-sw,11,5);g.strokeStyle=LOL;g.lineWidth=1.4;g.beginPath();g.moveTo(-2,-25);g.bezierCurveTo(-6,-30,2,-33,-1,-36);g.stroke();
    const mm=E(0,-12,19,13.5);const gr=g.createLinearGradient(0,-26,0,2);gr.addColorStop(0,'#FFE680');gr.addColorStop(1,'#F0A818');fs(g,mm,gr,'#8A5A08',2.2);
    g.save();g.clip(mm);g.strokeStyle='#D9900E';g.lineWidth=3;for(const x of[-11,-4,4,11]){g.beginPath();g.moveTo(x,-27);g.quadraticCurveTo(x+3,-12,x,4);g.stroke()}g.fillStyle='rgba(255,250,210,.35)';g.fill(E(-6,-20,12,6));g.restore();
    fs(g,RR(-2,-28,4,5,2),'#6BAF5A','#2F7A44',1.2);a2_hl(g,-8,-18,4.5,2.6,.6);
    for(let i=0;i<3;i++){const p=(t*.8+i/3)%1,a=Math.sin(p*Math.PI);a2_spark(g,[-17,15,4][i],[-24,-20,-32][i]-p*4,2.2+a*2.2,'#FFF6C0',a)}}
}

/* =========================== 가공품 =========================== */
function drawGood(g,id){const d=(typeof GB!=='undefined'&&GB[id])||{sh:'bag',c1:'#EEE',c2:'#CCC'};const OL=a2_OL,c1=d.c1,c2=d.c2;g.save();g.lineJoin='round';g.lineCap='round';
  g.fillStyle='rgba(60,40,20,.16)';g.fill(E(0,25,20,3.6));
  const S=d.sh;
  if(S==='bag'){const body=PP('M -16 25 Q -23 23 -21 7 Q -19 -7 -10 -11 L 10 -11 Q 19 -7 21 7 Q 23 23 16 25 Z');const top=PP('M -10 -10 Q -15 -18 -13 -25 L -6 -20 L 0 -27 L 6 -20 L 13 -25 Q 15 -18 10 -10 Z');
    sil(g,[[top,c1],[body,c1]],OL,1.3);g.save();g.clip(body);g.fillStyle='rgba(90,60,30,.12)';g.fill(E(14,10,9,18));g.restore();g.save();g.clip(top);g.fillStyle='rgba(90,60,30,.12)';g.fillRect(0,-30,20,20);g.restore();
    fs(g,RR(-12,-14,24,5.5,2.7),c2,OL,2);fs(g,E(9,-10,3,4,.5),c2,OL,1.6);
    fs(g,E(0,8,9,8),'rgba(255,255,255,.75)',sh(c2,-.2),1.6);
    if(id==='flour'){g.strokeStyle='#B8923C';g.lineWidth=1.2;g.beginPath();g.moveTo(0,14);g.lineTo(0,2);g.stroke();for(let k=0;k<3;k++)for(const s of[-1,1])fs(g,E(s*1.6,4+k*3,1.4,2,s*.5),'#E8C25A')}
    else if(id==='cornmeal'){fs(g,E(0,8,3.6,6),'#FFD84D','#B8861A',1.2);a2_leaf(g,-2,13,-30,7,3,LEAF,LOL);a2_leaf(g,2,13,30,7,3,LEAF,LOL)}
    else if(id==='ricepowder'){for(const [x,y,a] of[[-3,9,-.5],[3,9,.5],[0,5,0]])fs(g,E(x,y,1.8,3,a),'#FFFFFF','#9AA8BA',1.2)}
    else if(id==='lavbag'){for(const s of[-3,3]){g.strokeStyle='#5E8B45';g.lineWidth=1;g.beginPath();g.moveTo(s*.4,15);g.lineTo(s,3);g.stroke();for(let k=0;k<4;k++)fs(g,E(s,3+k*2.6,1.6,1.6),'#8A6AD0')}fs(g,E(0,15,3,1.4),'#C9A24A')}
    else fs(g,E(0,8,4,4),c2);
    a2_hl(g,-12,4,2.6,7,.45,.2)}
  else if(S==='bottle'){const b=PP('M -9 -11 L -5.5 -16 L -5.5 -23 L 5.5 -23 L 5.5 -16 L 9 -11 Q 13 -8 13 -2 L 13 21 Q 13 25 9 25 L -9 25 Q -13 25 -13 21 L -13 -2 Q -13 -8 -9 -11 Z');
    fs(g,b,'rgba(225,242,250,.95)',OL,2.6);g.save();g.clip(b);g.fillStyle=c1;g.fillRect(-14,-5,28,31);g.fillStyle=sh(c1,.3);g.fill(E(0,-5,13,2.4));g.fillStyle=sh(c1,-.15);g.fillRect(6,-4,8,30);g.restore();
    fs(g,RR(-7,-29,14,7,2.4),'#C98E58',OL,2);g.strokeStyle='#A8703A';g.lineWidth=.8;g.beginPath();g.moveTo(-4,-27);g.lineTo(-4,-24);g.moveTo(1,-27);g.lineTo(1,-24);g.stroke();
    a2_leaf(g,3,-28,40,10,4.5,c2,'#2F7A44','#5DB96E');
    fs(g,RR(-10,3,20,13,3.5),'#FFF6E2',OL,1.8);const fc=sh(c1,-.1);
    if(id==='carrotjuice'){fs(g,PP('M -3 6 L 3 6 L 0 14 Z'),'#FF9A4A','#B8551A',1);fs(g,E(0,5.4,2.4,1.4),'#5DB96E')}
    else if(id==='grapejuice'){for(const [x,y] of[[-2,7],[2,7],[0,10.4],[-4,10.4],[4,10.4],[0,13.6]].slice(0,5))fs(g,E(x,y,1.9,1.9),'#9B6BE0','#5A2E9A',.8)}
    else if(id==='pinejuice'){fs(g,E(0,10.5,3.2,4),'#FFC93C','#B8761A',1);fs(g,PP('M -2 7 L 0 4 L 2 7 Z'),'#5DB96E')}
    else{fs(g,E(0,10.5,4,3.6),fc,sh(c1,-.45),1);fs(g,E(1,7,1.6,1),'#5DB96E')}
    g.fillStyle='rgba(255,255,255,.6)';g.fill(RR(-10,-6,3,26,1.5));g.fill(E(-3.2,-17,1,3))}
  else if(S==='cup'){const mug=id==='lavtea'||id==='ginsengtea'||id==='coffeecup';
    if(mug){fs(g,E(0,22,25,5.5),'#FFFFFF',OL,2.2);g.fillStyle='#E6E2DA';g.fill(E(0,21.5,18,3.4));
      g.strokeStyle=OL;g.lineWidth=7;g.beginPath();g.arc(15,6,7,-1.3,1.3);g.stroke();g.strokeStyle=c2;g.lineWidth=3.6;g.stroke();
      const m=PP('M -16 -6 L 16 -6 L 14 15 Q 13 21 7 21 L -7 21 Q -13 21 -14 15 Z');fs(g,m,c2,OL,2.6);g.save();g.clip(m);g.fillStyle=id==='coffeecup'?'#E8D4BE':sh(c1,.45);g.fillRect(-17,6,34,5);g.fillStyle='rgba(90,60,30,.1)';g.fill(E(13,8,7,16));g.restore();
      fs(g,E(0,-6,16,4.4),sh(c1,-.1),OL,2);g.fillStyle=c1;g.fill(E(0,-5.4,13.6,3.2));
      if(id==='coffeecup'){g.fillStyle='#F5E6D0';g.fill(PP('M 0 -3.4 C -5 -6 -3 -9.5 0 -7 C 3 -9.5 5 -6 0 -3.4 Z'))}
      else if(id==='lavtea'){for(let k=0;k<3;k++)fs(g,E(-4+k*1.4,-6.5-k*.4,1.4,1.1),'#8E6AD8')}
      else{fs(g,E(3,-5.4,3,1.4),'#F2DDB0','#9A7A4A',.8);fs(g,E(-4,-6,1.6,1),'#E8333A')}
      a2_hl(g,-9,4,2.2,6,.5,.1);a2_steam(g,0,-12,0,3,14,.9);g.strokeStyle='rgba(150,150,160,.35)';g.lineWidth=1;a2_steam(g,0,-12,0,3,14,0)}
    else{const gl=PP('M -13 -9 L 13 -9 L 10 23 Q 9.6 25 7 25 L -7 25 Q -9.6 25 -10 23 Z');
      g.save();g.translate(4,-14);g.rotate(.32);fs(g,RR(-1.8,-18,3.6,30,1.8),'#FFFFFF',OL,1.8);g.fillStyle=sh(c1,-.1);for(let k=0;k<5;k++)g.fillRect(-1.8,-17+k*6,3.6,2.6);g.restore();
      fs(g,gl,'rgba(225,242,250,.95)',OL,2.6);g.save();g.clip(gl);g.fillStyle=c1;g.fillRect(-14,-6,28,32);g.fillStyle=sh(c1,.35);g.fillRect(-14,6,28,3);g.fillStyle=sh(c1,-.15);g.fillRect(5,-6,9,32);g.restore();
      const cr=new Path2D();for(const [x,y,r] of[[-8,-10,6],[0,-13,7],[8,-10,6],[-3,-17,5],[4,-18,4.6]])cr.addPath(E(x,y,r,r*.82));g.lineWidth=2.4;g.strokeStyle=OL;for(const [x,y,r] of[[-8,-10,6],[0,-13,7],[8,-10,6],[-3,-17,5],[4,-18,4.6]])g.stroke(E(x,y,r,r*.82));g.fillStyle=c2;g.fill(cr);g.fillStyle='rgba(200,190,200,.35)';g.fill(E(4,-9,8,3));
      if(id==='blueshake'){for(const [x,y] of[[-2,-22],[2.6,-21],[0,-25]]){fs(g,E(x,y,2.8,2.8),'#4A5FC0','#232B6A',1.2);a2_hl(g,x-.8,y-.8,.8,.8,.8)}}
      else{fs(g,PP('M -4 -22 Q 0 -25 4 -22 Q 3 -15 0 -14 Q -3 -15 -4 -22 Z'),'#FF5A7A','#A82A48',1.4);fs(g,PP('M -3.4 -22.6 L 0 -26 L 3.4 -22.6 Z'),'#5DB96E');g.fillStyle='#FFE3A0';g.fillRect(-1.6,-20,1,1);g.fillRect(1,-18,1,1)}
      g.fillStyle='rgba(255,255,255,.6)';g.fill(RR(-10,-3,2.6,24,1.3))}}
  else if(S==='jar'){const j=PP('M -14 -12 L 14 -12 Q 17 -12 17 -6 L 17 19 Q 17 25 11 25 L -11 25 Q -17 25 -17 19 L -17 -6 Q -17 -12 -14 -12 Z');
    fs(g,j,'rgba(225,242,250,.95)',OL,2.6);g.save();g.clip(j);g.fillStyle=c1;g.fillRect(-18,-6,36,32);g.fillStyle=sh(c1,-.18);g.fillRect(8,-6,10,32);g.fillStyle=sh(c1,.25);g.fill(E(0,-6,17,2.2));
      if(id==='tomatopickle'||id==='pepperpickle'){for(const [x,y] of[[-8,4],[6,10],[-3,17],[9,-1]]){g.fillStyle=c2;g.fill(E(x,y,2.6,1.4,.6))}g.fillStyle='rgba(255,255,255,.35)';for(const [x,y] of[[-10,12],[3,2],[10,18]])g.fill(E(x,y,1.5,1.5))}
      g.restore();
    const cl=PP('M -20 -12 Q -22 -24 -13 -26 L 13 -26 Q 22 -24 20 -12 Q 16 -8 12 -12 Q 8 -8 4 -12 Q 0 -8 -4 -12 Q -8 -8 -12 -12 Q -16 -8 -20 -12 Z');
    const ck=(id==='tomatopickle'||id==='pepperpickle')?'#5DB96E':(c2==='#FFFFFF'?c1:c2);
    fs(g,cl,'#FFFFFF',OL,2.4);g.save();g.clip(cl);g.globalAlpha=.55;g.fillStyle=ck;for(let x=-22;x<22;x+=6)g.fillRect(x,-28,3,20);for(let y=-27;y<-8;y+=6)g.fillRect(-22,y,44,3);g.globalAlpha=1;g.restore();
    fs(g,RR(-15,-15.5,30,3.4,1.7),'#C24A3A',OL,1.4);fs(g,E(10,-12,2.4,3.4,.6),'#C24A3A',OL,1.2);
    fs(g,RR(-10,1,20,14,4),'#FFF6E2',OL,1.8);
    if(id==='starjam'){fs(g,a2_starP(0,8,5,2.2),'#FFD84D','#B8861A',1)}
    else if(id==='tomatopickle'){fs(g,E(0,8.4,4,3.6),'#FF6B6B','#A8323A',1);fs(g,PP('M -2.4 5.4 L 0 3.8 L 2.4 5.4 Z'),'#5DB96E')}
    else if(id==='pepperpickle'){fs(g,PP('M -5 5 Q 0 6 4 12 Q 5 13 3.6 13 Q -2 10 -5 5 Z'),'#C0392B','#6A1418',1);fs(g,E(-5,5,1.8,1.4),'#5DB96E')}
    else{fs(g,PP('M 0 12.4 C -7 7.4 -4 2.6 0 5.6 C 4 2.6 7 7.4 0 12.4 Z'),c1,sh(c1,-.45),1)}
    g.fillStyle='rgba(255,255,255,.65)';g.fill(RR(-14,-8,3,28,1.5))}
  else if(S==='bread'){
    if(id==='potatobread'){for(const [x,y,r,s] of[[-8,8,-.2,1],[9,10,.25,.9]]){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);const p=PP('M -13 2 Q -15 -12 -2 -14 Q 13 -15 14 -2 Q 15 12 1 13 Q -12 14 -13 2 Z');fs(g,p,c1,OL,2.6);
        g.save();g.clip(p);g.fillStyle='rgba(90,50,20,.18)';g.fill(E(6,6,12,10));g.restore();g.fillStyle='#8A5A30';for(const [ex,ey] of[[-6,-6],[5,-3],[-2,5],[7,6]])g.fill(E(ex,ey,1.4,1));g.fillStyle='rgba(255,255,255,.55)';for(const [ex,ey] of[[-8,-2],[-3,-9],[2,0],[-5,3]])g.fill(E(ex,ey,1.4,1.4));a2_hl(g,-6,-8,4,2,.35);g.restore()}
      g.save();g.translate(-8,8);g.rotate(-.2);fs(g,E(4,2,6,4),c2,OL,1.4);g.restore()}
    else if(id==='cornbread'){const top=PP('M -22 -4 L -8 -14 L 24 -14 L 22 -4 Z');const front=RR(-22,-5,32,24,3),side=PP('M 10 -4 L 23 -14 L 23 9 L 10 19 Z');
      sil(g,[[top,sh(c1,-.12)],[front,c2],[side,sh(c1,-.22)]],OL,1.3);g.save();g.clip(front);g.fillStyle=c1;g.fillRect(-24,-6,36,6);g.fillStyle='#F2B630';for(const [x,y] of[[-14,6],[-4,10],[4,4],[-9,14],[2,15]])g.fill(E(x,y,1.8,1.4));g.restore();
      fs(g,RR(-6,-16,12,6,2),'#FFF3A8',OL,1.4);a2_hl(g,-3,-15,3,1,.7);a2_hl(g,-14,-10,5,1.4,.4)}
    else{const lf=PP('M -18 24 L -18 0 Q -25 -3 -23 -13 Q -18 -26 -5 -22 Q 0 -27 5 -22 Q 18 -26 23 -13 Q 25 -3 18 0 L 18 24 Z');fs(g,lf,c1,OL,2.8);
      const cr=PP('M -14 21 L -14 -1 Q -20 -4 -18.5 -11 Q -14 -20 -4 -17 Q 0 -21 4 -17 Q 14 -20 18.5 -11 Q 20 -4 14 -1 L 14 21 Z');g.fillStyle=c2;g.fill(cr);
      g.fillStyle='rgba(200,150,90,.35)';for(const [x,y] of[[-7,2],[5,6],[-3,12],[8,-6],[-9,-9],[2,-11],[-4,18]])g.fill(E(x,y,1.2,.9));a2_hl(g,-12,-18,4,2,.45,-.4)}}
  else if(S==='pie'){fs(g,PP('M -26 6 L 26 6 L 21 18 Q 20 20 17 20 L -17 20 Q -20 20 -21 18 Z'),'#C9CED6',OL,2.4);g.fillStyle='#A8AFB9';g.fillRect(-21,12,42,1.6);
    const tp=E(0,4,26,11);fs(g,tp,c2,OL,2.4);const fl=E(0,3,21,8);g.fillStyle=c1;g.fill(fl);g.save();g.clip(fl);g.strokeStyle=c2;g.lineWidth=3.4;for(let x=-24;x<26;x+=9){g.beginPath();g.moveTo(x,-8);g.lineTo(x+10,14);g.stroke();g.beginPath();g.moveTo(x+10,-8);g.lineTo(x,14);g.stroke()}g.restore();
    g.strokeStyle=sh(c2,-.2);g.lineWidth=1.2;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.beginPath();g.moveTo(Math.cos(a)*22,4+Math.sin(a)*8.6);g.lineTo(Math.cos(a)*25,4+Math.sin(a)*10.2);g.stroke()}
    fs(g,PP('M -6 -4 Q -8 -10 -2 -10 Q 0 -15 4 -10 Q 9 -9 6 -4 Q 0 -2 -6 -4 Z'),'#FFFFFF',OL,1.6);fs(g,E(1,-11,1.8,1.4),'#5DB96E');a2_hl(g,-14,-2,4,1.4,.5);a2_steam(g,0,-16,0,2,10,.85)}
  else if(S==='cake'){fs(g,E(0,20,26,6),'#FFFFFF',OL,2.2);g.fillStyle='#E6E2DA';g.fill(E(0,19.4,20,3.6));
    if(id==='ricecake'){const cols=['#FFD6E6','#FFF6E2','#B7E4A8','#FFE9A8','#D8C8FF'];const bd=RR(-19,-10,38,30,4);g.save();g.clip(bd);for(let i=0;i<5;i++){g.fillStyle=cols[i];g.fillRect(-20,-10+i*6,40,6)}g.restore();g.lineWidth=2.4;g.strokeStyle=OL;g.stroke(bd);
      fs(g,E(0,-10,19,4.4),'#FFE3EE',OL,2);for(let k=0;k<5;k++){const a=k*1.2566;fs(g,E(Math.cos(a)*3.4,-12+Math.sin(a)*1.6,2.4,1.6),'#FF8FB8')}fs(g,E(0,-12,1.4,1),'#FFD84D');a2_leaf(g,6,-11,70,6,2.4,'#7BD389','#2F7A44');a2_hl(g,-14,4,2,7,.4)}
    else{const bd=RR(-20,-8,40,28,5);fs(g,bd,c1,OL,2.6);g.save();g.clip(bd);g.fillStyle='#FFE9C8';g.fillRect(-22,4,44,4);g.fillStyle=c2;g.fillRect(-22,5,44,2);g.fillStyle='rgba(120,90,60,.1)';g.fillRect(10,-10,12,32);g.restore();
      fs(g,PP('M -20 -6 Q -20 -13 -12 -13 L 12 -13 Q 20 -13 20 -6 L 20 -2 Q 17 3 15 -2 Q 12 6 9 -2 Q 5 2 2 -2 Q -2 5 -6 -2 Q -10 2 -13 -2 Q -17 4 -20 -2 Z'),c1,OL,2);
      for(const [x,y] of[[-10,-15],[0,-17],[10,-15]]){fs(g,PP(`M ${x-4} ${y} Q ${x} ${y-3} ${x+4} ${y} Q ${x+3} ${y+6} ${x} ${y+7} Q ${x-3} ${y+6} ${x-4} ${y} Z`),c2,'#A82A48',1.6);fs(g,PP(`M ${x-3} ${y-.6} L ${x} ${y-3.4} L ${x+3} ${y-.6} Z`),'#5DB96E');a2_hl(g,x-1.4,y+1.6,.9,1.4,.75)}
      a2_hl(g,-14,-9,3,1.4,.7);a2_hl(g,-15,8,1.6,5,.4)}}
  else if(S==='bouquet'){const rose=id==='rosebouquet';
    for(const [x,y,a] of[[-14,-8,-40],[14,-8,40],[-6,-16,-15],[8,-18,20]])a2_leaf(g,x+2*Math.sign(x),y+8,a,14,5.5,c2,'#2F7A44','#5DB96E');
    const fl=rose?[[-9,-10,6.5,0],[8,-12,6.5,2],[0,-19,7,4],[-13,-19,5.5,1],[13,-21,5.5,3]]:[[-9,-11,7.5,0],[9,-12,7.5,0],[0,-20,8,0]];
    for(const [x,y,r,k] of fl){if(rose){for(let i=0;i<5;i++){const a=i*1.2566-1.57;fs(g,E(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.48,r*.55,r*.5,a),a2_RB[(i+k)%6],'#7A2A4A',1.5)}fs(g,E(x,y,r*.5,r*.48),a2_RB[(k+5)%6],'#7A2A4A',1.3);g.strokeStyle='rgba(122,42,74,.6)';g.lineWidth=.9;g.beginPath();g.arc(x,y,r*.24,0,4.4);g.stroke()}
      else{for(let i=0;i<10;i++){const a=i*.628;fs(g,E(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.4,r*.24,a),c1,'#C98A12',1.2)}fs(g,E(x,y,r*.48,r*.48),'#8A5A2A','#5E3A1E',1.4);g.fillStyle='#6B4527';for(let i=0;i<5;i++)g.fill(E(x+Math.cos(i*1.3)*r*.24,y+Math.sin(i*1.3)*r*.24,.8,.8))}}
    const wr=PP('M -21 -6 L -3 25 L 3 25 L 21 -6 Q 12 -1 6 -6 Q 0 -1 -6 -6 Q -12 -1 -21 -6 Z');const wc=rose?'#FFE3EE':'#F2D7B0';fs(g,wr,wc,OL,2.4);g.save();g.clip(wr);g.fillStyle=sh(wc,-.12);g.fill(PP('M 0 -6 L 21 -6 L 3 26 L 0 26 Z'));g.restore();
    fs(g,E(-5,10,5,3.4,-.4),'#FF6B8B',OL,1.6);fs(g,E(5,10,5,3.4,.4),'#FF6B8B',OL,1.6);fs(g,PP('M -2 11 L -6 20 L -3 19 L -1 21 Z'),'#FF6B8B',OL,1.2);fs(g,PP('M 2 11 L 6 20 L 3 19 L 1 21 Z'),'#FF6B8B',OL,1.2);fs(g,E(0,10,2.6,2.6),'#E8456B',OL,1.4);
    if(rose)a2_spark(g,17,-26,3.4,'#FFF6C0')}
  else if(S==='bowl'){const bc=id==='spicystew'?'#5A4038':id==='eelrice'?'#8A2E2A':c2;
    if(id==='eelrice'){fs(g,E(0,0,24,6.5),'#FFFFFF',OL,2.2);for(let i=0;i<14;i++){g.fillStyle='rgba(200,200,190,.6)';g.fill(E(-18+(i*7.3)%36,-1+((i*3.7)%5)-2,1.4,.8))}
      for(const [x,a] of[[-11,-.2],[0,0],[11,.2]]){g.save();g.translate(x,-3);g.rotate(a);fs(g,RR(-6,-5,12,8,3),c1,OL,1.8);g.fillStyle='#5A3420';for(let k=-1;k<=1;k++)g.fillRect(-5+k*0,-3+k*2.2+1.6,10,.9);g.fillStyle='rgba(255,230,180,.55)';g.fill(E(-2,-3,3,1));g.restore()}
      fs(g,E(14,-6,2.4,1.4),'#7BD389');fs(g,E(-14,-5,2,1.2),'#7BD389')}
    else if(id==='spicystew'){fs(g,E(0,0,24,6.5),c1,OL,2.2);g.save();g.clip(E(0,0,24,6.5));g.fillStyle=sh(c1,.25);g.fill(E(-6,-1,12,3));g.restore();
      for(const [x,y] of[[-9,-1],[7,1]])fs(g,RR(x-3,y-3,6,4.6,1),'#FFF6E2',OL,1.2);for(const [x,y] of[[2,-2],[-14,1],[14,-1]]){fs(g,E(x,y,2.4,1.6),'#7BD389','#2F7A44',1)}fs(g,E(-2,2,2.6,1.6),'#C0392B','#6A1418',1);g.fillStyle='rgba(255,220,120,.7)';for(const [x,y] of[[-4,-3],[10,-3],[-16,-1]])g.fill(E(x,y,1.4,.8))}
    else{fs(g,E(0,0,24,6.5),sh(c1,-.25),OL,2.2);
      if(id==='kimchi'){for(const [x,y,a] of[[-10,-4,-.5],[0,-7,.1],[10,-4,.5],[-4,-1,-.2],[6,-1,.3]]){const p=xf(PP('M -7 2 Q -8 -5 0 -6 Q 8 -5 7 2 Q 0 4 -7 2 Z'),x,y,a*57);fs(g,p,c1,'#8A1E18',1.6);g.strokeStyle='rgba(255,240,220,.85)';g.lineWidth=1.4;g.beginPath();g.moveTo(x-3,y);g.lineTo(x+3,y-2);g.stroke()}
        for(const [x,y] of[[-6,-9],[5,-10],[12,-7]])fs(g,E(x,y,2,1.2,.4),'#7BD389','#2F7A44',.8)}
      else{for(const [x,y,a] of[[-9,-4,-.6],[1,-7,.2],[10,-3,.7],[-2,-1,-.1],[6,-6,.4]]){const p=xf(RR(-7,-2.4,14,4.8,2.4),x,y,a*57);fs(g,p,c1,'#3E1F6A',1.6);g.fillStyle='rgba(255,255,255,.35)';g.fill(xf(E(0,-1,4,.8),x,y,a*57))}
        g.fillStyle='#FFF6E2';for(const [x,y] of[[-6,-8],[3,-10],[8,-5],[-11,-6],[0,-3]])g.fill(E(x,y,.9,.5,.5));for(const [x,y] of[[-3,-10],[11,-7]])fs(g,E(x,y,1.8,1),'#7BD389')}}
    const bw=PP('M -25 0 Q -24 22 0 22 Q 24 22 25 0 Q 0 8 -25 0 Z');fs(g,bw,bc,OL,2.6);g.save();g.clip(bw);g.fillStyle='rgba(0,0,0,.1)';g.fill(E(14,10,12,14));
      if(id==='eelrice'){g.fillStyle='#E0B53C';g.fillRect(-26,8,52,2)}else if(id!=='spicystew'){g.strokeStyle=sh(c1,-.1);g.lineWidth=1.6;g.beginPath();for(let x=-22;x<=22;x+=4)g.lineTo(x,11+Math.sin(x*.8)*1.6);g.stroke()}g.restore();
    fs(g,RR(-9,21,18,4,2),bc,OL,1.6);a2_hl(g,-16,8,2,5,.4,-.5);
    if(id==='spicystew'||id==='eelrice')a2_steam(g,0,-8,0,3,13,.85)}
  else if(S==='plate'){fs(g,E(0,8,28,15),c2,OL,2.4);g.strokeStyle='rgba(150,150,160,.45)';g.lineWidth=1.4;g.stroke(E(0,7,21,10.4));
    if(id==='salmonsteak'){a2_leaf(g,-10,10,-60,16,7,'#B7E4A8','#4E8A4A','#8FCB7A');a2_leaf(g,-6,12,-100,14,6,'#CDEBA8','#4E8A4A','#8FCB7A');
      const st=PP('M -8 -6 Q 0 -12 14 -7 Q 20 -3 16 6 Q 8 13 -4 9 Q -11 5 -8 -6 Z');fs(g,st,c1,'#8A3A2A',2.2);g.save();g.clip(st);g.strokeStyle='rgba(255,240,230,.85)';g.lineWidth=1.6;for(let k=0;k<5;k++){g.beginPath();g.moveTo(-10+k*6,-12);g.quadraticCurveTo(-4+k*6,0,-10+k*6,12);g.stroke()}g.fillStyle='rgba(120,40,20,.3)';for(let x=-6;x<16;x+=6)g.fill(RR(x,-10,2.4,22,1));g.restore();
      fs(g,E(14,-6,3,1.6),'#7BD389');a2_hl(g,0,-6,4,1.2,.6)}
    else{const tr=id==='trouttoast';const fc=c1;
      if(tr){for(const [x,y,a] of[[-14,8,-20],[-7,12,15],[14,11,25]]){const p=xf(PP('M -5 -3 Q 0 -5 5 -2 Q 4 3 0 3.6 Q -5 3 -5 -3 Z'),x,y,a);fs(g,p,'#F2C96A','#9A6A14',1.4);a2_hl(g,x-1,y-1.4,1.6,.8,.6)}}
      g.save();g.translate(1,tr?-1:2);const tl=PP('M -14 0 L -22 -7 Q -20 0 -22 7 Z');const bd=PP('M 18 0 Q 14 -8 0 -8 Q -10 -8 -15 0 Q -10 8 0 8 Q 14 8 18 0 Z');sil(g,[[tl,sh(fc,-.15)],[bd,fc]],tr?'#8A3A3A':'#6A3A14',1.2);
      g.save();g.clip(bd);g.strokeStyle=tr?'rgba(160,60,60,.45)':'rgba(70,35,10,.6)';g.lineWidth=2;for(let x=-8;x<14;x+=6){g.beginPath();g.moveTo(x,-9);g.lineTo(x+5,9);g.stroke()}g.restore();
      g.strokeStyle='rgba(70,35,10,.6)';g.lineWidth=1.2;g.beginPath();g.arc(9,0,6,-1.2,1.2);g.stroke();g.fillStyle='#2B2B3A';g.fill(E(13,-2.4,1.4,1.4));a2_hl(g,0,-5,6,1.4,.45);g.restore();
      if(!tr){fs(g,PP('M 14 12 L 24 6 Q 25 12 18 15 Z'),'#FFE066','#B8861A',1.4);fs(g,E(-16,12,2.6,1.4),'#7BD389')}else fs(g,E(4,10,2.4,1.4),'#7BD389')}}
  g.restore()}

/* =========================== 물고기 =========================== */
function a2_fish(g,o){const a=o.a,h=o.h,pt=o.pt||0,ol=o.ol||'#3A3A4A';
  const n1=-h*.7*(1-pt*.7),n2=a*(.45+pt*.2);
  const body=PP(`M ${a} ${o.nose||0} C ${a-pt*a*.1} ${n1} ${n2} ${-h} 0 ${-h} C ${-a*.5} ${-h} ${-a*.8} ${-h*.45} ${-a} ${-h*.16} L ${-a} ${h*.16} C ${-a*.8} ${h*.45} ${-a*.5} ${h} 0 ${h} C ${n2} ${h} ${a-pt*a*.1} ${-n1} ${a} ${o.nose||0} Z`);
  const ts=o.tl||a*.55,th=o.th||h*.95,T=[];
  if(o.tail==='round')T.push(PP(`M ${-a+3} 0 Q ${-a-ts*.4} ${-th*1.1} ${-a-ts} ${-th*.6} Q ${-a-ts*1.15} 0 ${-a-ts} ${th*.6} Q ${-a-ts*.4} ${th*1.1} ${-a+3} 0 Z`));
  else if(o.tail==='fan'){T.push(PP(`M ${-a+3} 0 Q ${-a-ts*.3} ${-th*1.6} ${-a-ts} ${-th*1.5} Q ${-a-ts*.7} ${-th*.6} ${-a-ts*.9} ${-th*.05} Q ${-a-ts*.6} ${th*.2} ${-a+3} 0 Z`));T.push(PP(`M ${-a+3} 0 Q ${-a-ts*.3} ${th*1.6} ${-a-ts} ${th*1.5} Q ${-a-ts*.7} ${th*.6} ${-a-ts*.9} ${th*.05} Q ${-a-ts*.6} ${-th*.2} ${-a+3} 0 Z`))}
  else if(o.tail==='shark')T.push(PP(`M ${-a+3} 0 Q ${-a-ts*.6} ${-th*.6} ${-a-ts*1.2} ${-th*1.5} Q ${-a-ts*.8} ${-th*.2} ${-a-ts*.7} ${th*.7} Q ${-a-ts*.4} ${th*.4} ${-a+3} 0 Z`));
  else T.push(PP(`M ${-a+3} 0 Q ${-a-ts*.5} ${-th*.3} ${-a-ts} ${-th} Q ${-a-ts*.62} 0 ${-a-ts} ${th} Q ${-a-ts*.5} ${th*.3} ${-a+3} 0 Z`));
  const F=[];const dk=o.dorsal||'small',dh=o.dh||h*.6;
  if(dk==='small')F.push(PP(`M ${-a*.42} ${-h*.82} Q ${-a*.15} ${-h-dh*1.2} ${a*.18} ${-h*.96} Z`));
  else if(dk==='tall')F.push(PP(`M ${-a*.5} ${-h*.75} Q ${-a*.3} ${-h-dh*1.6} ${a*.2} ${-h*.97} Z`));
  else if(dk==='spiny'){let s=`M ${-a*.6} ${-h*.68}`;for(let i=0;i<=7;i++){const x=-a*.6+i*(a*.85/7);s+=` L ${x+a*.04} ${-h-dh*(i<5?1:.6)} L ${x+a*.1} ${-h*.95+(i==7?0:2)}`}F.push(PP(s+' Z'))}
  else if(dk==='long')F.push(PP(`M ${-a*.85} ${-h*.3} Q ${-a*.3} ${-h-dh} ${a*.3} ${-h*.9} Z`));
  if(o.anal!==0)F.push(PP(`M ${-a*.55} ${h*.66} Q ${-a*.35} ${h+dh*.75} ${-a*.12} ${h*.92} Z`),PP(`M ${a*.1} ${h*.95} Q ${a*.2} ${h+dh*.65} ${a*.35} ${h*.85} Z`));
  const L=[];for(const p of T)L.push([p,o.fin]);for(const p of F)L.push([p,o.fin]);L.push([body,o.col]);
  g.save();g.lineJoin='round';sil(g,L,ol,1.4);
  g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=1;for(const p of T){g.save();g.clip(p);for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(-a,0);g.lineTo(-a-ts*1.3,k*th*.45);g.stroke()}g.restore()}
  g.save();g.clip(body);if(o.back){g.fillStyle=o.back;g.fill(E(0,-h*1.05,a*1.1,h*.6))}if(o.belly){g.fillStyle=o.belly;g.fill(E(a*.05,h*.85,a*.95,h*.62))}if(o.pat)o.pat(g,a,h);g.restore();
  if(o.gill!==0){g.strokeStyle=o.gc||'rgba(60,40,30,.4)';g.lineWidth=1.3;g.beginPath();g.arc(a*.42,0,h*.62,-1.1,1.1);g.stroke()}
  fs(g,xf(E(-h*.3,0,h*.34,h*.16),a*.3,h*.25,20),o.pf||sh(o.fin,.18),ol,1.2);
  const er=o.er||Math.max(2.1,h*.2),ex=a*.68-(o.ex||0),ey=-h*.22;fs(g,E(ex,ey,er,er),'#FFFFFF',ol,1.4);g.fillStyle='#1E1E2A';g.fill(E(ex+er*.2,ey,er*.62,er*.68));g.fillStyle='#FFFFFF';g.fill(E(ex,ey-er*.3,er*.26,er*.26));
  g.strokeStyle=ol;g.lineWidth=1.2;g.beginPath();g.arc(a-2.4,h*.12,1.8,-.3,1.4);g.stroke();
  if(o.blush!==0){g.fillStyle='rgba(255,143,170,.45)';g.fill(E(a*.55,h*.3,2.4,1.3))}
  a2_hl(g,a*.05,-h*.6,a*.34,h*.13,.4,-.05);g.restore()}
function a2_scales(c,s=3.6){return(g,a,h)=>{g.strokeStyle=c;g.lineWidth=1;for(let x=a*.35,i=0;x>-a;x-=s*1.1,i++)for(let y=-h+(i%2)*s*.5;y<h;y+=s){g.beginPath();g.arc(x,y,s*.62,-1.3,1.3);g.stroke()}}}
function drawFish(g,id){g.save();g.lineJoin='round';g.lineCap='round';
  g.fillStyle='rgba(60,40,20,.14)';g.fill(E(0,18,24,3.4));
  switch(id){
  case 'crucian':a2_fish(g,{a:18,h:12.5,col:'#A8955A',back:'#7A6A3A',belly:'#E6DCB0',fin:'#8A7A48',ol:'#40341A',pat:a2_scales('rgba(70,60,30,.25)',4)});break;
  case 'loach':g.rotate(-.08);a2_fish(g,{a:26,h:5,col:'#8A7A52',back:'#6A5A38',belly:'#E0D4A0',fin:'#9A8A5E',ol:'#3E3420',tail:'round',tl:9,th:5,dorsal:'small',dh:3.4,er:1.9,gill:0,anal:0,pat:(g,a,h)=>{g.fillStyle='rgba(60,45,20,.55)';for(let i=0;i<9;i++)g.fill(E(-a*.85+i*5.6,-1+(i%3)-1,1.3,1))}});
    g.strokeStyle='#3E3420';g.lineWidth=1.1;for(const [dx,dy] of[[5,-2],[6,1],[4,3]]){g.beginPath();g.moveTo(25,1);g.quadraticCurveTo(25+dx*.6,1+dy,25+dx,2+dy*1.4);g.stroke()}break;
  case 'carp':a2_fish(g,{a:25,h:10,col:'#E0A040',back:'#B8782A',belly:'#FCEBB8',fin:'#D8804A',ol:'#5A3E14',dorsal:'long',dh:5,pat:a2_scales('rgba(140,80,10,.3)',5)});
    g.strokeStyle='#5A3E14';g.lineWidth=1.1;g.beginPath();g.moveTo(22,2);g.quadraticCurveTo(25,7,22,9);g.stroke();break;
  case 'catfish':a2_fish(g,{a:25,h:8.5,col:'#6A7480',back:'#4A525C',belly:'#D4D8DC',fin:'#56606A',ol:'#262C34',tail:'round',dorsal:'small',dh:4,er:1.8,ex:2,pat:(g,a,h)=>{g.fillStyle='rgba(30,35,45,.25)';for(let i=0;i<7;i++)g.fill(E(-a*.7+i*6,-h*.4+(i%2)*2,2.4,1.6))}});
    g.strokeStyle='#262C34';g.lineWidth=1.3;for(const [c1x,c1y,ex,ey] of[[31,-10,35,-3],[30,9,34,6],[27,-5,29,-8],[27,7,29,10]]){g.beginPath();g.moveTo(24,1.5);g.quadraticCurveTo(c1x,c1y,ex,ey);g.stroke()}break;
  case 'goldfish':a2_fish(g,{a:14,h:11.5,col:'#FF8A3D',back:'#F2662A',belly:'#FFD0A0',fin:'rgba(255,176,112,.92)',ol:'#A8401A',tail:'fan',tl:20,th:9,dorsal:'tall',dh:6,er:3,pf:'#FFC890',pat:a2_scales('rgba(200,70,20,.35)',3.6)});break;
  case 'koi':a2_fish(g,{a:23,h:9.5,col:'#FFF8F0',belly:'#FFFFFF',fin:'#FFE8DA',ol:'#7A3A2A',dorsal:'long',dh:4,pat:(g,a,h)=>{g.fillStyle='#E8533A';g.fill(E(a*.45,-h*.5,a*.3,h*.55,.2));g.fill(E(-a*.25,-h*.2,a*.3,h*.7,-.3));g.fill(E(-a*.8,h*.1,a*.15,h*.4));g.fillStyle='#2E2A2A';g.fill(E(a*.05,-h*.65,3,2.2));g.fill(E(-a*.55,-h*.5,2.4,1.8));g.fill(E(a*.25,h*.3,1.8,1.4))}});
    g.strokeStyle='#7A3A2A';g.lineWidth=1.1;g.beginPath();g.moveTo(22,2);g.quadraticCurveTo(25,7,21,9);g.stroke();a2_spark(g,-12,-16,3,'#FFF6C0');break;
  case 'turtle':{const OL='#2E4A24';for(const [x,y] of[[-13,8],[9,8]])fs(g,RR(x-3.5,y-4,8,9,4),'#9AB070',OL,2.2);fs(g,PP('M -20 3 L -27 5 L -20 7 Z'),'#9AB070',OL,2);
    const hd=E(24,-3,7.5,6.5);fs(g,RR(14,-5,10,8,4),'#9AB070',OL,2.4);fs(g,hd,'#9AB070',OL,2.4);g.fillStyle='#1E1E2A';g.fill(E(27,-5,1.6,1.8));a2_hl(g,26.6,-5.6,.6,.6,1);g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.arc(27,-1,2.4,.2,1.3);g.stroke();g.fillStyle='rgba(255,143,170,.5)';g.fill(E(23,-1,2,1.1));
    const sh2=PP('M -22 6 Q -22 -19 0 -20 Q 22 -19 22 6 Z');fs(g,sh2,'#6E8A4A',OL,2.6);g.save();g.clip(sh2);g.strokeStyle='#4A6430';g.lineWidth=1.6;
    const hx=(cx,cy,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=i*1.047;i?g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8):g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8)}g.closePath();g.fillStyle='#86A45C';g.fill();g.stroke()};
    hx(0,-9,6.5);hx(-12,-4,5.5);hx(12,-4,5.5);hx(-6,-15,4);hx(6,-15,4);g.fillStyle='rgba(255,255,255,.3)';g.fill(E(-6,-14,6,2.4,-.3));g.restore();fs(g,RR(-23,3,46,5,2.5),'#D9C27A',OL,2);break}
  case 'boot':{const OL='#2E3A24';g.rotate(-.12);const bt=PP('M -14 -20 L 4 -20 L 4 2 Q 4 5 8 5 L 18 6 Q 26 7 26 14 L 26 17 L -14 17 Z');fs(g,bt,'#6E8A5A',OL,2.6);g.save();g.clip(bt);g.fillStyle='rgba(0,0,0,.15)';g.fill(E(-14,0,6,24));g.fillStyle='#4A5A3A';g.fillRect(-16,12,46,8);g.fillStyle='rgba(255,255,255,.18)';for(let x=-12;x<26;x+=5)g.fillRect(x,13,2.4,3);g.restore();
    fs(g,RR(-16,-24,22,7,3),'#5A7448',OL,2.2);g.fillStyle='#2A2A22';g.fill(E(-5,-21,9,2.2));a2_hl(g,-8,-6,2,8,.35);
    g.strokeStyle='#3E8A4A';g.lineWidth=2;g.beginPath();g.moveTo(0,-23);g.bezierCurveTo(6,-30,-2,-34,6,-40);g.stroke();g.strokeStyle='#5DB96E';g.beginPath();g.moveTo(-6,-23);g.bezierCurveTo(-10,-28,-4,-31,-9,-36);g.stroke();
    for(const [x,y] of[[18,-2],[22,-8]])fs(g,PP(`M ${x} ${y-3} Q ${x+2.4} ${y+1} ${x} ${y+2} Q ${x-2.4} ${y+1} ${x} ${y-3} Z`),'#9FD8F7','#3E7AA8',1);break}
  case 'trout':a2_fish(g,{a:24,h:8.5,pt:.4,col:'#C8CCB8',back:'#7A9078',belly:'#F4F2EA',fin:'#B0A090',ol:'#3A4434',pat:(g,a,h)=>{g.fillStyle='rgba(232,128,150,.75)';g.fill(E(0,1,a*.95,2.6));g.fillStyle='#2E2A2A';for(let i=0;i<14;i++)g.fill(E(-a*.9+(i*7.3)%(a*1.7),-h*.75+((i*3.3)%5),1,1))}});break;
  case 'crab':{const OL='#6A2410',C='#D8603A';g.lineCap='round';
    for(const s of[-1,1])for(let k=0;k<3;k++){g.strokeStyle=OL;g.lineWidth=4.4;g.beginPath();g.moveTo(s*10,4+k*3);g.lineTo(s*19,6+k*4);g.lineTo(s*22,13+k*3);g.stroke();g.strokeStyle=C;g.lineWidth=2;g.stroke()}
    for(const s of[-1,1]){g.strokeStyle=OL;g.lineWidth=5;g.beginPath();g.moveTo(s*11,-2);g.lineTo(s*18,-8);g.stroke();g.strokeStyle=C;g.lineWidth=2.6;g.stroke();
      const cl=xf(PP('M 0 6 Q -7 4 -7 -3 Q -7 -10 0 -10 L 2 -4 L -1 -3 L 1 0 L 6 -3 Q 8 4 0 6 Z'),s*21,-12,s*-20,s,1);fs(g,cl,C,OL,2.4);a2_hl(g,s*19,-15,1.8,1.2,.55)}
    for(const s of[-1,1]){g.strokeStyle=OL;g.lineWidth=1.6;g.beginPath();g.moveTo(s*5,-6);g.lineTo(s*6,-13);g.stroke();fs(g,E(s*6,-14,2.8,2.8),'#FFFFFF',OL,1.4);g.fillStyle='#1E1E2A';g.fill(E(s*6+.5,-14,1.5,1.7))}
    const bd=E(0,2,15,10);fs(g,bd,C,OL,2.6);g.save();g.clip(bd);g.fillStyle='#B84A2A';g.fill(E(0,10,16,6));g.restore();g.fillStyle='rgba(255,230,200,.5)';for(const [x,y] of[[-6,-2],[5,-3],[0,1]])g.fill(E(x,y,1.6,1.2));
    g.strokeStyle=OL;g.lineWidth=1.2;g.beginPath();g.arc(0,3,3,.3,2.8);g.stroke();g.fillStyle='rgba(255,143,170,.55)';g.fill(E(-8,3,2.2,1.2));g.fill(E(8,3,2.2,1.2));break}
  case 'sweetfish':a2_fish(g,{a:24,h:7,pt:.6,col:'#D2DAC4',back:'#8A9A68',belly:'#F2F4EE',fin:'#D8C070',ol:'#3E4430',dorsal:'tall',dh:4.4,pat:(g,a,h)=>{g.fillStyle='#FFD84D';g.fill(E(a*.2,-h*.1,3.6,2.4));g.fillStyle='rgba(255,255,255,.4)';g.fill(E(-a*.2,h*.1,a*.6,1.2))}});break;
  case 'icefish':g.globalAlpha=.95;a2_fish(g,{a:22,h:4.4,pt:.7,col:'rgba(214,236,246,.88)',belly:'rgba(245,252,255,.9)',fin:'rgba(200,228,240,.8)',pf:'rgba(225,240,248,.9)',ol:'#5A7A8E',tl:9,dorsal:'small',dh:2.6,er:1.8,blush:0,pat:(g,a,h)=>{g.strokeStyle='rgba(120,150,170,.55)';g.lineWidth=1;g.beginPath();g.moveTo(-a,0);g.lineTo(a*.5,-.4);g.stroke();g.fillStyle='rgba(90,120,150,.4)';for(let i=0;i<10;i++)g.fill(E(-a*.8+i*3.6,1.2,.5,.5));g.fillStyle='rgba(255,255,255,.7)';g.fill(E(0,-1.6,a*.7,.8))}});g.globalAlpha=1;a2_spark(g,-8,-10,2.6,'#E8F6FF');break;
  case 'salmon':a2_fish(g,{a:26,h:9.5,pt:.35,col:'#E8735A',back:'#6A6E7A',belly:'#F2D0C4',fin:'#7A6E6A',ol:'#3A2A2A',dorsal:'small',pat:(g,a,h)=>{g.fillStyle='rgba(180,60,50,.5)';for(let i=0;i<6;i++)g.fill(E(-a*.6+i*7,0,2.6,h*.5));g.fillStyle='#2E2A2A';for(let i=0;i<8;i++)g.fill(E(-a*.7+i*5.4,-h*.72+(i%2)*1.6,.9,.9))}});
    g.strokeStyle='#3A2A2A';g.lineWidth=1.8;g.beginPath();g.moveTo(26,1);g.quadraticCurveTo(28.5,5,25,6);g.stroke();break;
  case 'eel':{const OL='#1E2618';const path=new Path2D();path.moveTo(-30,4);path.bezierCurveTo(-22,-10,-12,14,-2,2);path.bezierCurveTo(6,-8,14,4,22,-1);
    g.lineJoin='round';g.lineCap='round';g.strokeStyle=OL;g.lineWidth=12.4;g.stroke(path);g.strokeStyle='#C9C070';g.lineWidth=9.6;g.stroke(path);
    g.save();g.translate(0,-1.6);g.strokeStyle='#56663A';g.lineWidth=7.4;g.stroke(path);g.restore();
    g.save();g.translate(0,-5.4);g.strokeStyle='rgba(122,138,82,.9)';g.lineWidth=1.6;g.setLineDash([2,1.4]);g.stroke(path);g.setLineDash([]);g.restore();
    fs(g,E(24,-1,8,5.8,-.1),'#56663A',OL,2.6);g.save();g.clip(E(24,-1,8,5.8,-.1));g.fillStyle='#C9C070';g.fill(E(24,4,8,3));g.restore();
    fs(g,E(17,3,3.2,1.8,.6),'#7A8A52',OL,1.2);fs(g,E(26,-3,1.9,1.9),'#FFFFFF',OL,1.2);g.fillStyle='#1E1E2A';g.fill(E(26.4,-3,1.1,1.2));g.strokeStyle=OL;g.lineWidth=1.1;g.beginPath();g.arc(29,0,1.6,0,1.4);g.stroke();
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.4;g.save();g.translate(0,-3);g.beginPath();g.moveTo(-16,1);g.bezierCurveTo(-10,6,-6,4,-3,-1);g.stroke();g.restore();break}
  case 'mandarin':a2_fish(g,{a:21,h:10,pt:.15,col:'#D8B060',back:'#A88438',belly:'#F2E4B8',fin:'#C09040',ol:'#4A2E0A',tail:'round',dorsal:'spiny',dh:5,nose:1.5,pat:(g,a,h)=>{for(const [x,y,r] of[[-12,-3,3.4],[-3,-6,3],[6,1,2.6],[-8,4,2.4],[2,-1,2],[-16,2,2.2],[10,-5,2]]){g.fillStyle='#4A2E10';g.fill(E(x,y,r,r*.85));g.fillStyle='#B8904A';g.fill(E(x+.4,y-.2,r*.45,r*.38))}}});
    fs(g,PP('M 18 3 L 25 3 Q 24 7 19 6 Z'),'#E8C880','#4A2E0A',1.4);break;
  case 'sturgeon':a2_fish(g,{a:29,h:7,pt:.9,col:'#8E9EAE',back:'#5E6E80',belly:'#E2E8EE',fin:'#5E6E7E',ol:'#243040',tail:'shark',tl:15,th:8,dorsal:'small',dh:3.4,er:1.8,ex:3,pat:(g,a,h)=>{const pl=(x,y,s)=>{g.fillStyle='#D8E0E8';g.strokeStyle='#3A4858';g.lineWidth=.9;g.beginPath();g.moveTo(x-s,y);g.lineTo(x,y-s*.75);g.lineTo(x+s,y);g.lineTo(x,y+s*.75);g.closePath();g.fill();g.stroke()};for(let i=0;i<8;i++)pl(-a*.8+i*6.4,-h*.78+Math.abs(i-3.5)*.25,2.3);for(let i=0;i<9;i++)pl(-a*.9+i*6,h*.12,1.7)}});
    g.strokeStyle='#243040';g.lineWidth=1;for(const x of[22,24.5]){g.beginPath();g.moveTo(x,3);g.lineTo(x-.6,7.4);g.stroke()}break;
  case 'bottle':{g.rotate(-.32);const OL='#2E5A4E';const b=PP('M -22 -8 Q -26 -8 -26 -4 L -26 4 Q -26 8 -22 8 L 8 8 Q 12 8 14 4 L 18 3 L 18 -3 L 14 -4 Q 12 -8 8 -8 Z');
    fs(g,b,'rgba(190,230,214,.92)',OL,2.6);g.save();g.clip(b);g.fillStyle='rgba(120,190,170,.35)';g.fillRect(-28,3,50,8);g.restore();
    fs(g,RR(-18,-4.6,24,9.2,4.4),'#FFF3D6','#8A6A3A',1.4);g.strokeStyle='rgba(138,106,58,.6)';g.lineWidth=.9;for(const x of[-12,-6,0]){g.beginPath();g.moveTo(x,-4.4);g.lineTo(x,4.4);g.stroke()}fs(g,RR(-8,-5.2,3.4,10.4,1),'#E8433A','#8A1E18',1);
    fs(g,RR(17,-3.4,7,6.8,1.6),'#C98E58','#6A4020',1.6);g.fillStyle='rgba(255,255,255,.65)';g.fill(RR(-22,-6.4,28,2,1));g.restore();g.save();a2_spark(g,-16,-16,3,'#FFFFFF');a2_spark(g,18,-14,2.2,'#E8F6FF');break}
  default:a2_fish(g,{a:20,h:10,col:'#9CC3E6',fin:'#7FA8D0',ol:'#2E4A6A'})}
  g.restore()}

/* =========================== 꾸미기 =========================== */
function drawDeco2(g,id,t=0){const OL=OL2;g.lineJoin='round';g.lineCap='round';
  if(id==='fence'){shadow(g,32,5,.18);for(const y of[-22,-11])fs(g,RR(-30,y,60,5,2),'#C98E58',OL,2);
    for(let i=0;i<5;i++){const x=-26+i*13;fs(g,PP(`M ${x-4} 0 L ${x-4} -26 L ${x} -31 L ${x+4} -26 L ${x+4} 0 Z`),'#E8B87A',OL,2.2);g.fillStyle='rgba(120,70,30,.2)';g.fillRect(x+1.5,-26,2.4,26);g.fillStyle='#8A5A3A';g.fill(E(x,-20,.9,.9));g.fill(E(x,-9,.9,.9))}}
  else if(id==='well'){shadow(g,30,7,.2);for(const s of[-1,1])fs(g,RR(s*22-3,-70,6,58,2),'#9A6A42',OL,2);
    const rf=PP('M -32 -62 L 0 -82 L 32 -62 L 28 -58 L 0 -75 L -28 -58 Z');fs(g,PP('M -32 -62 L 0 -82 L 32 -62 Z'),'#C24A3A',OL,2.4);g.save();g.clip(PP('M -32 -62 L 0 -82 L 32 -62 Z'));g.strokeStyle='rgba(90,20,15,.35)';g.lineWidth=1.4;for(let y=-78;y<-60;y+=5){g.beginPath();g.moveTo(-34,y);g.lineTo(34,y);g.stroke()}g.restore();
    fs(g,RR(-22,-55,44,3,1.5),'#7B5333',OL,1.4);g.strokeStyle='#8A6A42';g.lineWidth=1.2;g.beginPath();g.moveTo(4,-53);g.lineTo(4,-36);g.stroke();fs(g,PP('M -1 -36 L 9 -36 L 8 -27 L 0 -27 Z'),'#B98256',OL,1.6);g.fillStyle='#4C4540';g.fillRect(-1,-33,10,1.4);
    fs(g,E(0,-24,26,7),'#2E3A48',OL,2.2);g.fillStyle='#4E8BA0';g.fill(E(0,-23,21,5));const wb=PP('M -26 -24 L -26 -4 Q 0 6 26 -4 L 26 -24 Q 0 -16 -26 -24 Z');fs(g,wb,'#B3AC9E',OL,2.4);g.save();g.clip(wb);g.strokeStyle='rgba(80,70,60,.45)';g.lineWidth=1.2;
    for(let r=0;r<3;r++){const y=-18+r*7;g.beginPath();g.moveTo(-28,y+Math.abs(0)*0);for(let x=-26;x<=26;x+=2)g.lineTo(x,y+(x*x)/26/26*-3+3);g.stroke();for(let x=-24+(r%2)*6;x<26;x+=12){g.beginPath();g.moveTo(x,y-5);g.lineTo(x,y+2);g.stroke()}}g.fillStyle='rgba(255,255,255,.15)';g.fillRect(-26,-24,10,30);g.restore();
    fs(g,E(0,-24,26,7),null,OL,0);g.strokeStyle=OL;g.lineWidth=2;g.stroke(E(0,-24,26,7));g.strokeStyle='#CFC8B8';g.lineWidth=2;g.beginPath();g.ellipse(0,-24,24.5,6,0,Math.PI,0,true);g.stroke();
    fs(g,E(-24,-3,4,2.6),'#5E8B45');fs(g,E(22,-2,5,2.6),'#6E9A4E');g.fillStyle='#FF8FC8';g.fill(E(-24,-5,1.6,1.6))}
  else if(id==='cart'){shadow(g,34,7,.2);g.strokeStyle=OL;g.lineWidth=5;g.beginPath();g.moveTo(22,-18);g.lineTo(36,-6);g.stroke();g.strokeStyle='#9A6A42';g.lineWidth=2.6;g.stroke();
    fs(g,RR(-28,-22,48,6,2),'#9A6A42',OL,2);for(let i=0;i<14;i++){const x=-24+(i%7)*7+(i>6?3:0),y=-28-(i>6?6:0)-Math.sin(i)*1.5;fs(g,E(x,y+4,4.6,3.6),'#6E9A4E');fs(g,E(x,y,3,3),['#FF8FC8','#FFD84D','#FFFFFF','#B7A8FF','#FF9A6B'][i%5],OL,1.2);g.fillStyle='#FFE066';g.fill(E(x,y,1,1))}
    const bx=PP('M -30 -26 L 22 -26 L 20 -10 L -28 -10 Z');fs(g,bx,'#C98E58',OL,2.4);g.save();g.clip(bx);g.fillStyle='rgba(90,50,20,.25)';for(const y of[-21,-15])g.fillRect(-30,y,54,1.4);g.restore();
    for(const [x,r] of[[-14,9]]){fs(g,E(x,-9,r,r),'#8A5A3A',OL,2.4);g.fillStyle='#C98E58';g.fill(E(x,-9,r-3,r-3));g.strokeStyle='#8A5A3A';g.lineWidth=1.6;for(let k=0;k<4;k++){const a=k*.785+t*0;g.beginPath();g.moveTo(x+Math.cos(a)*(r-3),-9+Math.sin(a)*(r-3));g.lineTo(x-Math.cos(a)*(r-3),-9-Math.sin(a)*(r-3));g.stroke()}fs(g,E(x,-9,2,2),'#5E3A1E')}
    fs(g,RR(8,-10,4,10,1.5),'#8A5A3A',OL,1.4)}
  else if(id==='windchime'){shadow(g,10,3,.2);fs(g,RR(-2.5,-62,5,62,2),'#8A5A3A',OL,1.8);fs(g,RR(-2,-64,22,4,2),'#8A5A3A',OL,1.6);
    const sw=Math.sin(t*2.2)*.22;g.save();g.translate(16,-60);g.rotate(sw);g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,6);g.stroke();
    const bell=PP('M -7 18 Q -8 8 0 6 Q 8 8 7 18 Z');fs(g,bell,'#9FD8F7',OL,2);g.fillStyle='rgba(255,255,255,.5)';g.fill(E(-3,11,1.4,3));g.strokeStyle='#E8534A';g.lineWidth=1;g.beginPath();g.moveTo(-6,15);g.lineTo(6,15);g.stroke();
    g.save();g.translate(0,18);g.rotate(Math.sin(t*3.4)*.35);g.strokeStyle=OL;g.lineWidth=.9;g.beginPath();g.moveTo(0,0);g.lineTo(0,9);g.stroke();
    fs(g,PP('M -3 9 Q 0 7 3 9 L 3 17 L 0 15 L -3 17 Z'),'#FFF6E2','#C24A3A',1.4);g.fillStyle='#C24A3A';g.font='5px Jua, sans-serif';g.textAlign='center';g.fillText('복',0,14);g.restore();g.restore()}
  else if(id==='swing'){shadow(g,36,7,.2);for(const s of[-1,1]){fs(g,PP(`M ${s*34} 0 L ${s*24} -70 L ${s*20} -70 L ${s*29} 0 Z`),'#9A6A42',OL,2)}
    fs(g,RR(-30,-74,60,7,3),'#B98256',OL,2.2);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-28,-73,56,1.6);
    const a=Math.sin(t*1.8)*.28;g.save();g.translate(0,-68);g.rotate(a);g.strokeStyle='#8A6A42';g.lineWidth=1.6;g.beginPath();g.moveTo(-10,0);g.lineTo(-10,52);g.moveTo(10,0);g.lineTo(10,52);g.stroke();
    fs(g,RR(-14,51,28,5,2),'#E8B87A',OL,2);g.fillStyle='#7BD389';for(const x of[-10,10])g.fill(E(x,10,2.4,1.6));g.fillStyle='#FF8FC8';g.fill(E(-10,9,1.2,1.2));g.restore();
    for(const s of[-1,1])fs(g,E(s*31,-1,4,2.4),'#6E9A4E')}
  else if(id==='campfire'){shadow(g,22,6,.2);const f=.5+.5*Math.sin(t*9)*Math.sin(t*5.3);g.fillStyle=`rgba(255,170,60,${.16+f*.1})`;g.fill(E(0,-12,30+f*4,22+f*3));
    for(const [a,b] of[[-20,-12],[18,-10]]){g.save();g.translate(0,-4);g.rotate(a<0?-.25:.25);fs(g,RR(-14,-3,28,6,3),'#8A5A3A',OL,2);g.fillStyle='#D9B07A';g.fill(E(a<0?-13:13,0,2.6,2.6));g.restore()}
    const fl=(s,c)=>{const h=(18+f*5)*s,w=10*s;return[PP(`M ${-w} -4 Q ${-w*1.1} ${-h*.5} ${-w*.2+Math.sin(t*7)*2*s} ${-h} Q ${w*.1} ${-h*.6} ${w*.3} ${-h*.75} Q ${w*1.2} ${-h*.4} ${w} -4 Z`),c]};
    const F1=fl(1.15,'#FF7A3A'),F2=fl(.82,'#FFB03A'),F3=fl(.5,'#FFE88A');fs(g,F1[0],F1[1],'#B8401A',2);g.fillStyle=F2[1];g.fill(F2[0]);g.fillStyle=F3[1];g.fill(F3[0]);
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=Math.cos(a)*16,y=-3+Math.sin(a)*5;if(Math.sin(a)<-.3)continue;fs(g,E(x,y,4.6,3.4),i%2?'#B3AC9E':'#9C958A',OL,1.6)}
    for(let i=0;i<3;i++){const p=(t*.9+i/3)%1;g.fillStyle=`rgba(255,200,90,${1-p})`;g.fill(E(Math.sin(i*2+t*3)*6,-24-p*22,1.4,1.4))}}
  else if(id==='pinwheel'){shadow(g,9,3,.2);fs(g,RR(-1.8,-48,3.6,48,1.6),'#C98E58',OL,1.6);g.save();g.translate(0,-50);g.rotate(t*3);
    for(let i=0;i<4;i++){g.rotate(Math.PI/2);fs(g,PP('M 0 0 L 0 -14 Q 9 -12 11 -2 Z'),['#FF6B8B','#FFD84D','#6FB8FF','#7DD87A'][i],OL,1.8);g.fillStyle='rgba(255,255,255,.35)';g.fill(PP('M 0 0 L 0 -14 L 4 -11 Z'))}
    fs(g,E(0,0,2.4,2.4),'#FFFFFF',OL,1.4);g.restore()}
  else if(id==='gnome'){shadow(g,13,4,.2);for(const s of[-1,1])fs(g,E(s*5,-2,4.6,2.6),'#5E3A1E',OL,1.6);const S=[[PP('M -10 -2 Q -12 -16 -8 -20 L 8 -20 Q 12 -16 10 -2 Z'),'#4A7AC0'],[E(0,-24,8.5,7.5),'#F8D4B0'],[PP('M -10 -26 Q -4 -30 0 -30 Q 6 -30 10 -26 Q 6 -40 2 -46 Q 0 -48 -2 -44 Q -7 -36 -10 -26 Z'),'#E8433A']];
    sil(g,S,OL,1.2);fs(g,PP('M -8 -23 Q -9 -12 0 -8 Q 9 -12 8 -23 Q 4 -19 0 -20 Q -4 -19 -8 -23 Z'),'#FFFFFF',OL,1.6);fs(g,E(0,-24,2.6,2.2),'#F2A07A');g.fillStyle='#2B2B3A';g.fill(E(-3.6,-27,1.1,1.3));g.fill(E(3.6,-27,1.1,1.3));
    fs(g,RR(-10,-12,20,3,1),'#5E3A1E');fs(g,RR(-2,-13,4,4,1),'#FFD84D');a2_hl(g,-4,-38,1.6,3,.5,.4);for(const s of[-1,1])fs(g,E(s*10,-13,2.6,2.6),'#F8D4B0',OL,1.2)}
  else if(id==='birdbath'){shadow(g,18,5,.2);fs(g,RR(-12,-5,24,5,2),'#C9CED6',OL,1.8);fs(g,PP('M -5 -5 Q -3 -18 -6 -28 L 6 -28 Q 3 -18 5 -5 Z'),'#DDE2E8',OL,2);
    fs(g,PP('M -24 -32 Q -20 -24 0 -24 Q 20 -24 24 -32 Z'),'#DDE2E8',OL,2.2);fs(g,E(0,-32,24,5.4),'#C9CED6',OL,2);g.fillStyle='#7CC6F2';g.fill(E(0,-32.4,20,3.6));
    const r=(t*.7)%1;g.strokeStyle=`rgba(255,255,255,${.8-r*.8})`;g.lineWidth=1;g.beginPath();g.ellipse(-6,-32.4,3+r*8,1+r*2,0,0,7);g.stroke();
    const hop=Math.max(0,Math.sin(t*4))*3;g.save();g.translate(12,-36-hop);fs(g,E(0,0,5.4,4.2),'#8FC8F2',OL,1.6);fs(g,E(4,-3.4,3.4,3.2),'#8FC8F2',OL,1.4);fs(g,PP('M -4 -1 L -9 -3 L -5 2 Z'),'#6AA8D8',OL,1.2);g.fillStyle='#F2913D';g.fill(PP('M 7 -4 L 10 -3 L 7 -2 Z'));g.fillStyle='#2B2B3A';g.fill(E(5,-4,.9,.9));g.fillStyle='#FFFFFF';g.fill(E(1,1,2.6,1.6));g.restore()}
  else if(id==='telescope'){shadow(g,20,5,.2);g.strokeStyle=OL;g.lineWidth=5;g.beginPath();for(const x of[-14,14,2]){g.moveTo(0,-28);g.lineTo(x,x===2?-2:0)}g.stroke();g.strokeStyle='#8A5A3A';g.lineWidth=2.6;g.stroke();
    fs(g,E(0,-29,3.4,3.4),'#4C4540',OL,1.4);g.save();g.translate(0,-30);g.rotate(-.6+Math.sin(t*.5)*.05);
    fs(g,RR(-16,-4.2,22,8.4,3),'#3E5A8A',OL,2);fs(g,RR(4,-5.6,16,11.2,3),'#3E5A8A',OL,2);fs(g,RR(18,-6.6,5,13.2,2),'#E0B53C',OL,1.8);fs(g,RR(-19,-3,4,6,1.5),'#E0B53C',OL,1.4);
    g.fillStyle='#E0B53C';g.fillRect(2,-4.2,2.4,8.4);g.fillStyle='#FFD84D';for(const [x,y] of[[-8,-1],[10,1]])g.fill(a2_starP(x,y,2,.9));a2_hl(g,6,-3.6,8,1.2,.4);g.restore();
    const tw=.5+.5*Math.sin(t*3);a2_spark(g,22,-64,3+tw*1.6,'#FFE88A',.4+tw*.6);a2_spark(g,32,-52,2,'#FFFFFF',1-tw*.6)}
  else if(id==='gazebo'){g.save();g.scale(.86,.86);shadow(g,58,12,.2);const W='#FFFDF6';
    fs(g,E(0,-6,52,13),'#E8E2D4',OL,2.4);fs(g,PP('M -52 -6 L -52 0 Q 0 16 52 0 L 52 -6 Q 0 8 -52 -6 Z'),'#D4CCBA',OL,2);g.fillStyle='rgba(200,190,170,.5)';g.fill(E(0,-7,40,8));
    for(const x of[-22,22])fs(g,RR(x-3,-84,6,80,2),'#EFEAE0',OL,1.8);
    for(const x of[-44,44])fs(g,RR(x-3.5,-80,7,76,2),W,OL,2);
    g.save();g.strokeStyle=OL;g.lineWidth=1.2;for(const s of[-1,1]){fs(g,RR(s>0?24:-44,-30,20,3,1),W,OL,1.4);for(let k=1;k<5;k++){g.beginPath();g.moveTo(s*(24+k*4)*1,-27);g.lineTo(s*(24+k*4),-8);g.stroke()}}g.restore();
    for(const x of[-44,44])fs(g,RR(x-6,-8,12,5,1.5),'#E8E2D4',OL,1.4);
    g.strokeStyle=OL;g.lineWidth=2;g.beginPath();g.moveTo(-40,-78);g.quadraticCurveTo(-30,-64,-22,-78);g.moveTo(22,-78);g.quadraticCurveTo(30,-64,40,-78);g.stroke();g.strokeStyle=W;g.lineWidth=1;g.stroke();
    const rf=PP('M -58 -80 Q -30 -86 -20 -104 Q -6 -122 0 -128 Q 6 -122 20 -104 Q 30 -86 58 -80 Q 0 -72 -58 -80 Z');fs(g,rf,'#8FC8E8',OL,2.6);g.save();g.clip(rf);g.strokeStyle='rgba(60,110,150,.35)';g.lineWidth=1.6;for(const x of[-36,-18,0,18,36]){g.beginPath();g.moveTo(x*1.4,-76);g.quadraticCurveTo(x*.6,-100,0,-128);g.stroke()}g.fillStyle='rgba(255,255,255,.3)';g.fill(PP('M -40 -82 Q -24 -92 -14 -110 L -8 -108 Q -20 -88 -32 -80 Z'));g.restore();
    fs(g,PP('M -58 -80 Q 0 -72 58 -80 L 58 -76 Q 0 -66 -58 -76 Z'),W,OL,1.8);for(let i=0;i<9;i++){const x=-50+i*12.5;fs(g,E(x,-74+Math.abs(x)*.06-3,3.6,2.6),W,OL,1.2)}
    fs(g,E(0,-128,4,4),'#FFD84D',OL,1.6);fs(g,RR(-1,-138,2,8,1),'#E0B53C');fs(g,a2_starP(0,-140,4,1.8),'#FFD84D','#B8861A',1.2);
    for(const [x,y,c] of[[-50,-60,'#FF8FC8'],[-46,-48,'#FFFFFF'],[-52,-36,'#FF8FC8'],[50,-56,'#FFD84D'],[47,-42,'#FFFFFF']]){fs(g,E(x,y+4,4,3),'#6E9A4E');fs(g,E(x,y,2.6,2.6),c,OL,1)}g.restore()}
  else if(id==='mailtower'){shadow(g,24,6,.2);fs(g,RR(-3,-60,6,60,2),'#8A5A3A',OL,2);fs(g,RR(-14,-6,28,6,2),'#9C958A',OL,1.8);
    const box=(y,w,h,c)=>{fs(g,RR(-w/2,y-h,w,h,3),c,OL,2.2);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(w/2-6,y-h+2,4,h-4)};
    box(-40,40,18,'#C24A3A');box(-58,34,18,'#E8B87A');box(-76,28,18,'#4A7AC0');for(const [y,w] of[[-40,40],[-58,34],[-76,28]])for(let i=0;i<(w>30?3:2);i++){const n=w>30?3:2,cx=-w/2+(i+.5)*w/n;fs(g,RR(cx-4,y-13,8,8,1.5),'#2E1E14');fs(g,RR(cx-3,y-15.6,6,4.6,.6),'#FFF6E2',OL,.8)}
    fs(g,PP('M -19 -94 L 0 -110 L 19 -94 Z'),'#7DC985',OL,2.2);fs(g,PP('M 0 -110 C -8 -116 -6 -124 0 -119 C 6 -124 8 -116 0 -110 Z'),'#FF6B8B',OL,1.8);
    for(let i=0;i<3;i++){const p=(t*.4+i/3)%1,a=t*1.5+i*2.1,x=Math.cos(a)*24,y=-50-p*40+Math.sin(a*1.3)*4;g.save();g.translate(x,y);g.rotate(Math.sin(a)*.4);g.globalAlpha=Math.sin(p*Math.PI);fs(g,RR(-5,-3.4,10,6.8,1),'#FFF6E2',OL,1.4);g.strokeStyle=OL;g.lineWidth=.8;g.beginPath();g.moveTo(-5,-3);g.lineTo(0,0.6);g.lineTo(5,-3);g.stroke();g.fillStyle='#E8534A';g.fill(E(0,1,1.2,1.2));g.restore()}}
  else if(id==='rainbowarch'){shadow(g,54,9,.18);const cols=['#FF6B6B','#FFA24A','#FFD84D','#7DD87A','#6FB8FF','#8A8AE8','#B48CFF'];
    g.lineCap='butt';g.strokeStyle=OL;g.lineWidth=7*6+3;g.beginPath();g.arc(0,-12,36,Math.PI,0);g.stroke();for(let i=0;i<7;i++){g.strokeStyle=cols[i];g.lineWidth=6.2;g.beginPath();g.arc(0,-12,54-i*6,Math.PI,0);g.stroke()}
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(0,-12,54,Math.PI*1.1,Math.PI*1.45);g.stroke();g.lineCap='round';
    for(const s of[-1,1]){const cx=s*36;const cl=new Path2D();for(const [x,y,r] of[[-11,-6,9],[0,-12,11],[11,-6,9],[0,-3,10]])cl.addPath(E(cx+x,y,r,r*.8));g.strokeStyle=OL;g.lineWidth=2.4;for(const [x,y,r] of[[-11,-6,9],[0,-12,11],[11,-6,9],[0,-3,10]])g.stroke(E(cx+x,y,r,r*.8));g.fillStyle='#FFFFFF';g.fill(cl);g.fillStyle='rgba(200,210,235,.5)';g.fill(E(cx+3,-2,14,4))}
    for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;a2_spark(g,-40+i*40,-70+Math.sin(p*6)*4,2+2*Math.sin(p*Math.PI),'#FFF6C0',Math.sin(p*Math.PI))}}
  else if(id==='mirstatue'){shadow(g,28,7,.2);fs(g,RR(-24,-18,48,18,3),'#C9CED6',OL,2.2);fs(g,RR(-20,-26,40,9,2),'#DDE2E8',OL,2);g.fillStyle='#8A93A0';g.font='7px Jua, sans-serif';g.textAlign='center';g.fillText('MIR',0,-6);
    g.save();g.translate(0,-26);g.scale(.42,.42);try{g.filter='grayscale(1) brightness(1.18) contrast(1.05)'}catch(e){}if(typeof drawRobot==='function')drawRobot(g,'d',{face:'happy',a1:.6,a2:-.6,look:0});g.filter='none';g.restore();
    const s=.5+.5*Math.sin(t*2.4);a2_spark(g,-14,-62,2.6+s*1.6,'#FFFFFF',.4+s*.6);a2_spark(g,16,-44,2,'#E8F6FF',1-s*.7)}
  else if(id==='sakura'){if(typeof drawTree==='function')drawTree(g,{kind:'round',pal:4});g.fillStyle='rgba(246,179,203,.35)';g.fill(E(4,2,40,8));
    for(let i=0;i<7;i++){const p=(t*.25+i/7)%1,x=-40+((i*37)%80)+Math.sin(t*1.5+i)*8,y=-80+p*82;g.save();g.translate(x,y);g.rotate(t*2+i);g.globalAlpha=Math.min(1,(1-p)*3);fs(g,PP('M 0 -3 Q 3 -1 0 3 Q -3 -1 0 -3 Z'),'#FFC0D6','#D86A94',1);g.restore()}}
  else if(id==='firelantern'){shadow(g,22,5,.2);for(const s of[-1,1])fs(g,RR(s*24-2.5,-70,5,70,2),'#5E3A1E',OL,1.6);g.strokeStyle='#5E3A1E';g.lineWidth=1.4;g.beginPath();g.moveTo(-24,-66);g.quadraticCurveTo(0,-54,24,-66);g.stroke();
    const f=.75+.25*Math.sin(t*7)*Math.sin(t*4.3);for(const [x,y,c] of[[-12,-56,'#E8433A'],[0,-52,'#FFB020'],[12,-56,'#E8433A']]){g.save();g.translate(x,y);g.rotate(Math.sin(t*1.6+x)*.08);g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,4);g.stroke();
      g.fillStyle=`rgba(255,200,100,${.22*f})`;g.fill(E(0,13,13,13));fs(g,E(0,13,7,9),c,OL,1.8);g.fillStyle=`rgba(255,240,160,${.55*f})`;g.fill(E(0,13,4,6.6));g.strokeStyle='rgba(90,20,10,.35)';g.lineWidth=.8;for(const yy of[8,13,18]){g.beginPath();g.ellipse(0,yy,6.6,1.4,0,0,Math.PI);g.stroke()}
      fs(g,RR(-3,3,6,2.4,1),'#3E2A1A');fs(g,RR(-3,21.4,6,2.4,1),'#3E2A1A');g.strokeStyle='#E0B53C';g.lineWidth=1;g.beginPath();g.moveTo(0,24);g.lineTo(0,29);g.stroke();g.restore()}
    const fp=(t*.6)%1;if(fp<.6){const r=fp/.6;g.globalAlpha=1-r;for(let k=0;k<8;k++){const a=k*.785;g.fillStyle=k%2?'#FFD84D':'#FF8FC8';g.fill(E(Math.cos(a)*14*r,-92+Math.sin(a)*14*r,1.6,1.6))}g.globalAlpha=1}}
  else if(id==='scareking'){shadow(g,22,6,.2);fs(g,RR(-3,-64,6,64,2),'#8A5A3A',OL,2);fs(g,RR(-30,-50,60,6,2.5),'#8A5A3A',OL,1.8);
    const sw=Math.sin(t*1.4)*2;fs(g,PP(`M -16 -50 L 16 -50 Q 22 -26 ${24+sw} -14 L ${-24+sw} -14 Q -22 -26 -16 -50 Z`),'#8A4AB8',OL,2.4);g.fillStyle='#FFF6E2';g.fillRect(-23+sw,-17,46,3);g.fillStyle='#2B2B3A';for(let x=-20;x<22;x+=6)g.fill(E(x+sw,-15.5,.9,.9));
    fs(g,PP('M -12 -50 L 12 -50 L 10 -24 L -10 -24 Z'),'#6FA8DC',OL,2);g.strokeStyle='rgba(60,90,140,.5)';g.lineWidth=1;g.beginPath();g.moveTo(-6,-46);g.lineTo(-4,-30);g.moveTo(5,-44);g.lineTo(7,-28);g.stroke();fs(g,RR(-3,-42,6,6,1),'#E0B53C');
    for(const s of[-1,1])for(let k=0;k<3;k++){g.strokeStyle='#D9A84A';g.lineWidth=1.4;g.beginPath();g.moveTo(s*30,-47);g.lineTo(s*(33+k),-42+k*2);g.stroke()}
    g.save();g.translate(30,-50);g.rotate(-.25);fs(g,RR(-1.4,-20,2.8,24,1),'#C98E58',OL,1.2);fs(g,E(0,-23,3.4,6),'#FFD84D','#B8861A',1.4);g.restore();
    fs(g,E(0,-64,11,10),'#FF9F43','#B85A12',2.2);g.strokeStyle='#E07A22';g.lineWidth=1.2;for(const x of[-4,4]){g.beginPath();g.ellipse(x,-64,3.4,9.6,0,0,7);g.stroke()}g.fillStyle='#3E2A10';g.fill(PP('M -6 -67 L -3 -63 L -8 -63 Z'));g.fill(PP('M 6 -67 L 8 -63 L 3 -63 Z'));g.fill(PP('M -5 -59 Q 0 -55 5 -59 L 3 -58 L 1 -59.5 L -1 -58 L -3 -59.5 Z'));
    fs(g,PP('M -10 -72 L -10 -82 L -5 -77 L 0 -85 L 5 -77 L 10 -82 L 10 -72 Z'),'#FFD84D','#9A6A0A',1.8);for(const x of[-5,0,5])fs(g,E(x,-75,1.4,1.4),['#E8433A','#4A7AC0','#7DD87A'][(x+5)/5]);a2_spark(g,13,-86,2.4+Math.sin(t*4),'#FFF6C0')}
  else if(id==='snowman'){g.fillStyle='rgba(240,248,255,.7)';g.fill(E(0,0,24,6));shadow(g,18,4,.12);
    fs(g,E(0,-14,15,14),'#FFFFFF','#7A90B0',2.4);fs(g,E(0,-37,11,10.5),'#FFFFFF','#7A90B0',2.4);g.fillStyle='rgba(160,190,225,.35)';g.fill(E(5,-10,9,8));g.fill(E(4,-34,6,6));
    for(const y of[-20,-13,-6])fs(g,E(0,y,1.6,1.6),'#3E3A3A');
    for(const s of[-1,1]){g.strokeStyle='#6B4527';g.lineWidth=2;g.beginPath();g.moveTo(s*12,-24);g.lineTo(s*24,-32+Math.sin(t*2+s)*2*s);g.moveTo(s*20,-30);g.lineTo(s*22,-36);g.stroke()}
    const sw=Math.sin(t*3)*2;fs(g,RR(-11,-29,22,5,2.4),'#E8433A','#8A1E18',1.6);fs(g,PP(`M 4 -26 L ${12+sw} -14 L ${16+sw} -16 L 8 -27 Z`),'#E8433A','#8A1E18',1.4);g.fillStyle='#FFFFFF';g.fillRect(-6,-28.5,2,4);g.fillRect(2,-28.5,2,4);
    g.fillStyle='#2B2B3A';g.fill(E(-4,-40,1.5,1.7));g.fill(E(4,-40,1.5,1.7));fs(g,PP('M 0 -37 L 9 -35 L 0 -34.6 Z'),'#FF9A4A','#B8551A',1);g.fillStyle='rgba(255,143,170,.5)';g.fill(E(-7,-35,2.4,1.3));g.fill(E(7,-35,2.4,1.3));
    fs(g,RR(-9,-50,18,4,1.5),'#3E4A5A',OL,1.6);fs(g,RR(-6,-60,12,11,2),'#3E4A5A',OL,1.6);g.fillStyle='#E8433A';g.fillRect(-6,-53,12,2);
    for(let i=0;i<4;i++){const p=(t*.3+i/4)%1;g.fillStyle=`rgba(255,255,255,${Math.sin(p*Math.PI)})`;g.fill(E(-24+i*16+Math.sin(t+i)*3,-70+p*64,1.6,1.6))}}
  else if(id==='boat'){g.fillStyle='rgba(124,198,242,.45)';g.fill(E(0,-2,40,8));g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.2;const r=(t*.6)%1;g.beginPath();g.ellipse(0,-2,30+r*12,5+r*3,0,0,7);g.globalAlpha=1-r;g.stroke();g.globalAlpha=1;
    const bob=Math.sin(t*1.6)*1;g.save();g.translate(0,bob);const hull=PP('M -34 -16 Q -30 0 -14 2 L 18 2 Q 32 0 38 -18 Z');fs(g,hull,'#C98E58',OL,2.6);g.save();g.clip(hull);g.fillStyle='#4A7AC0';g.fillRect(-40,-9,80,4);g.fillStyle='rgba(90,50,20,.25)';g.fillRect(-40,-3,80,6);g.restore();
    fs(g,PP('M -34 -16 Q 2 -12 38 -18 L 36 -21 Q 2 -16 -32 -19 Z'),'#8A5A3A',OL,1.8);fs(g,RR(-6,-19,12,4,1.5),'#B98256',OL,1.4);
    g.save();g.translate(-4,-18);g.rotate(-.35);fs(g,RR(-24,-1.4,40,2.8,1.4),'#9A6A42',OL,1.2);fs(g,E(-25,0,5,2.4),'#9A6A42',OL,1.2);g.restore();
    g.fillStyle='#FFF6E2';g.font='7px Jua, sans-serif';g.textAlign='center';g.fillText('덕배호',-14,-5);g.restore()}
  else if(id==='easel'){shadow(g,20,5,.2);g.strokeStyle=OL;g.lineWidth=4.6;g.beginPath();g.moveTo(-14,0);g.lineTo(-2,-62);g.moveTo(14,0);g.lineTo(2,-62);g.moveTo(6,0);g.lineTo(0,-40);g.stroke();g.strokeStyle='#B98256';g.lineWidth=2.4;g.stroke();
    fs(g,RR(-17,-26,34,3.4,1.4),'#9A6A42',OL,1.4);const cv=RR(-15,-58,30,32,1.5);fs(g,cv,'#FFFFFF',OL,2.2);g.save();g.clip(RR(-13,-56,26,28,1));g.fillStyle='#9CD3F2';g.fillRect(-14,-58,28,30);g.fillStyle='#FFD84D';g.fill(E(6,-48,4,4));g.fillStyle='#7DC985';g.fill(E(-6,-30,16,8));g.fillStyle='#5FAE6A';g.fill(E(10,-30,12,6));g.fillStyle='#FF8FB8';for(const [x,y] of[[-8,-34],[-2,-33],[4,-32]])g.fill(E(x,y,1.6,1.6));g.restore();
    g.save();g.translate(16,-6);g.rotate(.2);fs(g,PP('M -8 0 Q -10 -8 0 -9 Q 10 -9 10 -2 Q 9 3 3 1 Q -1 0 -2 4 Q -7 5 -8 0 Z'),'#E8B87A',OL,1.6);for(const [x,y,c] of[[-4,-5,'#E8433A'],[1,-6,'#FFD84D'],[6,-4,'#4A7AC0'],[-5,-1,'#7DD87A']])g.fillStyle=c,g.fill(E(x,y,1.6,1.4));g.restore()}
  else if(id==='herbpot'){shadow(g,20,5,.2);
    for(const [a,l,c] of[[-55,18,'#6E9A4E'],[-30,24,'#7BD389'],[-8,26,'#5E8B45'],[14,24,'#86C878'],[38,20,'#6E9A4E'],[60,15,'#7BD389']])a2_leaf(g,0,-22,a+Math.sin(t*1.5+a)*3,l,6,c,'#2F6A3A','rgba(255,255,255,.3)');
    for(let i=0;i<5;i++){const x=-10+i*5;fs(g,E(x,-44+Math.abs(i-2)*4,2.2,2.2),['#B7A8FF','#FFFFFF','#B7A8FF','#FFD84D','#FFFFFF'][i],OL,1)}
    const pt=PP('M -17 -24 L 17 -24 L 13 0 L -13 0 Z');fs(g,pt,'#C9774F',OL,2.4);g.save();g.clip(pt);g.fillStyle='rgba(90,40,10,.2)';g.fillRect(6,-26,14,28);g.restore();fs(g,RR(-19,-28,38,7,2.4),'#D98A60',OL,2.2);
    fs(g,RR(-7,-16,14,9,2),'#FFF6E2',OL,1.2);a2_leaf(g,0,-9,0,6,2.6,'#7BD389','#2F7A44')}
  else if(id==='cafetable'){shadow(g,30,6,.2);fs(g,RR(-1.6,-70,3.2,70,1.4),'#8A8A92',OL,1.4);
    const um=PP('M -32 -62 Q -16 -80 0 -82 Q 16 -80 32 -62 Q 24 -58 16 -62 Q 8 -58 0 -62 Q -8 -58 -16 -62 Q -24 -58 -32 -62 Z');fs(g,um,'#FFFFFF',OL,2.4);g.save();g.clip(um);g.fillStyle='#2F6B55';for(const x of[-24,-8,8,24])g.fill(PP(`M 0 -82 L ${x-4} -56 L ${x+4} -56 Z`));g.restore();fs(g,E(0,-82,2.4,2.4),'#E0B53C',OL,1.2);
    for(const s of[-1,1]){g.save();g.translate(s*22,0);g.scale(s,1);g.strokeStyle=OL;g.lineWidth=3.6;g.beginPath();g.moveTo(-4,0);g.lineTo(-4,-14);g.lineTo(-6,-28);g.moveTo(6,0);g.lineTo(6,-14);g.stroke();g.strokeStyle='#3E4A5A';g.lineWidth=1.6;g.stroke();fs(g,RR(-7,-16,15,3.4,1.4),'#C98E58',OL,1.4);g.restore()}
    g.strokeStyle=OL;g.lineWidth=3.4;g.beginPath();g.moveTo(-8,0);g.lineTo(0,-6);g.lineTo(8,0);g.moveTo(0,-6);g.lineTo(0,-22);g.stroke();g.strokeStyle='#3E4A5A';g.lineWidth=1.6;g.stroke();
    fs(g,E(0,-23,16,4.4),'#FFFFFF',OL,2);g.fillStyle='#E6E2DA';g.fill(E(0,-22.4,13,2.6));
    fs(g,RR(-9,-31,8,7,2),'#FFFFFF',OL,1.4);g.fillStyle='#6B4527';g.fill(E(-5,-30.4,3,1));g.strokeStyle=OL;g.lineWidth=1;g.beginPath();g.arc(-1,-28,2,-1.2,1.2);g.stroke();
    fs(g,PP('M 3 -25 L 13 -25 L 11 -30 Z'),'#FFF1D6',OL,1.2);fs(g,E(10,-30,1.6,1.4),'#FF5A7A');a2_steam(g,-5,-33,t,2,8,.8)}
}

/* =========================== 건물 =========================== */
function a2_smoke(g,x,y,t,n=4){for(let i=0;i<n;i++){const p=(t*.25+i/n)%1;g.fillStyle=`rgba(235,235,240,${.55*(1-p)})`;g.beginPath();g.arc(x+Math.sin(p*5+t*.5)*5+p*14,y-p*44,4+p*8,0,7);g.fill()}}
function a2_win(g,x,y,w,h,night){if(!night)return;g.fillStyle='rgba(255,210,120,.16)';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
function drawWorkshop(g,t,night){const O={wt:'plank',sign:'말랑 공방',props:[['barrel',-80],['crate',82]],seed:313,chx:36,shut:'#5E7A5A',flowers:['#E7A13C','#F2EBDD','#D9637A'],win:night?1:0};
  blit2(g,aspr('a2ws'+(night?'N':''),250,205,125,190,g=>{const r=mkR(313);
    drawCottage(g,'#C49A6C','#5E7A5A','#4A3424',O);
    // 공방 기어 문양 (지붕 박공)
    g.save();g.translate(0,-124);g.fillStyle='#8C8A86';g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,rr=i%2?7:9.4;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.strokeStyle=AOL;g.lineWidth=1.2;g.stroke();g.fillStyle='#4C4540';g.beginPath();g.arc(0,0,3,0,7);g.fill();g.restore();
    // 오른쪽 작업대
    g.save();g.translate(104,0);g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,18,4,0,0,7);g.fill();g.fillStyle='#6E4A2E';for(const x of[-14,11])g.fillRect(x,-20,3,20);g.save();g.beginPath();g.rect(-17,-25,34,6);g.clip();vplanks(g,-17,-25,34,6,'#A8784C',r,6);g.restore();g.strokeStyle=AOL;g.lineWidth=1.1;g.strokeRect(-17,-25,34,6);
      g.fillStyle='#4C4540';g.beginPath();g.moveTo(-10,-25);g.lineTo(-10,-30);g.lineTo(-14,-33);g.lineTo(4,-33);g.quadraticCurveTo(10,-33,12,-30);g.lineTo(-2,-30);g.lineTo(-2,-25);g.fill();g.fillStyle='#6A6460';g.fillRect(-14,-33,18,1.2);
      g.fillStyle='#7B5333';g.save();g.translate(6,-30);g.rotate(-.5);g.fillRect(-1,-10,2,10);g.fillStyle='#8A8480';g.fillRect(-3.5,-12,7,3);g.restore();g.restore();
    // 왼쪽 장작 + 톱
    prop(g,'wood',-104,2,r);
    g.save();g.translate(-62,-30);g.fillStyle='#B8BEC6';g.beginPath();g.moveTo(0,0);g.lineTo(16,-3);g.lineTo(16,1);g.lineTo(0,5);g.fill();g.fillStyle='#7B5333';g.fillRect(-5,-1,6,6);g.restore();
  }),0,0);
  a2_smoke(g,36,-176,t);if(night){g.fillStyle='rgba(255,200,110,.12)';g.beginPath();g.ellipse(0,-30,80,30,0,0,7);g.fill()}}
function a2_net(g,x0,y0,w,h){g.save();g.strokeStyle='rgba(70,60,45,.75)';g.lineWidth=.8;for(let i=0;i<=w;i+=5){g.beginPath();g.moveTo(x0+i,y0);g.quadraticCurveTo(x0+i+2,y0+h*.5,x0+i+i*.1,y0+h);g.stroke()}for(let j=0;j<=h;j+=5){g.beginPath();g.moveTo(x0,y0+j);g.quadraticCurveTo(x0+w*.5,y0+j+3,x0+w,y0+j);g.stroke()}g.restore()}
function drawHouse4(g,t,night){const O={wt:'plank',sign:'덕배네',shut:'#3E6A80',props:[['barrel',82]],seed:401,chx:-36,wtrim:'#E6EEF0',flowers:['#F2EBDD','#7FA8D0','#E7A13C'],win:night?1:0};
  blit2(g,aspr('a2h4'+(night?'N':''),260,205,130,190,g=>{const r=mkR(401);
    drawCottage(g,'#8FA3AE','#56606E','#3E4A54',O);
    // 생선 말리는 건조대 + 그물
    g.save();g.translate(-106,0);g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,20,4,0,0,7);g.fill();for(const x of[-16,14]){g.fillStyle='#7B5333';g.fillRect(x-1.6,-52,3.2,52);g.strokeStyle=AOL;g.lineWidth=.9;g.strokeRect(x-1.6,-52,3.2,52)}
      g.strokeStyle='#8A6A42';g.lineWidth=1.4;g.beginPath();g.moveTo(-16,-48);g.lineTo(14,-48);g.stroke();
      for(const x of[-10,-2,6]){g.save();g.translate(x,-48);g.strokeStyle='#8A6A42';g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,3);g.stroke();g.fillStyle='#B8A05A';g.beginPath();g.ellipse(0,9,2.6,6,0,0,7);g.fill();g.beginPath();g.moveTo(0,14);g.lineTo(-3,18);g.lineTo(3,18);g.fill();g.fillStyle='#2B2B3A';g.fillRect(-.6,5,1.2,1.2);g.restore()}
      g.fillStyle='rgba(150,140,110,.35)';g.beginPath();g.moveTo(-17,-30);g.quadraticCurveTo(0,-20,15,-30);g.lineTo(13,-4);g.quadraticCurveTo(0,0,-15,-4);g.closePath();g.fill();a2_net(g,-16,-30,30,26);
      for(const [x,y] of[[-12,-6],[8,-10]]){g.fillStyle='#E8533A';g.beginPath();g.arc(x,y,3,0,7);g.fill();g.fillStyle='#FFF6E2';g.beginPath();g.arc(x,y,3,Math.PI,0);g.fill();g.strokeStyle=AOL;g.lineWidth=.8;g.beginPath();g.arc(x,y,3,0,7);g.stroke()}g.restore();
    // 구명 튜브 (박공)
    g.save();g.translate(0,-125);g.lineWidth=4;for(let i=0;i<4;i++){g.strokeStyle=i%2?'#F2EBDD':'#D84A3A';g.beginPath();g.arc(0,0,7,i*Math.PI/2,(i+1)*Math.PI/2);g.stroke()}g.strokeStyle=AOL;g.lineWidth=1;g.beginPath();g.arc(0,0,9.2,0,7);g.stroke();g.beginPath();g.arc(0,0,4.8,0,7);g.stroke();g.restore();
    // 기대 놓은 낚싯대 2개 + 양동이
    for(const [x,a] of[[70,.32],[76,.2]]){g.save();g.translate(x,0);g.rotate(a);g.fillStyle='#8A6A42';g.fillRect(-1.2,-92,2.4,92);g.fillStyle='#4C4540';g.fillRect(-1.6,-20,3.2,6);g.strokeStyle='rgba(240,240,240,.7)';g.lineWidth=.6;g.beginPath();g.moveTo(0,-92);g.quadraticCurveTo(6,-60,4,-40);g.stroke();g.restore()}
    g.save();g.translate(100,0);g.fillStyle='#7A8A96';g.beginPath();g.moveTo(-8,-14);g.lineTo(8,-14);g.lineTo(6,0);g.lineTo(-6,0);g.closePath();g.fill();g.fillStyle='#5A6A76';g.fillRect(-8,-14,16,2);g.strokeStyle=AOL;g.lineWidth=1;g.stroke();g.strokeStyle='#4C4540';g.beginPath();g.arc(0,-14,7,Math.PI,0);g.stroke();g.restore();
  }),0,0);
  a2_smoke(g,-36,-176,t,3)}
function drawHouse5(g,t,night){const O={wt:'plaster',sign:'하늘 화실',props:[['pot',-82],['pot',-90,4]],seed:503,chx:40,flowers:['#FF6B8B','#FFD84D','#6FB8FF'],wtrim:'#FFFFFF',door:'#4E8FA8',win:night?1:0};
  blit2(g,aspr('a2h5'+(night?'N':''),250,205,125,190,g=>{const r=mkR(503);
    drawCottage(g,'#F4E6D0','#4E8FA8','#7A5A9A',O);
    // 큰 아틀리에 창
    g.fillStyle='#F4E6D0';g.fillRect(-58,-80,44,62);windowA(g,-36,-50,36,48,{trim:'#FFFFFF',lit:!!night},r);g.fillStyle='#FFFFFF';g.fillRect(-48,-74,1.6,48);g.fillRect(-25,-74,1.6,48);
    if(!night){g.fillStyle='#FFFFFF';g.fillRect(-32,-44,12,14);g.fillStyle='#FFB0C8';g.fillRect(-31,-43,10,6);g.fillStyle='#9CD3F2';g.fillRect(-31,-37,10,6)}
    // 물감 얼룩
    for(const [x,y,c] of[[-52,-12,'#FF6B8B'],[-44,-16,'#FFD84D'],[22,-20,'#6FB8FF'],[50,-14,'#7DD87A'],[56,-24,'#B48CFF'],[-20,-8,'#FFA24A']]){g.fillStyle=c;g.globalAlpha=.85;g.beginPath();g.ellipse(x,y,3,2.2,r()*3,0,7);g.fill();g.beginPath();g.arc(x+3,y+2,1,0,7);g.fill();g.globalAlpha=1}
    // 이젤 (오른쪽)
    g.save();g.translate(96,0);g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,16,4,0,0,7);g.fill();g.strokeStyle='#8A6240';g.lineWidth=3;g.beginPath();g.moveTo(-11,0);g.lineTo(-1,-50);g.moveTo(11,0);g.lineTo(1,-50);g.moveTo(4,0);g.lineTo(0,-30);g.stroke();
      g.fillStyle='#F8F4EA';g.fillRect(-13,-48,26,24);g.save();g.beginPath();g.rect(-11,-46,22,20);g.clip();g.fillStyle='#F6C9A0';g.fillRect(-12,-47,24,22);g.fillStyle='#F2A07A';g.beginPath();g.arc(4,-38,5,0,7);g.fill();g.fillStyle='#6FA8A0';g.beginPath();g.ellipse(-4,-26,14,6,0,0,7);g.fill();g.restore();g.strokeStyle=AOL;g.lineWidth=1.1;g.strokeRect(-13,-48,26,24);g.fillStyle='#7B5333';g.fillRect(-15,-24,30,3);g.restore();
    // 물감통
    for(const [x,c] of[[72,'#FF6B8B'],[80,'#6FB8FF']]){g.fillStyle='#B8BEC6';g.fillRect(x-4,-9,8,9);g.fillStyle=c;g.fillRect(x-4,-9,8,2.4);g.strokeStyle=AOL;g.lineWidth=.9;g.strokeRect(x-4,-9,8,9)}
  }),0,0);
  if(night)a2_win(g,-36,-50,30,30,1)}
function drawHouse6(g,t,night){const O={wt:'stone',ivy:1,sign:'은비 약초방',shut:'#6E8B5A',props:[['pot',-80],['pot',-88,4],['pot',84]],seed:607,chx:-34,flowers:['#9C7CC9','#F2EBDD','#B79CDD'],win:night?1:0};
  blit2(g,aspr('a2h6'+(night?'N':''),260,205,130,190,g=>{const r=mkR(607);
    drawCottage(g,'#D6CDB4','#5E8B4E','#4A5A3A',O);
    // 처마 아래 말린 약초 다발
    for(const [x,c] of[[-57,'#6E9A4E'],[-20,'#9C7CC9'],[20,'#B8A05A'],[57,'#5E8B45']]){g.strokeStyle='#6A5A3A';g.lineWidth=.9;g.beginPath();g.moveTo(x,-75);g.lineTo(x,-70);g.stroke();g.fillStyle='#C9A24A';g.fillRect(x-2.6,-71,5.2,2.4);
      for(let k=0;k<7;k++){g.fillStyle=k%2?c:sh(c,-.15);g.beginPath();g.ellipse(x+(k-3)*1.4,-63+Math.abs(k-3)*.8,1.6,5.4,(k-3)*.12,0,7);g.fill()}}
    // 오른쪽 약초 건조 바구니 선반
    g.save();g.translate(-108,0);g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,18,4,0,0,7);g.fill();g.fillStyle='#7B5333';for(const x of[-14,12])g.fillRect(x,-36,3,36);
      for(const y of[-34,-18]){g.fillStyle='#C9A26A';g.beginPath();g.ellipse(0,y,17,4,0,0,7);g.fill();g.strokeStyle='#8A6A3A';g.lineWidth=1;g.stroke();for(let k=0;k<8;k++){g.fillStyle=['#6E9A4E','#9C7CC9','#B8A05A','#E7A13C'][k%4];g.beginPath();g.ellipse(-12+k*3.4,y-1.6,2,1.4,0,0,7);g.fill()}}g.restore();
    // 절구
    g.save();g.translate(104,0);g.fillStyle='#9C958A';g.beginPath();g.moveTo(-8,-12);g.lineTo(8,-12);g.lineTo(5,0);g.lineTo(-5,0);g.closePath();g.fill();g.fillStyle='#BDB6A8';g.beginPath();g.ellipse(0,-12,8,2.6,0,0,7);g.fill();g.strokeStyle=AOL;g.lineWidth=1;g.stroke();g.fillStyle='#8A6240';g.save();g.rotate(.4);g.fillRect(-1.6,-26,3.2,14);g.restore();g.restore();
  }),0,0)}
function drawHouse7(g,t,night){const O={wt:'plaster',awning:'#2F6B55',sign:'카페 루이',lamp:1,props:[],seed:709,chx:38,flowers:['#F2EBDD','#D9637A','#E7A13C'],door:'#4A3424',win:night?1:0};
  blit2(g,aspr('a2h7'+(night?'N':''),270,205,135,190,g=>{const r=mkR(709);
    drawCottage(g,'#F2E4CC','#8A4A3A','#4A3424',O);
    // 커피잔 돌출 간판
    g.save();g.translate(-70,-74);g.fillStyle='#3E3A3A';g.fillRect(-14,-1,16,2);g.strokeStyle='#3E3A3A';g.lineWidth=.9;g.beginPath();g.moveTo(-12,1);g.lineTo(-12,5);g.moveTo(-2,1);g.lineTo(-2,5);g.stroke();g.fillStyle='#F2EBDD';g.beginPath();g.arc(-7,13,8,0,7);g.fill();g.strokeStyle=AOL;g.lineWidth=1.2;g.stroke();
      g.fillStyle='#6B4527';g.beginPath();g.moveTo(-11,10);g.lineTo(-3,10);g.lineTo(-4,17);g.lineTo(-10,17);g.closePath();g.fill();g.strokeStyle='#6B4527';g.lineWidth=1.2;g.beginPath();g.arc(-3,13,2,-1.3,1.3);g.stroke();g.restore();
    // 메뉴 칠판 (왼쪽)
    g.save();g.translate(-92,0);g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,14,3.5,0,0,7);g.fill();g.strokeStyle='#7B5333';g.lineWidth=2.4;g.beginPath();g.moveTo(-10,0);g.lineTo(-6,-30);g.lineTo(6,-30);g.lineTo(10,0);g.stroke();
      g.fillStyle='#7B5333';g.fillRect(-11,-30,22,24);g.fillStyle='#2E3A34';g.fillRect(-9,-28,18,20);g.fillStyle='#F2EBDD';g.font='6px Jua, sans-serif';g.textAlign='center';g.fillText('MENU',0,-22);g.fillRect(-6,-19,12,.8);g.fillRect(-6,-15,9,.8);g.fillStyle='#E8B0C0';g.fillRect(-6,-12,10,.8);g.restore();
    // 테라스 테이블 + 파라솔 (오른쪽)
    g.save();g.translate(106,0);g.fillStyle='rgba(40,25,10,.25)';g.beginPath();g.ellipse(0,0,24,5,0,0,7);g.fill();g.fillStyle='#5A5A60';g.fillRect(-1,-60,2,60);
      for(const s of[-1,1]){g.strokeStyle='#3E4A5A';g.lineWidth=1.6;g.beginPath();g.moveTo(s*16,0);g.lineTo(s*16,-12);g.lineTo(s*19,-24);g.moveTo(s*10,0);g.lineTo(s*10,-12);g.stroke();g.fillStyle='#A8784C';g.fillRect(s>0?9:-19,-13,10,2.4)}
      g.strokeStyle='#3E4A5A';g.lineWidth=1.6;g.beginPath();g.moveTo(-5,0);g.lineTo(0,-4);g.lineTo(5,0);g.stroke();g.fillStyle='#EFE6D2';g.beginPath();g.ellipse(0,-17,12,3,0,0,7);g.fill();g.strokeStyle=AOL;g.lineWidth=1;g.stroke();
      g.fillStyle='#FFFFFF';g.fillRect(-6,-23,5,5);g.fillStyle='#F2EBDD';g.fillRect(2,-21,6,3);
      for(let i=0;i<6;i++){g.fillStyle=i%2?'#EFE3C8':'#2F6B55';g.beginPath();g.moveTo(0,-68);g.lineTo(-26+i*8.7,-54);g.lineTo(-26+(i+1)*8.7,-54);g.closePath();g.fill()}g.strokeStyle=AOL;g.lineWidth=1;g.beginPath();g.moveTo(-26,-54);g.lineTo(0,-68);g.lineTo(26,-54);g.closePath();g.stroke();g.restore();
    prop(g,'pot',72,2,r);
  }),0,0);
  g.save();g.lineWidth=1.2;g.strokeStyle='rgba(255,255,255,.7)';for(let i=0;i<2;i++){const p=(t*.5+i*.5)%1;g.globalAlpha=1-p;g.beginPath();g.moveTo(102+i*2,-24-p*10);g.quadraticCurveTo(104+i*2+Math.sin(t*3)*2,-28-p*10,102+i*2,-32-p*10);g.stroke()}g.restore()}
function drawDock(g,t){
  blit2(g,aspr('a2dock',160,180,80,90,g=>{const r=mkR(811);
    g.fillStyle='rgba(30,50,60,.18)';g.beginPath();g.ellipse(0,64,58,9,0,0,7);g.fill();
    // 말뚝 (물속)
    for(const [x,y] of[[-20,10],[20,10],[-20,40],[20,40],[-48,64],[48,64],[-48,46],[48,46]]){g.fillStyle='#5E4028';g.fillRect(x-3.5,y-4,7,16);g.fillStyle='#7B5333';g.fillRect(x-3.5,y-4,2,16);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(x-3.5,y-4,7,16)}
    // 통로 판자 (남쪽으로)
    for(let y=-50,i=0;y<40;y+=7,i++){g.fillStyle=sh('#B08458',(r()-.5)*.18);g.fillRect(-22,y,44,6.4);g.fillStyle='rgba(60,35,15,.35)';g.fillRect(-22,y+6.4,44,.8);g.fillStyle='#4C4540';g.fillRect(-18,y+2.6,1.4,1.4);g.fillRect(16.6,y+2.6,1.4,1.4)}
    // 끝 플랫폼
    for(let x=-52,i=0;x<52;x+=8,i++){g.fillStyle=sh('#A8784C',(r()-.5)*.18);g.fillRect(x,40,7.4,22);g.fillStyle='rgba(60,35,15,.35)';g.fillRect(x+7.4,40,.8,22)}
    g.fillStyle='#7B5333';g.fillRect(-52,60,104,4);g.strokeStyle=AOL;g.lineWidth=1.4;g.strokeRect(-52,40,104,24);g.beginPath();g.moveTo(-22,-50);g.lineTo(-22,40);g.moveTo(22,-50);g.lineTo(22,40);g.stroke();
    // 난간 기둥 + 밧줄
    for(const [x,y] of[[-22,-48],[22,-48],[-22,10],[22,10],[-52,42],[52,42]]){g.fillStyle='#6E4A2E';g.fillRect(x-2.6,y-14,5.2,14);g.fillStyle='#8A6240';g.fillRect(x-2.6,y-16,5.2,3);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(x-2.6,y-16,5.2,16)}
    g.strokeStyle='#C9A878';g.lineWidth=1.6;for(const s of[-1,1]){g.beginPath();g.moveTo(s*22,-58);g.quadraticCurveTo(s*22,-30,s*22,0);g.stroke()}
    // 양동이 · 상자 · 간판
    g.save();g.translate(-36,54);g.fillStyle='#7A8A96';g.beginPath();g.moveTo(-7,-12);g.lineTo(7,-12);g.lineTo(5,0);g.lineTo(-5,0);g.closePath();g.fill();g.fillStyle='#5A9AC0';g.beginPath();g.ellipse(0,-12,7,2,0,0,7);g.fill();g.fillStyle='#B8A05A';g.beginPath();g.ellipse(-1,-13,3,1.2,.3,0,7);g.fill();g.strokeStyle=AOL;g.lineWidth=1;g.beginPath();g.moveTo(-7,-12);g.lineTo(7,-12);g.lineTo(5,0);g.lineTo(-5,0);g.closePath();g.stroke();g.restore();
    prop(g,'crate',38,56,r);
    g.fillStyle='#6E4A2E';g.fillRect(-34,-62,3,22);woodSign(g,-32,-68,'낚시터',{fs:10,h:14,bg:'#D8B07C'});
  }),0,0);
  // 물결 (말뚝 주변)
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;for(const [x,y] of[[-20,22],[20,22],[-48,76],[48,76]]){const p=(t*.6+x*.01)%1;g.globalAlpha=1-p;g.beginPath();g.ellipse(x,y,5+p*8,1.6+p*2,0,0,7);g.stroke()}g.globalAlpha=1;
  // 낚싯대 + 찌
  const bob=Math.sin(t*2.4)*1.6;g.save();g.translate(14,58);g.rotate(-.55);g.fillStyle='#8A6A42';g.fillRect(-1.2,-50,2.4,50);g.fillStyle='#4C4540';g.fillRect(-2,-12,4,6);g.restore();
  const tx=14+Math.sin(.55)*50,ty=58-Math.cos(.55)*50;g.strokeStyle='rgba(240,240,240,.85)';g.lineWidth=.7;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo(tx+10,ty+20,44,92+bob);g.stroke();
  g.fillStyle='#E8433A';g.beginPath();g.arc(44,90+bob,2.6,Math.PI,0);g.fill();g.fillStyle='#FFFFFF';g.beginPath();g.arc(44,90+bob,2.6,0,Math.PI);g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(44,93,6+Math.abs(bob),1.6,0,0,7);g.stroke()}
function drawBalloonStation(g,t){
  blit2(g,aspr('a2bln',180,120,90,108,g=>{const r=mkR(911);
    g.fillStyle='rgba(40,28,12,.22)';g.beginPath();g.ellipse(0,2,76,12,0,0,7);g.fill();
    // 기둥 + 가새
    for(const x of[-52,-18,18,52]){g.fillStyle='#6E4A2E';g.fillRect(x-3,-48,6,48);g.fillStyle='#8A6240';g.fillRect(x-3,-48,2,48);g.strokeStyle=AOL;g.lineWidth=1;g.strokeRect(x-3,-48,6,48)}
    g.strokeStyle='#7B5333';g.lineWidth=3;g.beginPath();g.moveTo(-52,-8);g.lineTo(-18,-40);g.moveTo(-18,-8);g.lineTo(-52,-40);g.moveTo(52,-8);g.lineTo(18,-40);g.moveTo(18,-8);g.lineTo(52,-40);g.stroke();
    // 데크
    g.save();g.beginPath();g.rect(-62,-58,124,10);g.clip();clapboard(g,-62,-58,124,10,'#A8784C',r);g.restore();g.strokeStyle=AOL;g.lineWidth=1.4;g.strokeRect(-62,-58,124,10);
    g.fillStyle='#8A6240';g.fillRect(-62,-60,124,3);
    // 난간
    g.strokeStyle='#6E4A2E';g.lineWidth=2;g.beginPath();g.moveTo(-62,-76);g.lineTo(-20,-76);g.moveTo(20,-76);g.lineTo(62,-76);g.stroke();for(let x=-60;x<=60;x+=8){if(Math.abs(x)<20)continue;g.lineWidth=1.4;g.beginPath();g.moveTo(x,-60);g.lineTo(x,-76);g.stroke()}
    // 계단
    for(let i=0;i<6;i++){const x=64+i*6,y=-54+i*9;g.fillStyle=sh('#A8784C',-i*.02);g.fillRect(x,y,12,3.4);g.strokeStyle=AOL;g.lineWidth=.8;g.strokeRect(x,y,12,3.4)}g.strokeStyle='#6E4A2E';g.lineWidth=2.4;g.beginPath();g.moveTo(62,-58);g.lineTo(96,0);g.stroke();
    // 우편 자루 · 깃발
    prop(g,'sack',-40,-58,r);prop(g,'sack',-32,-56,r);prop(g,'crate',34,-58,r);
    g.fillStyle='#4C4540';g.fillRect(-61,-98,2,38);g.fillStyle='#E8433A';g.beginPath();g.moveTo(-59,-98);g.lineTo(-44,-94);g.lineTo(-59,-90);g.fill();
    woodSign(g,0,-30,'하늘 우편',{fs:10,h:14,bg:'#D8B07C'});
    // 계류 말뚝
    for(const x of[-74,74]){g.fillStyle='#5E4028';g.fillRect(x-3,-12,6,12);g.fillStyle='#8A8480';g.fillRect(x-4,-10,8,2)}
  }),0,0);
  const bob=Math.sin(t*1.1)*5,sx=Math.sin(t*.7)*2,bx=sx,by=-90+bob;
  g.strokeStyle='rgba(110,80,50,.8)';g.lineWidth=1.2;for(const [ax,ay,s] of[[-74,-10,-1],[74,-10,1],[-20,-60,-1],[20,-60,1]]){g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo((ax+bx)/2,(ay+by)/2+14,bx+s*10,by);g.stroke()}
  blit2(g,aspr('a2blnB',120,150,60,144,g=>{
    g.strokeStyle='#6E4A2E';g.lineWidth=1.2;for(const [a,b] of[[-10,-24],[10,24],[-4,-9],[4,9]]){g.beginPath();g.moveTo(a,-16);g.lineTo(b,-44);g.stroke()}
    g.fillStyle='#4C4540';g.fillRect(-5,-24,10,6);g.fillStyle='#FFB020';g.beginPath();g.moveTo(-3,-24);g.quadraticCurveTo(0,-32,3,-24);g.fill();
    const bk=new Path2D();bk.roundRect(-12,-16,24,16,3);g.save();g.clip(bk);vplanks(g,-12,-16,24,16,'#B98A52',mkR(3),4);g.strokeStyle='rgba(90,60,30,.5)';g.lineWidth=1;for(const y of[-11,-6])g.strokeRect(-12,y,24,.1);g.restore();g.fillStyle='#8A6240';g.fillRect(-13,-17,26,3);g.strokeStyle=AOL;g.lineWidth=1.4;g.stroke(bk);
    g.fillStyle='#E8D4A8';g.fillRect(-8,-21,6,5);g.fillStyle='#C24A3A';g.fillRect(-6,-20,2,3);
    const env=PP('M -24 -46 Q -50 -70 -50 -96 Q -50 -138 0 -140 Q 50 -138 50 -96 Q 50 -70 24 -46 Z');g.save();g.clip(env);
    const cols=['#E8533A','#FFD84D','#4E8FD0','#F2EBDD','#7DC985','#FF8FB8'];for(let i=0;i<8;i++){const x0=-56+i*14;g.fillStyle=cols[i%6];g.beginPath();g.moveTo(0,-142);g.quadraticCurveTo(x0*1.5,-100,x0*.5,-44);g.lineTo((x0+14)*.5,-44);g.quadraticCurveTo((x0+14)*1.5,-100,0,-142);g.fill()}
    g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-60,-88,120,3);g.fillStyle='rgba(0,0,0,.08)';for(const y of[-120,-104,-72])g.fillRect(-60,y,120,1.2);
    const sg=g.createLinearGradient(-50,0,50,0);sg.addColorStop(0,'rgba(255,255,255,.25)');sg.addColorStop(.35,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(30,20,40,.28)');g.fillStyle=sg;g.fillRect(-52,-142,104,100);g.restore();
    g.strokeStyle=AOL;g.lineWidth=1.8;g.stroke(env);g.fillStyle='#8A6240';g.beginPath();g.roundRect(-24,-48,48,4,2);g.fill();g.strokeStyle=AOL;g.lineWidth=1;g.stroke();
    g.fillStyle='#FFF6E2';g.beginPath();g.roundRect(-14,-98,28,18,3);g.fill();g.strokeStyle='#C24A3A';g.lineWidth=1.2;g.stroke();g.beginPath();g.moveTo(-14,-98);g.lineTo(0,-88);g.lineTo(14,-98);g.stroke();g.fillStyle='#E8533A';g.beginPath();g.arc(0,-88,2.4,0,7);g.fill();
  }),bx,by)}

/* =========================== 주민 =========================== */
function drawPerson2(g,o,p={}){
  const OL='#5E3A1E',t=p.t||0,st=o.style;g.save();g.translate(0,-(p.bob||0));g.scale(p.flip||1,1);
  const leg=p.walk?Math.sin(t*10)*3:0;
  const S=[];
  if(st==='long')S.push([PP('M -16 -60 Q -19 -40 -17 -26 Q -12 -23 -8 -27 L 8 -27 Q 12 -23 17 -26 Q 19 -40 16 -60 Z'),o.hair]);
  if(st==='beret')S.push([PP('M -16.5 -58 Q -18 -46 -15 -42 Q -9 -40 -6 -44 L 6 -44 Q 9 -40 15 -42 Q 18 -46 16.5 -58 Z'),o.hair]);
  S.push([RR(-8+leg*.3,-16,6.5,16,3),o.pants],[RR(1.5-leg*.3,-16,6.5,16,3),o.pants]);
  const body=st==='bun'?PP('M -11 -42 Q -18 -14 -16 -12 L 16 -12 Q 18 -14 11 -42 Q 0 -46 -11 -42 Z'):PP('M -12 -42 Q -14 -26 -12 -14 L 12 -14 Q 14 -26 12 -42 Q 0 -46 -12 -42 Z');
  S.push([body,o.shirt]);
  const arm=a=>xf(E(0,8,4.5,9),0,0,a);
  const aL=p.cheer?150:10+(p.walk?Math.sin(t*10)*14:0),aR=p.cheer?-150:-10-(p.walk?Math.sin(t*10)*14:0);
  S.push([xf(arm(0),-12,-39,aL),o.shirt]);S.push([xf(arm(0),12,-39,aR),o.shirt]);
  S.push([E(0,-56,15,14.5),o.skin]);
  if(st==='bun'){S.push([E(0,-62,15.5,11),o.hair]);S.push([E(0,-75,6.5,6),o.hair])}
  if(st==='cap'||st==='barista')S.push([E(0,-61,15.5,10),o.hair]);
  if(st==='chef'){S.push([E(0,-61,15.5,10),o.hair]);S.push([RR(-11,-84,22,18,6),'#FFFFFF']);S.push([E(0,-86,14,8),'#FFFFFF'])}
  if(st==='fisher'){S.push([E(0,-61,15.5,9.5),o.hair]);S.push([PP('M -14 -54 Q -16 -38 0 -35 Q 16 -38 14 -54 Q 8 -47 0 -47 Q -8 -47 -14 -54 Z'),o.hair]);S.push([E(0,-66,20,5.2),'#7A8A5A']);S.push([PP('M -12 -66 Q -12 -80 0 -80 Q 12 -80 12 -66 Z'),'#8A9A66'])}
  if(st==='long'||st==='beret')S.push([E(0,-62,15.8,10.4),o.hair]);
  if(st==='beret')S.push([E(-2,-70,15,5.6,-.18),'#D8433A']);
  sil(g,S,OL,2.4);
  if(st==='chef')fs(g,RR(-9,-38,18,24,4),'#FFF6E2');
  if(st==='barista'){fs(g,PP('M -9 -36 L 9 -36 L 10 -14 L -10 -14 Z'),'#3A2A22');g.strokeStyle='#3A2A22';g.lineWidth=1.6;g.beginPath();g.moveTo(-8,-36);g.lineTo(-5,-43);g.moveTo(8,-36);g.lineTo(5,-43);g.stroke();fs(g,RR(-4,-26,8,5,1.5),'#5A4436');g.fillStyle='#E8D4A8';g.fill(E(0,-31,1.6,1.6));
    fs(g,PP('M -4 -43 L 0 -41 L 4 -43 L 4 -39 L 0 -41 L -4 -39 Z'),'#C24A3A')}
  if(st==='cap'){fs(g,PP('M -15 -62 Q 0 -78 15 -62 Z'),'#E8534A',OL,2);fs(g,E(8,-61,10,3),'#E8534A',OL,1.6)}
  if(st==='fisher'){fs(g,RR(-12,-70,24,3.4,1.5),'#5E6E44');for(const [x,y,c] of[[8,-74,'#E8433A'],[5,-76,'#FFD84D']]){g.strokeStyle=c;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y-3);g.stroke()}}
  if(st==='beret'){fs(g,RR(-3.5,-79,3,4,1.2),'#D8433A',OL,1.4);g.fillStyle='rgba(255,255,255,.3)';g.fill(E(-6,-72,6,1.6,-.18))}
  if(st!=='fisher'&&st!=='beret')fs(g,PP('M -14 -58 Q 0 -70 14 -58 Q 8 -64 0 -64 Q -8 -64 -14 -58 Z'),o.hair);
  if(st==='beret')fs(g,PP('M -15 -57 Q -10 -64 0 -63 Q 10 -64 15 -57 Q 9 -60 4 -59 L 0 -55 L -3 -59 Q -9 -60 -15 -57 Z'),o.hair);
  g.fillStyle='#2B2B3A';g.fill(E(-5,-54,1.8,2.2));g.fill(E(5,-54,1.8,2.2));
  if(st==='fisher'){fs(g,PP('M -7 -48 Q -3 -51 0 -49 Q 3 -51 7 -48 Q 3 -46 0 -47.6 Q -3 -46 -7 -48 Z'),sh(o.hair,-.12));g.strokeStyle='rgba(120,120,130,.6)';g.lineWidth=1;g.beginPath();g.moveTo(-7,-59);g.lineTo(-3,-58);g.moveTo(3,-58);g.lineTo(7,-59);g.stroke()}
  else{g.strokeStyle='#C26A3E';g.lineWidth=1.4;g.beginPath();g.arc(0,-50,2.4,.15*Math.PI,.85*Math.PI);g.stroke()}
  if(st==='long'){g.strokeStyle='#5E3A1E';g.lineWidth=1.3;g.fillStyle='rgba(220,240,255,.25)';for(const x of[-5,5]){g.beginPath();g.arc(x,-54,4.2,0,7);g.fill();g.stroke()}g.beginPath();g.moveTo(-.8,-54.5);g.quadraticCurveTo(0,-55.6,.8,-54.5);g.stroke();g.beginPath();g.moveTo(-9.2,-55);g.lineTo(-13.5,-57);g.moveTo(9.2,-55);g.lineTo(13.5,-57);g.stroke()}
  g.fillStyle='rgba(255,143,170,.45)';g.fill(E(-9,-50,3,1.6));g.fill(E(9,-50,3,1.6));
  g.restore();
}
