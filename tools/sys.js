/* ===================================================================
   시스템: 설정 · 오디오 · 타이틀 · 업적 · 토스트 · 오프라인 보상
=================================================================== */
const VERSION='1.10.0';
const SET=(()=>{const d={bgm:55,sfx:80,q:'high'};try{return Object.assign(d,JSON.parse(localStorage.getItem('mallang-settings')||'{}'))}catch(e){return d}})();
const saveSet=()=>{try{localStorage.setItem('mallang-settings',JSON.stringify(SET))}catch(e){}};
let PAUSED=true,TITLE=true,AWAY=null;
const NATIVE=window.native||null; // Electron(스팀) 프리로드가 넣어 주는 브리지

/* ---------- 오디오 ---------- */
let SFXG=null,BGMG=null,bgmT=0,bgmStep=0,bgmTimer=null,rainSrc=null;
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();SFXG=AC.createGain();SFXG.connect(AC.destination);BGMG=AC.createGain();BGMG.connect(AC.destination);applyVol();startBGM()}catch(e){}}
function applyVol(){if(SFXG)SFXG.gain.value=SET.sfx/100*1.4;if(BGMG)BGMG.gain.value=SET.bgm/100*.55}
function note(f,t,d,type,v){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(BGMG);o.start(t);o.stop(t+d+.05)}
const mf=n=>440*Math.pow(2,(n-69)/12);
const PROG=[[60,64,67,72],[57,60,64,69],[65,69,72,77],[67,71,74,79],[60,64,67,72],[57,60,64,69],[62,65,69,74],[67,71,74,77]];
const MELO=(()=>{let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;const out=[];const pent=[72,74,76,79,81,84,86];let idx=2;
  for(let b=0;b<8;b++){const ch=PROG[b];for(let p=0;p<16;p++){if((p%2===1&&r()<.72)||r()<.14){out.push(null);continue}idx=Math.max(0,Math.min(6,idx+Math.floor(r()*3)-1));let n=pent[idx];if(p%8===0)n=ch[1+Math.floor(r()*3)]+12;out.push(n)}}return out})();
function startBGM(){if(bgmTimer)return;bgmT=AC.currentTime+.15;bgmTimer=setInterval(schedBGM,90)}
function schedBGM(){if(!AC||document.hidden||!BGMG)return;const beat=60/100/2;
  while(bgmT<AC.currentTime+.35){const st=bgmStep,bar=Math.floor(st/16)%8,ch=PROG[bar],pos=st%16;const night=!TITLE&&typeof dayInfo==='function'&&G&&dayInfo().night>.5;
    if(SET.bgm>0){
      if(pos%8===0)note(mf(ch[0]-24),bgmT,beat*7.5,'triangle',.16);
      if(pos%8===4)note(mf(ch[2]-24),bgmT,beat*3.5,'triangle',.1);
      if(pos%2===0)note(mf(ch[(pos/2|0)%4]-12),bgmT,beat*1.8,'sine',night?.03:.045);
      const m=MELO[bar*16+pos];if(m!=null)note(mf(m-(night?12:0)),bgmT,beat*(night?3.2:1.7),night?'sine':'square',night?.05:.022);
      if(!night&&pos%4===2)note(2400+Math.random()*400,bgmT,.03,'square',.006)}
    bgmT+=beat;bgmStep++}}
function rainAudio(on){if(!AC||!SFXG)return;if(on&&!rainSrc){const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l}rainSrc=AC.createBufferSource();rainSrc.buffer=b;rainSrc.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1600;const gg=AC.createGain();gg.gain.value=.09;rainSrc.connect(f).connect(gg).connect(SFXG);rainSrc.start()}else if(!on&&rainSrc){try{rainSrc.stop()}catch(e){}rainSrc=null}}
function sfx(k){
  if(k==='open')beep(660,.05,'triangle',.022,880);
  else if(k==='up'){beep(660,.08,'triangle',.05);setTimeout(()=>beep(990,.1,'triangle',.05),80);setTimeout(()=>beep(1320,.16,'triangle',.05),160)}
  else if(k==='fail')beep(300,.25,'sawtooth',.03,150);
  else if(k==='coin'){beep(990,.08,'square',.03);setTimeout(()=>beep(1320,.12,'square',.03),90)}
  else if(k==='equip'){beep(520,.06,'square',.03);setTimeout(()=>beep(780,.1,'square',.03),70)}
  else if(k==='ach')[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.2,'triangle',.05),i*110));
  else if(k==='ssr')[784,988,1175,1568,1976].forEach((f,i)=>setTimeout(()=>beep(f,.3,'triangle',.06),i*90));
}
function toggleFS(){try{if(NATIVE&&NATIVE.toggleFullscreen)return NATIVE.toggleFullscreen();if(!document.fullscreenElement)document.documentElement.requestFullscreen();else document.exitFullscreen()}catch(e){}}

/* ---------- 업적 (스팀 업적 ID와 같은 이름) ---------- */
const ACH=[
 {id:'harv1',ic:'carrot',n:'첫 수확',d:'작물을 처음 수확해요',r:1,c:()=>(G.cnt.harv||0)>=1},
 {id:'harv100',ic:'shopping-basket',n:'풍년이다!',d:'작물 100개 수확',r:3,c:()=>(G.cnt.harv||0)>=100},
 {id:'harv1000',ic:'wheat',n:'말랑 대농장',d:'작물 1,000개 수확',r:10,c:()=>(G.cnt.harv||0)>=1000},
 {id:'quest10',ic:'mail',n:'믿음직한 우편부',d:'사연 10개 해결',r:3,c:()=>(G.cnt.quest||0)>=10},
 {id:'quest50',ic:'hand-heart',n:'마을의 영웅',d:'사연 50개 해결',r:10,c:()=>(G.cnt.quest||0)>=50},
 {id:'lv5',ic:'star',n:'초보 농부 졸업',d:'농장 레벨 5 달성',r:3,c:()=>G.lv>=5},
 {id:'lv10',ic:'sparkle',n:'베테랑 농부',d:'농장 레벨 10 달성',r:10,c:()=>G.lv>=10},
 {id:'pull1',ic:'gift',n:'두근두근 캡슐',d:'캡슐 뽑기를 처음 해요',r:1,c:()=>(G.cnt.pulls||0)>=1},
 {id:'bots8',ic:'bot',n:'북적북적 농장',d:'로봇 8대 모으기',r:5,c:()=>Object.keys(G.bots).length>=8},
 {id:'botsAll',ic:'crown',n:'말랑 도감 완성',d:'로봇 14대 모두 모으기',r:20,c:()=>Object.keys(G.bots).length>=ORDER.length},
 {id:'ssr',ic:'rainbow',n:'전설과의 만남',d:'SSR 로봇 만나기',r:5,c:()=>ORDER.some(k=>CH[k].r==='SSR'&&G.bots[k])},
 {id:'star5',ic:'sparkles',n:'완전 각성',d:'로봇 하나를 ★5로 각성',r:10,c:()=>Object.values(G.bots).some(b=>b.star>=5)},
 {id:'blv30',ic:'dumbbell',n:'단련의 결실',d:'로봇 하나를 Lv 30으로',r:5,c:()=>Object.values(G.bots).some(b=>b.lv>=30)},
 {id:'alloc',ic:'chart-column',n:'나만의 육성',d:'능력치 포인트를 처음 배분해요',r:1,c:()=>Object.values(G.bots).some(b=>b.alloc.some(v=>v>0))},
 {id:'equip',ic:'gem',n:'멋쟁이 로봇',d:'장비를 처음 장착해요',r:1,c:()=>Object.values(G.bots).some(b=>b.eq.hat||b.eq.tool||b.eq.back)},
 {id:'enh5',ic:'hammer',n:'강화 입문',d:'장비를 +5까지 강화',r:3,c:()=>(G.cnt.enh||0)>=5},
 {id:'enh10',ic:'wand-sparkles',n:'장인의 손길',d:'장비를 +10까지 강화',r:10,c:()=>(G.cnt.enh||0)>=10},
 {id:'rich',ic:'coins',n:'부자 농장',d:'코인 10,000 모으기',r:5,c:()=>G.coins>=10000},
 {id:'build',ic:'house-plus',n:'마을 완성',d:'모든 건물 짓기',r:10,c:()=>BUILDS.every(b=>G.built[b.id])},
 {id:'rain',ic:'cloud-rain',n:'비 오는 날의 농장',d:'비 오는 날을 맞이해요',r:1,c:()=>G.rain>0}];
function checkAch(){if(TITLE)return;for(const a of ACH){if(G.ach[a.id])continue;let ok=false;try{ok=a.c()}catch(e){}
  if(ok){G.ach[a.id]=Date.now();G.tix+=a.r;toast(a.ic,`업적 달성 · ${a.n}`,`${a.d} · 🎫+${a.r}`);sfx('ach');try{NATIVE&&NATIVE.achieve&&NATIVE.achieve(a.id)}catch(e){}bump()}}}
function toast(ic,t,sub){const rv=document.getElementById('reveal');if(rv&&rv.classList.contains('on')){setTimeout(()=>toast(ic,t,sub),600);return}const box=document.getElementById('toasts');while(box.children.length>=2)box.firstChild.remove();const el=document.createElement('div');el.className='toast glass';el.innerHTML=`<div class="ti">${LI[ic]?I(ic):ic}</div><div>${t}<small>${sub||''}</small></div>`;document.getElementById('toasts').appendChild(el);setTimeout(()=>el.remove(),3300)}

/* ---------- 타이틀 ---------- */
function showTitle(){TITLE=true;PAUSED=true;const T0=document.getElementById('title');T0.classList.remove('hide');
  const has=!!localStorage.getItem(SAVEKEY)&&(G.day>1||G.lv>1||G.cnt.harv>0);
  document.getElementById('tver').textContent=`v${VERSION}${NATIVE?' · Steam':''}`;
  document.getElementById('tbtns').innerHTML=`${has?`<button class="btn gold" id="tcont">${I('play')}이어하기<small>Lv ${G.lv} · ${G.day}일차</small></button>`:''}<button class="btn ${has?'gl':'gold'}" id="tnew">${I(has?'plus':'play')}${has?'새 게임':'게임 시작'}</button><div class="row"><button class="btn gl" id="tset">${I('settings')}설정</button><button class="btn gl" id="tcred">${I('heart')}만든 사람</button></div>${NATIVE&&NATIVE.quit?`<button class="btn gl" id="tquit">${I('log-out')}게임 종료</button>`:''}`;
  const c=document.getElementById('tcont');if(c)c.onclick=()=>{initAudio();hideTitle()};
  document.getElementById('tnew').onclick=()=>{initAudio();if(has){ask({t:'새 게임을 시작할까요?',d:`지금 저장된 농장(Lv ${G.lv} · ${G.day}일차)이 모두 지워져요.<br>되돌릴 수 없어요.`,ok:'새로 시작',danger:1},()=>{RESET=true;localStorage.removeItem(SAVEKEY);localStorage.setItem('mallang-autostart','1');location.reload()});return}hideTitle()};
  document.getElementById('tset').onclick=()=>{initAudio();openModal('settings')};
  document.getElementById('tcred').onclick=()=>{initAudio();openModal('credits')};
  const q=document.getElementById('tquit');if(q)q.onclick=()=>NATIVE.quit();
}
function hideTitle(){TITLE=false;PAUSED=false;document.getElementById('title').classList.add('hide');
  const away=Math.min(8*3600,(Date.now()-LAST)/1000);
  if(G.cnt.harv>0&&away>=180){const nb=Object.keys(G.bots).length;const coins=Math.round(away/60*(1.5+nb*1.2)*(1+G.lv*.12));const gear=Math.floor(away/900);G.coins+=coins;G.gear+=gear;AWAY={sec:away,coins,gear};setTimeout(()=>openModal('away'),350)}
  else if(G.tut===0&&G.lv===1)setTimeout(()=>banner('🌱 말랑 우편부 농장에 어서 와요!','밭을 눌러 씨앗을 심고, 🎁 캡슐 뽑기로 로봇 친구를 모아요',3.8),300);
  bump();save()}
function drawTitle(t){const c=document.getElementById('tcv');const W=innerWidth,H=innerHeight;const d=Math.min(devicePixelRatio||1,2);
  if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
  const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const sky=g.createLinearGradient(0,0,0,H*.66);sky.addColorStop(0,'#7CC6FF');sky.addColorStop(1,'#E2F5FF');g.fillStyle=sky;g.fillRect(0,0,W,H);
  // 해 + 빛줄기
  const sx=W*.82,sy=H*.16;g.save();g.translate(sx,sy);g.rotate(t*.08);g.fillStyle='rgba(255,240,180,.35)';for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,0);g.lineTo(-18,-W);g.lineTo(18,-W);g.fill()}g.restore();
  g.fillStyle='#FFE58A';g.beginPath();g.arc(sx,sy,44,0,7);g.fill();g.fillStyle='#FFF6C8';g.beginPath();g.arc(sx-10,sy-10,24,0,7);g.fill();
  // 구름
  for(let i=0;i<6;i++){const sp=10+i*4,x=((t*sp+i*W*.37)%(W+340))-170,y=H*.08+(i%3)*H*.09;g.fillStyle='rgba(255,255,255,.92)';for(const [dx,dy,r] of[[0,0,34],[30,-14,30],[60,0,28],[-28,6,24],[30,8,30]]){g.beginPath();g.arc(x+dx,y+dy,r,0,7);g.fill()}}
  // 언덕
  const hill=(y0,amp,col,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,y0-Math.sin(x*.006+ph)*amp-Math.sin(x*.017+ph*2)*amp*.3);g.lineTo(W,H);g.fill()};
  hill(H*.62,26,'#9FD884',1);hill(H*.68,18,'#8CCB6C',3);
  g.fillStyle='#A8DB8A';g.fillRect(0,H*.72,W,H);
  // 길
  g.fillStyle='#EBD5A8';g.beginPath();g.ellipse(W/2,H*.93,W*.75,H*.07,0,0,7);g.fill();
  // 나무
  if(TREESPR.length)for(let i=0;i<9;i++){const x=(i+.5)*W/9+Math.sin(i*3)*30,y=H*.7+(i%2)*10;g.drawImage(TREESPR[i%TREESPR.length].c,x-45*.8,y-128*.8,90*.8,140*.8)}
  // 로봇 행진
  const n=ORDER.length,gap=Math.max(70,Math.min(120,W/7)),loopW=n*gap,sc=Math.min(1,Math.max(.62,W/1100));
  for(let i=0;i<n;i++){const k=ORDER[i];const x=((t*38+i*gap)%loopW)-gap+(W-loopW)/2+gap/2;const xx=((x%loopW)+loopW)%loopW-(loopW-W)/2;const y=H*.95;const ph=i*1.3;
    const hop=Math.abs(Math.sin(t*6+ph));g.save();g.translate(xx,y);g.fillStyle='rgba(50,80,40,.22)';g.beginPath();g.ellipse(0,0,24*sc,7*sc,0,0,7);g.fill();g.scale(sc*.85,sc*.85);
    drawRobot(g,k,{t:t+ph,face:((t+ph)%5)<.2?'blink':(i%3===0?'happy':'n'),bob:hop*10+(k==='d'?14+Math.sin(t*3)*4:0),ear:Math.sin(t*8+ph),a1:.35+Math.sin(t*6+ph)*.4,a2:-.35-Math.sin(t*6+ph)*.4,look:2,flip:1,moving:true});g.restore()}
  // 반짝이
  g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<18;i++){const x=(i*0.618*W*3)%W,y=(i*0.414*H*2)%(H*.6),a=Math.sin(t*2+i)*.5+.5;g.globalAlpha=a;g.beginPath();g.arc(x,y,2+a*1.5,0,7);g.fill()}g.globalAlpha=1;
}

/* ---------- 확인 창 (브라우저 confirm 대신) ---------- */
function ask(o,cb){const A=document.getElementById('ask');A.innerHTML=`<div class="abox"><div class="aic"${o.danger?'':' style="background:#EEF1FF;color:var(--navy)"'}>${I(o.ic||(o.danger?'triangle-alert':'circle-help'))}</div><h3>${o.t}</h3><p>${o.d||''}</p><div class="row"><button class="btn gray" id="ano">${o.no||'취소'}</button><button class="btn ${o.danger?'pink':'gold'}" id="ayes">${o.ok||'확인'}</button></div></div>`;A.classList.add('on');
  const close=()=>A.classList.remove('on');document.getElementById('ano').onclick=close;document.getElementById('ayes').onclick=()=>{close();cb()};A.onclick=e=>{if(e.target===A)close()}}
document.getElementById('achbtn').onclick=()=>openModal('ach');document.getElementById('setbtn').onclick=()=>openModal('settings');
