/* ===================================================================
   v5 "사계절 마을" 시스템: 계절 · 축제 · 공방(가공) · 주문 · 낚시 · 도감 · 주민 이벤트 · 스토리 · 업적
   (data2.js 다음, content.js 뒤에 붙음 · 그림은 art2.js)
=================================================================== */
G.goods=G.goods||{};G.mach=G.mach||{};G.orders=G.orders||[];G.ordWait=G.ordWait||[];G.fishLog=G.fishLog||{};G.rod=G.rod||0;G.letters=G.letters||0;
G.heartEv=G.heartEv||{};G.dexR=G.dexR||{};G.decoSeen=G.decoSeen||{};G.fest=G.fest||{};G.festOrd=G.festOrd||null;G.skyDay=G.skyDay||0;G.d2=G.d2||G.day;

/* ---------- 데이터 합치기 ---------- */
CROPS2.forEach(c=>{if(!CB[c.id]){CROPS.push(c);CB[c.id]=c}CROP_SEASON[c.id]=c.se});
CROPS.sort((a,b)=>a.lv-b.lv);
CROPS.forEach(c=>{if(!G.mult[c.id])G.mult[c.id]=1});
BUILDS2.forEach(b=>{if(!BB[b.id]){BUILDS.push(b);BB[b.id]=b}});
Object.assign(BICON,{workshop:'cooking-pot',house4:'fish',dock:'anchor',house5:'palette',house6:'leaf',house7:'coffee',balloon:'send'});
Object.assign(RES,RES2);Object.assign(RLINE,RLINE2);
DECO2.forEach(d=>{if(!DECO_B[d.id]){if(d.src){d.lv=d.lv||1;d.c=0}DECO.push(d);DECO_B[d.id]=d}});
/* 기존 주민도 가공품 · 물고기를 부탁 */
RES.gran.give.push(['carrotjuice',1,'당근 주스 한 병이면 하루가 든든하지'],['grilledfish',1,'생선구이가 먹고 싶구나'],['kimchi',1,'김장철인데 손이 모자라네']);
RES.kid.give.push(['smoothie',1,'딸기 스무디 먹고 싶어요!'],['crab',1,'민물게 키워 보고 싶어요!'],['potato',3,'감자 캐기 체험 숙제예요']);
RES.baker.give.push(['flour',3,'밀가루가 똑 떨어졌어요'],['berryjam',1,'잼빵에 넣을 잼이 필요해요'],['wheat',6,'통밀빵을 구워 볼래요']);
if(typeof drawPerson2==="function")drawPerson=drawPerson2;
drawCrop=(o=>function(g,id,st,t=0){if(st>=3&&CROP_SEASON[id]!==undefined&&CROPS2.some(c=>c.id===id))return drawCrop2(g,id,t);return o(g,id,st,t)})(drawCrop);
drawDeco=(o=>function(g,id,t=0){if(DECO2.some(d=>d.id===id))return drawDeco2(g,id,t);return o(g,id,t)})(drawDeco);

/* ---------- 계절 · 축제 ---------- */
const season=()=>Math.floor((Math.max(1,G.day||1)-1)/7)%4,sDay=()=>(Math.max(1,G.day||1)-1)%7+1,isFest=()=>sDay()===7,year=()=>Math.floor((G.day-1)/28)+1;
const inSeason=id=>CROP_SEASON[id]===season();
const festMul=()=>isFest()?1.3:1;
const cropGrowMul=id=>inSeason(id)?1.25:1;
const cropSellMul=id=>(inSeason(id)?1.2:1)*festMul();
const seasonLabel=()=>`${SEASONS[season()].n} ${sDay()}일${isFest()?' · 축제':''}`;
function onNewDay(){const s=season(),d=sDay();
  if(d===1&&G.day>1)setTimeout(()=>banner(`${['🌸','☀️','🍁','❄️'][s]} ${SEASONS[s].n}이 왔어요!`,`제철 작물: ${CROPS.filter(c=>CROP_SEASON[c.id]===s&&c.lv<=G.lv+3).map(c=>c.n).join(' · ')} · 성장 +25% · 판매가 +20%`,3.4),2900);
  if(d===7){G.fest[G.day]=1;G.cnt.fest=(G.cnt.fest||0)+1;G.cnt['fest'+s]=1;makeFestOrder();setTimeout(()=>{banner(`🎉 오늘은 ${SEASONS[s].fest}!`,'모든 판매가 +30% · 공방 주문 게시판에 축제 주문이 열렸어요',3.6);sfx('ach')},2900)}
  if(d===6)setTimeout(()=>toast('party-popper','내일은 축제예요!',`${SEASONS[s].fest} · 판매가 +30%, 한정 꾸미기 보상`),3200);
  if(G.built.balloon)setTimeout(()=>toast('send','하늘 배달 선물이 도착했어요','열기구장을 눌러 받아요'),3600)}

/* ---------- 아이템 공통 ---------- */
const itemKind=id=>CB[id]?'crop':GB[id]?'good':FB[id]?'fish':null;
const itemN=id=>(CB[id]||GB[id]||FB[id]||{n:id}).n;
function itemBase(id){if(CB[id])return CB[id].p;if(FB[id])return FB[id].p;const g=GB[id];if(!g)return 0;if(g._b)return g._b;let s=0;for(const k in g.in)s+=itemBase(k)*g.in[k];return g._b=Math.round(s*1.3+g.t*.4)}
const itemXp=id=>CB[id]?CB[id].xp:GB[id]?Math.max(2,Math.round(Object.entries(GB[id].in).reduce((a,[k,n])=>a+itemXp(k)*n,0)*.6)):FB[id]?2+FB[id].r*4:1;
const itemP=id=>CB[id]?price(id):Math.max(1,Math.round(itemBase(id)*sellMul()*festMul()));
const have=id=>CB[id]?(G.store[id]||0):(G.goods[id]||0);
function takeIt(id,n){if(CB[id]){G.store[id]-=n;if(G.store[id]<=0)delete G.store[id]}else{G.goods[id]-=n;if(G.goods[id]<=0)delete G.goods[id]}}
function giveIt(id,n){if(CB[id])G.store[id]=(G.store[id]||0)+n;else G.goods[id]=(G.goods[id]||0)+n}
const machOwn=m=>!!(G.built.workshop&&G.mach[m]);
function itemOK(id){if(CB[id])return CB[id].lv<=G.lv;if(FB[id])return (G.fishLog[id]||0)>0&&FB[id].r>0&&id!=='bottle';const g=GB[id];if(!g)return false;return machOwn(g.m)&&Object.keys(g.in).every(itemOK)}
const TH2={};
function thumbOf(id){if(TH2[id])return TH2[id];if(CB[id])return TH.crop[id];if(GB[id])return TH2[id]=thumb(g=>{g.translate(40,42);g.scale(1.15,1.15);drawGood(g,id)},80,80);if(FB[id])return TH2[id]=thumb(g=>{g.translate(40,40);g.scale(1.05,1.05);drawFish(g,id)},80,80);if(DECO_B[id])return TH.deco[id];return''}
const needHTML=(items,mul=1)=>Object.entries(items).map(([id,n])=>{const h=have(id),ok=h>=n*mul;return`<span class="ned${ok?' ok':''}"><img src="${thumbOf(id)}" alt="">${itemN(id)} <b>${h}/${n*mul}</b></span>`}).join('');

/* ---------- 공방 · 가공 ---------- */
const machSlots=m=>(G.mach[m]||{}).s||0;
const slotCost=(m,s)=>{const M=MACHS.find(x=>x.id===m);return{c:Math.round(((M.c||200)*(s===1?1.5:3)+(s===1?500:1500))/50)*50,g:s===1?10:30}};
function buyMach(m){const M=MACHS.find(x=>x.id===m);if(!G.built.workshop||G.mach[m]||G.lv<M.lv)return;if(G.coins<M.c)return toast('triangle-alert','코인이 부족해요',`${M.n} · ${M.c.toLocaleString()} 코인`);
  G.coins-=M.c;G.mach[m]={s:1,j:[]};sfx('up');toast(M.ic,`${M.n} 설치!`,M.d);addXP(Math.round(need(G.lv)*.04));bump();save()}
function upSlot(m){const s=machSlots(m);if(!s||s>=3)return;const c=slotCost(m,s);if(G.coins<c.c||G.gear<c.g)return toast('triangle-alert','재료가 부족해요',`코인 ${c.c.toLocaleString()} · 부품 ${c.g}`);
  G.coins-=c.c;G.gear-=c.g;G.mach[m].s=s+1;sfx('up');toast('plus','작업 칸이 늘었어요',`${MACHS.find(x=>x.id===m).n} · 동시에 ${s+1}개`);bump();save()}
function startCraft(id){const g=GB[id],M=G.mach[g.m];if(!M)return;if(M.j.length>=M.s)return toast('clock','작업 칸이 모두 찼어요','완성품을 받거나 칸을 늘려요');
  for(const [k,n] of Object.entries(g.in))if(have(k)<n)return toast('triangle-alert','재료가 부족해요',Object.entries(g.in).map(([k,n])=>`${itemN(k)} ${have(k)}/${n}`).join(' · '));
  for(const [k,n] of Object.entries(g.in))takeIt(k,n);M.j.push({id,left:g.t,tot:g.t});beep(620,.06,'triangle',.04,900);bump();save()}
function collectJob(m,i){const M=G.mach[m],j=M&&M.j[i];if(!j||j.left>0)return;M.j.splice(i,1);giveIt(j.id,1);G.cnt['g_'+j.id]=(G.cnt['g_'+j.id]||0)+1;G.cnt.craft=(G.cnt.craft||0)+1;
  addXP(itemXp(j.id));sfx('coin');if(G.cnt['g_'+j.id]===1)toast('sparkles',`새 가공품 · ${GB[j.id].n}`,'도감에 기록됐어요');bump();save()}
function collectAll(){let n=0;for(const m in G.mach){const M=G.mach[m];for(let i=M.j.length-1;i>=0;i--)if(M.j[i].left<=0){collectJob(m,i);n++}}return n}
const readyCount=()=>Object.values(G.mach).reduce((a,M)=>a+M.j.filter(j=>j.left<=0).length,0);
function tickMach(dt){for(const m in G.mach)for(const j of G.mach[m].j)if(j.left>0){j.left-=dt;if(j.left<=0){j.left=0;bump()}}}

/* ---------- 주문 게시판 ---------- */
const ordSlots=()=>3+(G.lv>=10?1:0)+(G.lv>=18?1:0);
function orderPool(){const P0=[];CROPS.forEach(c=>{if(c.lv<=G.lv)P0.push(c.id)});GOODS.forEach(g=>{if(itemOK(g.id))P0.push(g.id)});FISH.forEach(f=>{if(itemOK(f.id))P0.push(f.id)});return P0}
function makeOrder(){const pool=orderPool();if(!pool.length)return null;const goods=pool.filter(id=>!CB[id]),crops=pool.filter(id=>CB[id]);const nT=Math.min(pool.length,1+(G.lv>=5?1:0)+(G.lv>=12&&Math.random()<.5?1:0));const pick=new Set();
  if(goods.length&&Math.random()<.7)pick.add(goods[Math.floor(Math.random()*goods.length)]);
  let tries=0;while(pick.size<nT&&tries++<30){const src=Math.random()<.55||!goods.length?crops.slice(-8):goods;pick.add(src[Math.floor(Math.random()*src.length)])}
  const items={};let val=0;for(const id of pick){const q=CB[id]?Math.max(2,Math.round((3+Math.random()*5)*(1+G.lv/25))):FB[id]?1+(Math.random()<.4?1:0):1+Math.floor(Math.random()*(G.lv>=10?3:2));items[id]=q;val+=itemBase(id)*q}
  const o={items,c:Math.round(val*1.55/5)*5+20,xp:Math.round(need(G.lv)*(.04+.025*pick.size)),uid:++G.seq};if(Math.random()<.28)o.tix=1;else if(Math.random()<.25)o.gear=5+Math.floor(G.lv/2);return o}
const ORD_WHO=['gran','kid','baker','fisher','painter','herb','cafe','sea'];
function fillOrders(){const n=ordSlots();while(G.orders.length<n){G.orders.push(null);G.ordWait.push(0)}for(let i=0;i<n;i++)if(!G.orders[i]&&(G.ordWait[i]||0)<=0){G.orders[i]=makeOrder();if(G.orders[i]){const ws=residents();G.orders[i].who=ws[Math.floor(Math.random()*ws.length)]}}}
function deliver(i){const o=G.orders[i];if(!o)return;for(const [id,n] of Object.entries(o.items))if(have(id)<n)return toast('triangle-alert','아직 모자라요',Object.entries(o.items).map(([k,n])=>`${itemN(k)} ${have(k)}/${n}`).join(' · '));
  for(const [id,n] of Object.entries(o.items))takeIt(id,n);G.coins+=o.c;G.cnt.earn=(G.cnt.earn||0)+o.c;G.tix+=o.tix||0;G.gear+=o.gear||0;addXP(o.xp);G.cnt.order=(G.cnt.order||0)+1;
  G.orders[i]=null;G.ordWait[i]=40;sfx('coin');toast('clipboard-check','주문 납품 완료!',`💰+${o.c.toLocaleString()}${o.tix?' · 🎫+1':''}${o.gear?` · 🔩+${o.gear}`:''} · 경험치 +${o.xp}`);bump();save()}
function dropOrder(i){if(!G.orders[i])return;G.orders[i]=null;G.ordWait[i]=90;beep(400,.06,'triangle',.03);bump();save()}
function makeFestOrder(){const s=season();const cs=CROPS.filter(c=>c.lv<=G.lv);const sc=cs.filter(c=>CROP_SEASON[c.id]===s);const src=(sc.length?sc:cs).slice(-3);const items={};let val=0;
  src.forEach(c=>{const q=Math.round(8+G.lv*.6);items[c.id]=q;val+=c.p*q});const gs=GOODS.filter(g=>itemOK(g.id));if(gs.length){const g=gs[Math.floor(Math.random()*gs.length)];items[g.id]=2;val+=itemBase(g.id)*2}
  const deco=DECO2.find(d=>d.src==='fest'&&d.se===s);G.festOrd={day:G.day,s,items,c:Math.round(val*2/10)*10+200,tix:5,deco:deco.id,done:0}}
function deliverFest(){const o=G.festOrd;if(!o||o.done||o.day!==G.day)return;for(const [id,n] of Object.entries(o.items))if(have(id)<n)return toast('triangle-alert','축제 주문 재료가 모자라요',Object.entries(o.items).map(([k,n])=>`${itemN(k)} ${have(k)}/${n}`).join(' · '));
  for(const [id,n] of Object.entries(o.items))takeIt(id,n);o.done=1;G.coins+=o.c;G.tix+=o.tix;G.cnt.festOrd=(G.cnt.festOrd||0)+1;const own=(G.decoInv[o.deco]||0)+G.deco.filter(d=>d.id===o.deco).length;
  if(!own){G.decoInv[o.deco]=1;G.decoSeen[o.deco]=1}else G.tix+=3;sfx('ach');banner(`🎉 축제 주문 완료!`,`💰+${o.c.toLocaleString()} · 🎫+${own?8:5}${own?'':` · 한정 꾸미기 「${DECO_B[o.deco].n}」`}`,3.4);bump();save()}

/* ---------- 낚시 ---------- */
const BOTTLE_L=['이 편지를 읽는 사람에게. 나는 이 마을의 우편부장이었네. 강물은 언젠가 모든 편지를 제자리에 데려다준다고 믿는다네.',
  '모비를 처음 만들던 날, 녀석의 첫마디가 "배달할 편지가 있나요?"였지. 그때 알았네. 이 녀석은 마음을 나르는 로봇이 될 거라고.',
  '시계탑이 멈춘 건 내 탓일세. 떠나던 날 태엽을 감지 못했거든. 누군가 다시 울려 주길 바랐지.',
  '바다 건너 마을에는 우편부가 없다네. 언젠가 하늘로 편지를 나르는 날이 오겠지. 열기구라면 어떨까?',
  '이 마지막 편지가 닿았다면, 자네는 이 강의 이야기를 모두 들은 셈이야. 고맙네, 우편부장. — 옛 우편부장'];
function fishRoll(spot){const s=season(),night=dayInfo().night>=.5,rain=G.rain>0;const W={0:8,1:45,2:24,3:8,4:2.2};const L=[];
  for(const f of FISH){if(f.spot!==spot)continue;if(f.se!=null&&f.se!==s)continue;if(f.tm==='day'&&night)continue;if(f.tm==='night'&&!night)continue;
    let w=W[f.r];if(f.r===3)w*=1+G.rod*.25;if(f.r===4)w*=1+G.rod*.4;if(f.rain&&rain)w*=3;if(f.id==='bottle')w=G.letters<BOTTLE_L.length?4:1.5;L.push([f,w])}
  let tot=L.reduce((a,x)=>a+x[1],0),r=Math.random()*tot;for(const [f,w] of L){r-=w;if(r<=0)return f}return L[0][0]}
let FS=null;/* 낚시 상태 */
function fishOpen(spot){if(spot==='river'&&!G.built.dock)return;openModal('fish',spot)}
function fishState(){return FS}
function fishCast(){const spot=marg||'pond';FS={spot,ph:'wait',t:0,wait:1.2+Math.random()*2.6,f:null};beep(500,.08,'sine',.04,300)}
function fishAct(){if(!FS||FS.ph==='idle'||FS.ph==='done'||FS.ph==='lost'){fishCast();return}
  if(FS.ph==='wait'){FS.ph='lost';FS.msg='너무 일찍 당겼어요! 물고기가 놀라 도망갔어요';sfx('fail');return}
  if(FS.ph==='bite'){const f=fishRoll(FS.spot);const r=f.r;FS.f=f;FS.ph='reel';FS.hits=0;FS.need=r===0?2:r<=2?3:r===3?4:5;FS.miss=0;FS.zw=Math.max(.1,(.3-r*.04)*ROD[G.rod].z);FS.zx=.2+Math.random()*(.6-FS.zw);FS.sp=.8+r*.32;FS.m=0;FS.dir=1;beep(880,.06,'square',.03);return}
  if(FS.ph==='reel'){const inZ=FS.m>=FS.zx&&FS.m<=FS.zx+FS.zw;if(inZ){FS.hits++;FS.flash=.25;beep(700+FS.hits*120,.07,'triangle',.05);if(FS.hits>=FS.need){fishCatch();return}FS.zx=.05+Math.random()*(.9-FS.zw)}
    else{FS.miss++;FS.shake=.3;beep(260,.12,'sawtooth',.03,180);if(FS.miss>=3){FS.ph='lost';FS.msg=`앗, ${FS.f.r>=3?'커다란 녀석이':'물고기가'} 줄을 끊고 도망갔어요…`;sfx('fail')}}}}
function fishCatch(){const f=FS.f;FS.ph='done';const isNew=!(G.fishLog[f.id]>0);G.fishLog[f.id]=(G.fishLog[f.id]||0)+1;G.cnt.fish=(G.cnt.fish||0)+1;if(f.r>=3)G.cnt.fishR3=(G.cnt.fishR3||0)+1;if(f.r>=4)G.cnt.fishR4=(G.cnt.fishR4||0)+1;
  const xp=Math.round((3+f.r*5)*(1+G.lv*.05));addXP(xp);FS.isNew=isNew;FS.xp=xp;
  if(f.id==='bottle'){if(G.letters<BOTTLE_L.length){FS.letter=BOTTLE_L[G.letters];G.letters++;G.tix+=2}else{FS.letter=null;G.tix+=1}}else giveIt(f.id,1);
  f.r>=3?sfx('ssr'):sfx('coin');bump();save()}
function fishTick(dt){if(modal!=='fish'||!FS)return;FS.t+=dt;if(FS.flash>0)FS.flash-=dt;if(FS.shake>0)FS.shake-=dt;
  if(FS.ph==='wait'&&FS.t>FS.wait){FS.ph='bite';FS.bt=0;beep(1200,.05,'square',.04);setTimeout(()=>beep(1400,.05,'square',.04),80)}
  else if(FS.ph==='bite'){FS.bt+=dt;if(FS.bt>.95){FS.ph='lost';FS.msg='입질을 놓쳤어요. 찌가 쏙 들어가면 바로 당겨요!';beep(300,.1,'triangle',.03)}}
  else if(FS.ph==='reel'){const sp=FS.sp*(FS.f.r>=3?1+.35*Math.sin(FS.t*2.3):1);FS.m+=FS.dir*dt*sp;if(FS.m>1){FS.m=1;FS.dir=-1}if(FS.m<0){FS.m=0;FS.dir=1}}}
function fishDraw(){const c=$('fishcv');if(!c)return;const g=c.getContext('2d'),W=c.width,H=c.height,S=W/640,t=performance.now()/1000;g.save();g.scale(S,S);const w=640,h=300;
  const river=(FS&&FS.spot||marg)==='river',night=dayInfo().night>.5;
  const sky=g.createLinearGradient(0,0,0,90);sky.addColorStop(0,night?'#2A3360':'#BFE6FF');sky.addColorStop(1,night?'#4A4F80':'#E8F6FF');g.fillStyle=sky;g.fillRect(0,0,w,90);
  g.fillStyle=night?'#2E4A3A':'#7DC985';g.beginPath();g.moveTo(0,90);for(let x=0;x<=w;x+=40)g.lineTo(x,70+Math.sin(x*.02)*10+Math.sin(x*.05)*5);g.lineTo(w,90);g.fill();
  const wg=g.createLinearGradient(0,86,0,h);wg.addColorStop(0,river?(night?'#2B4C7A':'#5AB0E8'):(night?'#2A5A60':'#6CC6C0'));wg.addColorStop(1,river?(night?'#1A2E52':'#2F78B8'):(night?'#16383E':'#3A8F8A'));g.fillStyle=wg;g.fillRect(0,86,w,h-86);
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let i=0;i<9;i++){const y=110+i*22,o=(t*(river?40:12)+i*70)%(w+120)-60;g.beginPath();g.moveTo(o,y);g.quadraticCurveTo(o+20,y-4,o+40,y);g.stroke()}
  if(!river){g.fillStyle='#4FA860';for(const [x,y] of[[90,140],[540,200],[470,120]]){g.beginPath();g.ellipse(x,y,26,10,0,0,7);g.fill();g.fillStyle='#FF9FC0';g.beginPath();g.ellipse(x+6,y-4,6,5,0,0,7);g.fill();g.fillStyle='#4FA860'}}
  if(G.rain>0){g.strokeStyle='rgba(220,235,255,.5)';g.lineWidth=1.4;for(let i=0;i<40;i++){const x=(i*53+t*260)%w,y=(i*97+t*420)%h;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+12);g.stroke()}}
  const ph=FS?FS.ph:'idle';const bx=320,by=170+(ph==='bite'?10+Math.sin(t*30)*4:Math.sin(t*2.4)*3);
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(640,0);g.quadraticCurveTo(470,40,bx,by-8);g.stroke();
  if(ph!=='idle'){if(ph==='bite'){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;for(let i=0;i<3;i++){const r=((t*2+i/3)%1);g.globalAlpha=1-r;g.beginPath();g.ellipse(bx,by+4,10+r*50,3+r*14,0,0,7);g.stroke()}g.globalAlpha=1}
    g.fillStyle='#FFFFFF';g.beginPath();g.ellipse(bx,by,8,8,0,0,7);g.fill();g.fillStyle='#F2545B';g.beginPath();g.ellipse(bx,by-3,8,5,0,Math.PI,0);g.fill();g.strokeStyle='#5E3A1E';g.lineWidth=2;g.beginPath();g.ellipse(bx,by,8,8,0,0,7);g.stroke();
    if(ph==='bite'){g.font='bold 44px Jua, sans-serif';g.textAlign='center';g.fillStyle='#FFE066';g.strokeStyle='#5E3A1E';g.lineWidth=6;g.strokeText('!',bx,by-34);g.fillText('!',bx,by-34)}}
  if(ph==='wait'||ph==='reel'){const fx2=ph==='reel'?bx+Math.sin(t*5)*40:bx-120+Math.sin(t*.8)*80,fy=ph==='reel'?by+30:230;g.globalAlpha=.35;g.fillStyle='#16384A';g.beginPath();g.ellipse(fx2,fy,30,10,0,0,7);g.fill();g.globalAlpha=1}
  if(ph==='reel'){const X=60,Y=40,BW=520,BH=34,sh=FS.shake>0?Math.sin(t*80)*5:0;g.save();g.translate(sh,0);
    g.fillStyle='rgba(38,24,14,.75)';rrp(g,X-8,Y-8,BW+16,BH+16,14);g.fill();g.fillStyle='#F7EFE2';rrp(g,X,Y,BW,BH,9);g.fill();
    g.fillStyle=FS.flash>0?'#B6F2A0':'#7DD36A';rrp(g,X+FS.zx*BW,Y,FS.zw*BW,BH,8);g.fill();
    const mx=X+FS.m*BW;g.fillStyle='#F2545B';g.strokeStyle='#5E3A1E';g.lineWidth=3;g.beginPath();g.moveTo(mx,Y-10);g.lineTo(mx-9,Y-22);g.lineTo(mx+9,Y-22);g.closePath();g.fill();g.stroke();g.fillRect(mx-2,Y-8,4,BH+16);
    for(let i=0;i<FS.need;i++){g.fillStyle=i<FS.hits?'#FFD84D':'rgba(255,255,255,.5)';g.beginPath();g.arc(X+BW/2-(FS.need-1)*14+i*28,Y+BH+30,9,0,7);g.fill();g.strokeStyle='#5E3A1E';g.lineWidth=2;g.stroke()}
    for(let i=0;i<3;i++){g.fillStyle=i<FS.miss?'#F2545B':'rgba(255,255,255,.25)';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText('✕',X+BW-10-i*24,Y+BH+36)}g.restore()}
  g.restore()}
function rrp(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
let fishLoopOn=false;
function fishLoop(){if(modal!=='fish'){FS=null;fishLoopOn=false;return}fishUI();fishDraw();requestAnimationFrame(fishLoop)}
let fishUIph='';
function fishUI(){const ph=FS?FS.ph:'idle',key=ph+(FS&&FS.f?FS.f.id:'');const p=$('fishp'),b=$('fishbtn');if(!p||!b)return;if(fishUIph===key)return;fishUIph=key;
  const R=$('fishres');R.innerHTML='';R.classList.remove('on');
  if(ph==='idle'){p.innerHTML='찌를 던지고, 찌가 <b>쏙</b> 들어가면 바로 당겨요';b.innerHTML=I('fish')+'던지기';b.className='btn big'}
  else if(ph==='wait'){p.innerHTML='조용히… 입질을 기다리는 중';b.innerHTML=I('hand')+'당기기';b.className='btn big gray'}
  else if(ph==='bite'){p.innerHTML='<b>입질이다!</b> 지금 당겨요!';b.innerHTML=I('zap')+'당기기!';b.className='btn big pink'}
  else if(ph==='reel'){p.innerHTML='빨간 바늘이 <b>초록 구간</b>에 왔을 때 눌러요';b.innerHTML=I('refresh-cw')+'감기!';b.className='btn big gold'}
  else if(ph==='lost'){p.innerHTML=FS.msg;b.innerHTML=I('fish')+'다시 던지기';b.className='btn big'}
  else if(ph==='done'){const f=FS.f;p.innerHTML=f.id==='bottle'?'강물에 떠내려온 병을 건졌어요':'낚았다!';b.innerHTML=I('fish')+'다시 던지기';b.className='btn big';
    R.innerHTML=`<div class="fcard r${f.r}"><div class="fimg"><img src="${thumbOf(f.id)}" alt="">${FS.isNew?'<span class="fnew">NEW</span>':''}</div><div class="finfo"><div class="fn">${f.n}</div><div class="fst">${f.r?'★'.repeat(f.r)+'<i>'+'★'.repeat(4-f.r)+'</i>':'잡동사니'}</div><div class="fd">${FS.letter?`<span class="letter">"${FS.letter}"</span>`:f.id==='bottle'?'빈 병 속에 뽑기권이 들어 있었어요! 🎫+1':f.d}</div><div class="fr">${f.id==='bottle'?(FS.letter?'🎫+2 · ':''):`판매가 ${ICON.coin}${itemP(f.id)} · `}경험치 +${FS.xp}</div></div></div>`;R.classList.add('on')}}
function fishHTML(){const spot=marg||'pond',rod=ROD[G.rod],nx=ROD[G.rod+1];const got=FISH.filter(f=>f.spot===spot&&G.fishLog[f.id]>0).length,tot=FISH.filter(f=>f.spot===spot).length;
  return`<div class="fishw"><div class="fhead"><span class="pill">${I(spot==='river'?'waves':'droplet')}${spot==='river'?'강변 낚시터':'농장 연못'}</span><span class="pill">${I(SEASONS[season()].ic)}${SEASONS[season()].n}${dayInfo().night>=.5?' · 밤':' · 낮'}${G.rain>0?' · 비':''}</span><span class="sp"></span><span class="pill">${I('book-marked')}이곳 물고기 ${got}/${tot}</span></div>
  <div class="fstage"><canvas id="fishcv" width="1280" height="600"></canvas><div id="fishres"></div></div>
  <div class="fctl"><div id="fishp" class="fprompt"></div><button id="fishbtn" class="btn big">던지기</button></div>
  <div class="frod"><div class="ric">${I('fish-symbol')}</div><div class="rb"><b>${rod.n}</b><small>${nx?`다음 · ${nx.n}: 초록 구간 넓게 · 희귀 물고기 ↑`:'최고 등급 낚싯대예요'}</small></div>${nx?(G.lv<nx.lv?`<button class="btn gray sm" disabled>${I('lock')}Lv ${nx.lv}</button>`:`<button class="btn ${G.coins>=nx.c?'gold':'gray'} sm" id="rodup" ${G.coins>=nx.c?'':'disabled'}>${ICON.coin}${nx.c.toLocaleString()}</button>`):''}</div></div>`}
function bindFish(B){fishUIph='';FS=FS&&FS.spot===(marg||'pond')?FS:null;const act=e=>{e.preventDefault();fishAct();fishUIph=''};$('fishbtn').onclick=act;$('fishcv').onpointerdown=act;
  const ru=$('rodup');if(ru)ru.onclick=()=>{const nx=ROD[G.rod+1];if(!nx||G.coins<nx.c||G.lv<nx.lv)return;G.coins-=nx.c;G.rod++;sfx('up');toast('fish-symbol',`${nx.n} 획득!`,'초록 구간이 넓어지고 희귀 물고기가 잘 잡혀요');bump();save();renderModal()};
  if(!fishLoopOn){fishLoopOn=true;requestAnimationFrame(fishLoop)}}
addEventListener('keydown',e=>{if(modal==='fish'&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();e.stopImmediatePropagation();fishAct();fishUIph=''}},true);

/* ---------- 공방 창 ---------- */
let craftTab='make',craftSel='quern';
function craftHTML(){const rc=readyCount(),ofull=G.orders.filter(o=>o&&Object.entries(o.items).every(([id,n])=>have(id)>=n)).length;
  let h=`<div class="tbar"><div class="tabs">${[['make','가공','cooking-pot',rc],['order','주문','clipboard-list',ofull],['box','보관함','package-open',0]].map(([t,n,ic,d])=>`<button data-ct="${t}" class="${craftTab===t?'on':''}">${I(ic)}${n}${d?`<i class="tdot"></i>`:''}</button>`).join('')}</div><span class="sp"></span>${craftTab==='make'&&rc?`<button class="btn gold sm" id="cgetall">${I('hand')}모두 받기 ${rc}</button>`:''}</div>`;
  if(!G.built.workshop)return h+`<div class="bnote">${I('lock')}<span>건설 메뉴에서 <b>말랑 공방</b>(Lv 4)을 지으면 가공과 주문 게시판이 열려요</span></div>`;
  if(craftTab==='make'){
    h+=`<div class="mrow">`+MACHS.map(M=>{const own=G.mach[M.id],lk=G.lv<M.lv,rd=own?own.j.filter(j=>j.left<=0).length:0,busy=own?own.j.length:0;return`<button class="mchip${craftSel===M.id?' on':''}${own?'':' off'}" data-ms="${M.id}"><span class="mi">${I(M.ic)}</span><span class="mn">${M.n}</span>${own?`<span class="mb2">${busy}/${own.s}</span>`:lk?`<span class="mb2 lk">Lv${M.lv}</span>`:`<span class="mb2 buy">NEW</span>`}${rd?`<i class="tdot"></i>`:''}</button>`}).join('')+`</div>`;
    const M=MACHS.find(x=>x.id===craftSel),own=G.mach[M.id];
    if(!own){const lk=G.lv<M.lv;h+=`<div class="mbuy"><div class="mbig">${I(M.ic)}</div><div><b>${M.n}</b><div class="sub">${M.d}</div><div class="mrecs">${GOODS.filter(g=>g.m===M.id).map(g=>`<img src="${thumbOf(g.id)}" title="${g.n}">`).join('')}</div></div>${lk?`<button class="btn gray" disabled>${I('lock')}Lv ${M.lv}</button>`:`<button class="btn ${G.coins>=M.c?'gold':'gray'}" id="mbuy" ${G.coins>=M.c?'':'disabled'}>${M.c?ICON.coin+M.c.toLocaleString():'무료'} 설치</button>`}</div>`;return h}
    const sc=own.s<3?slotCost(M.id,own.s):null;
    h+=`<div class="mslots">`+Array.from({length:3},(_,i)=>{const j=own.j[i];if(i>=own.s)return`<div class="jslot lk">${I('lock')}${i===own.s&&sc?`<button class="btn sm ${G.coins>=sc.c&&G.gear>=sc.g?'gold':'gray'}" id="slotup">${ICON.coin}${sc.c.toLocaleString()} ${ICON.gear}${sc.g}</button>`:''}</div>`;
      if(!j)return`<div class="jslot empty"><span>${I('plus')}</span><small>빈 칸 · 아래에서 골라요</small></div>`;
      const g=GB[j.id],done=j.left<=0;return`<div class="jslot${done?' done':''}" data-cj="${i}"><img src="${thumbOf(j.id)}" alt=""><div class="jn">${g.n}</div>${done?`<b class="jget">받기</b>`:`<div class="jbar"><i data-jb="${M.id}:${i}" style="width:${(1-j.left/j.tot)*100}%"></i></div><small data-jt="${M.id}:${i}">${fmtT(j.left)}</small>`}</div>`}).join('')+`</div>`;
    h+=`<div class="sec">만들 수 있는 것</div><div class="rgrid">`+GOODS.filter(g=>g.m===M.id).map(g=>{const ok=Object.entries(g.in).every(([k,n])=>have(k)>=n),lkIn=!Object.keys(g.in).every(itemOK);
      return`<div class="rcard${ok?' ok':''}${lkIn?' lk':''}"><div class="rt"><img src="${thumbOf(g.id)}" alt=""><div><b>${g.n}</b><small>${I('clock')}${fmtT(g.t)} · ${ICON.coin}${itemP(g.id)}</small></div></div><div class="rin">${needHTML(g.in)}</div>${lkIn?`<button class="btn gray sm" disabled>${I('lock')}재료 미해금</button>`:`<button class="btn ${ok&&own.j.length<own.s?'':'gray'} sm" data-mk="${g.id}" ${ok&&own.j.length<own.s?'':'disabled'}>${I('play')}만들기</button>`}</div>`}).join('')+`</div>`}
  else if(craftTab==='order'){fillOrders();const fo=G.festOrd&&G.festOrd.day===G.day&&isFest()?G.festOrd:null;
    h+=`<div class="bnote">${I('clipboard-list')}<span>주문을 납품하면 코인과 경험치를 받아요 · 마음에 안 들면 버려도 괜찮아요</span></div>`;
    if(fo)h+=`<div class="ocard fest${fo.done?' done':''}"><div class="oh">${I('party-popper')}<b>${SEASONS[fo.s].fest} 특별 주문</b><span class="sp"></span>${fo.done?`<span class="bst ok">${I('check')}완료</span>`:''}</div><div class="oin">${needHTML(fo.items)}</div><div class="of"><span class="orw">${ICON.coin}${fo.c.toLocaleString()} ${ICON.ticket}${fo.tix} <img src="${TH.deco[fo.deco]}" class="odeco"> 한정 꾸미기</span>${fo.done?'':`<button class="btn gold sm" id="festgo">${I('gift')}납품</button>`}</div></div>`;
    h+=`<div class="olist">`+G.orders.map((o,i)=>{if(!o)return`<div class="ocard wait"><span>${I('mail')}</span><small>새 주문이 오는 중 · <b data-ow="${i}">${fmtT(G.ordWait[i]||0)}</b></small></div>`;const ok=Object.entries(o.items).every(([id,n])=>have(id)>=n);
      return`<div class="ocard${ok?' ok':''}"><div class="oh">${o.who&&TH.res[o.who]?`<img class="oav" src="${TH.res[o.who]}">`:''}<b>${o.who&&RES[o.who]?RES[o.who].n:'마을'} 주문</b><span class="sp"></span><button class="x2" data-od="${i}" title="버리기">${I('trash-2')}</button></div><div class="oin">${needHTML(o.items)}</div><div class="of"><span class="orw">${ICON.coin}${o.c.toLocaleString()} · ${I('star')}${o.xp}${o.tix?' '+ICON.ticket+'1':''}${o.gear?` ${ICON.gear}${o.gear}`:''}</span><button class="btn ${ok?'gold':'gray'} sm" data-og="${i}" ${ok?'':'disabled'}>${I('truck')}납품</button></div></div>`}).join('')+`</div>`}
  else{const L=[...GOODS.filter(g=>have(g.id)>0),...FISH.filter(f=>have(f.id)>0)];
    h+=L.length?`<div class="bnote">${I('coins')}<span>가공품과 물고기는 여기서 바로 팔 수 있어요 · 주문과 사연에 쓰면 더 이득이에요</span><span class="sp"></span><button class="btn sm gold" id="sellgoods">전부 팔기</button></div><div class="ggrid">`+L.map(x=>`<div class="gcell"><img src="${thumbOf(x.id)}" alt=""><span class="gq">${have(x.id)}</span><div class="gn">${x.n}</div><button class="btn sm" data-gs="${x.id}">${ICON.coin}${itemP(x.id)}</button></div>`).join('')+`</div>`
      :`<div class="sub" style="text-align:center;padding:26px">보관함이 비어 있어요. 가공품을 만들거나 물고기를 낚아 보세요!</div>`}
  return h}
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return s>=60?`${Math.floor(s/60)}분 ${String(s%60).padStart(2,'0')}초`:`${s}초`};
function sellGood(id,n){n=Math.min(n,have(id));if(n<=0)return 0;const v=itemP(id)*n;takeIt(id,n);G.coins+=v;G.cnt.earn=(G.cnt.earn||0)+v;return v}
function bindCraft(B){B.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{craftTab=b.dataset.ct;renderModal()});
  B.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{craftSel=b.dataset.ms;renderModal()});
  const mb=$('mbuy');if(mb)mb.onclick=()=>{buyMach(craftSel);renderModal()};const su=$('slotup');if(su)su.onclick=()=>{upSlot(craftSel);renderModal()};
  B.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{startCraft(b.dataset.mk);renderModal()});
  B.querySelectorAll('[data-cj]').forEach(b=>b.onclick=()=>{collectJob(craftSel,+b.dataset.cj);renderModal()});
  const ga=$('cgetall');if(ga)ga.onclick=()=>{collectAll();renderModal()};
  B.querySelectorAll('[data-og]').forEach(b=>b.onclick=()=>{deliver(+b.dataset.og);renderModal()});
  B.querySelectorAll('[data-od]').forEach(b=>b.onclick=()=>{dropOrder(+b.dataset.od);renderModal()});
  const fg=$('festgo');if(fg)fg.onclick=()=>{deliverFest();renderModal()};
  B.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{const v=sellGood(b.dataset.gs,1);if(v)sfx('coin');bump();renderModal()});
  const sg=$('sellgoods');if(sg)sg.onclick=()=>{let v=0;Object.keys(G.goods).forEach(id=>v+=sellGood(id,1e9));if(v){sfx('coin');toast('coins','보관함 판매',`💰+${v.toLocaleString()}`)}bump();renderModal()}}
function craftLive(){if(modal!=='craft')return;document.querySelectorAll('[data-jb]').forEach(el=>{const [m,i]=el.dataset.jb.split(':'),j=G.mach[m]&&G.mach[m].j[+i];if(j)el.style.width=(1-j.left/j.tot)*100+'%'});
  document.querySelectorAll('[data-jt]').forEach(el=>{const [m,i]=el.dataset.jt.split(':'),j=G.mach[m]&&G.mach[m].j[+i];if(j)el.textContent=fmtT(j.left)});
  document.querySelectorAll('[data-ow]').forEach(el=>el.textContent=fmtT(G.ordWait[+el.dataset.ow]||0))}

/* ---------- 도감 ---------- */
let dexTab='crop';
const DEX={crop:{n:'작물',ic:'sprout',L:()=>CROPS,f:x=>(G.cnt['h_'+x.id]||0)>0,th:x=>TH.crop[x.id]},good:{n:'가공품',ic:'cooking-pot',L:()=>GOODS,f:x=>(G.cnt['g_'+x.id]||0)>0,th:x=>thumbOf(x.id)},
  fish:{n:'물고기',ic:'fish',L:()=>FISH,f:x=>(G.fishLog[x.id]||0)>0,th:x=>thumbOf(x.id)},deco:{n:'꾸미기',ic:'flower-2',L:()=>DECO,f:x=>!!(G.decoSeen[x.id]||G.decoInv[x.id]||G.deco.some(d=>d.id===x.id)),th:x=>TH.deco[x.id]}};
const dexP=k=>{const D=DEX[k],L=D.L();return[L.filter(D.f).length,L.length]};
function dexClaim(k,h){const key=k+h,[a,b]=dexP(k);if(G.dexR[key]||a/b<h/100)return;G.dexR[key]=1;const rw=h===50?{t:5,g:20,c:500+G.lv*50}:{t:15,g:60,c:3000+G.lv*200};G.tix+=rw.t;G.gear+=rw.g;G.coins+=rw.c;sfx('ach');toast('book-marked',`${DEX[k].n} 도감 ${h}% 보상`,`🎫+${rw.t} · 🔩+${rw.g} · 💰+${rw.c.toLocaleString()}`);bump();save()}
function dexHTML(){let h=`<div class="tbar"><div class="tabs">${Object.entries(DEX).map(([k,D])=>{const [a,b]=dexP(k),cl=[50,100].some(x=>!G.dexR[k+x]&&a/b>=x/100);return`<button data-dt="${k}" class="${dexTab===k?'on':''}">${I(D.ic)}${D.n}${cl?'<i class="tdot"></i>':''}</button>`}).join('')}</div></div>`;
  const D=DEX[dexTab],L=D.L(),[a,b]=dexP(dexTab);
  h+=`<div class="dxhead"><div class="dxbar"><i style="width:${a/b*100}%"></i><span>${a} / ${b} · ${Math.floor(a/b*100)}%</span></div>${[50,100].map(x=>{const got=G.dexR[dexTab+x],ok=a/b>=x/100;return`<button class="btn sm ${got?'ghost':ok?'gold':'gray'}" data-dx="${x}" ${!got&&ok?'':'disabled'}>${got?I('check'):I('gift')}${x}%</button>`}).join('')}</div>`;
  h+=`<div class="dxgrid">`+L.map(x=>{const f=D.f(x);if(f&&dexTab==='deco')G.decoSeen[x.id]=1;const sub=dexTab==='crop'?`${SEASONS[CROP_SEASON[x.id]]?SEASONS[CROP_SEASON[x.id]].n:''} · Lv ${x.lv}`:dexTab==='fish'?(f?`${x.spot==='river'?'강':'연못'} · ${x.se!=null?SEASONS[x.se].n:'사계절'}${x.tm?x.tm==='night'?' · 밤':' · 낮':''}`:`${x.spot==='river'?'강':'연못'} · ???`):dexTab==='good'?`${MACHS.find(m=>m.id===x.m).n}`:x.src==='fest'?'축제 보상':x.src==='gift'?'주민 선물':`Lv ${x.lv}`;
    return`<div class="dxc${f?'':' unk'}${x.r>=3?' rare':''}"><div class="dxi"><img src="${D.th(x)}" alt="">${dexTab==='fish'&&f?`<span class="dxn">${G.fishLog[x.id]}</span>`:''}</div><b>${f?x.n:'???'}</b><small>${sub}</small></div>`}).join('')+`</div>`;return h}
function bindDex(B){B.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{dexTab=b.dataset.dt;renderModal()});B.querySelectorAll('[data-dx]').forEach(b=>b.onclick=()=>{dexClaim(dexTab,+b.dataset.dx);renderModal()})}

/* ---------- 창 연결 ---------- */
renderModal=(o=>function(){if(!modal)return;const B=$('wbody');
  if(modal==='craft'){mver=VER;$('wtitle').innerHTML=I('cooking-pot')+'말랑 공방';B.innerHTML=craftHTML();bindCraft(B);return}
  if(modal==='fish'){mver=VER;$('wtitle').innerHTML=I('fish')+'낚시';B.innerHTML=fishHTML();bindFish(B);return}
  if(modal==='dex'){mver=VER;$('wtitle').innerHTML=I('book-marked')+'도감';B.innerHTML=`<div class="swtab"><button data-sw="ach">${I('trophy')}업적</button><button class="on">${I('book-marked')}도감</button></div>`+dexHTML();bindDex(B);B.querySelector('[data-sw]').onclick=()=>openModal('ach');return}
  o();if(modal==='ach'){B.insertAdjacentHTML('afterbegin',`<div class="swtab"><button class="on">${I('trophy')}업적</button><button data-sw="dex">${I('book-marked')}도감${Object.keys(DEX).some(k=>{const [a,b]=dexP(k);return[50,100].some(x=>!G.dexR[k+x]&&a/b>=x/100)})?'<i class="tdot"></i>':''}</button></div>`);B.querySelector('[data-sw]').onclick=()=>openModal('dex')}})(renderModal);

/* ---------- 월드: 그리기 · 탭 ---------- */
const NB2DRAW={workshop:drawWorkshop,house4:drawHouse4,house5:drawHouse5,house6:drawHouse6,house7:drawHouse7,dock:drawDock,balloon:drawBalloonStation};
const regOK=r=>r==='main'||regionOpen(r);
drawContent=(o=>function(add,t,night){o(add,t,night);
  for(const id in NB2){const s=NB2[id],b=BB[id];if(!regOK(s.reg))continue;const x=s.x*TS,y=s.y*TS;
    if(G.built[id])add(y,()=>{ctx.save();ctx.translate(x,y);NB2DRAW[id](ctx,t,night);ctx.restore();
      if(id==='workshop'&&readyCount()){const bob=Math.sin(t*4)*3;ctx.save();ctx.translate(x,y-150+bob);fs(ctx,RR(-22,-22,44,36,14),'#FFFFFF','#5E3A1E',2.4);ctx.drawImage(...wsIcon());ctx.restore()}
      if(id==='balloon'&&G.skyDay!==G.day){ctx.save();ctx.translate(x+40,y-60+Math.sin(t*3)*3);fs(ctx,E(0,0,13,13),'#FFE066','#5E3A1E',2.2);ctx.fillStyle='#5E3A1E';ctx.font="16px Jua, sans-serif";ctx.textAlign='center';ctx.fillText('!',0,6);ctx.restore()}})
    else if(!(G.cons&&G.cons.id===id))add(y,()=>{ctx.save();ctx.translate(x,y);dPlot(ctx,b,G.lv>=b.lv&&(!b.req||G.built[b.req]));ctx.restore()})}
  if(G.built.house4&&G.cnt.fish===undefined){const p=P.POND;add(p.y*TS+40,()=>{ctx.save();ctx.translate(p.x*TS,p.y*TS-60+Math.sin(t*3)*4);fs(ctx,RR(-34,-16,68,24,12),'#FFFFFF','#5E3A1E',2.2);ctx.fillStyle='#5E3A1E';ctx.font="13px Jua, sans-serif";ctx.textAlign='center';ctx.fillText('낚시하기',0,1);ctx.restore()})}})(drawContent);
let WSI=null;function wsIcon(){if(!WSI){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,34);g.scale(.85,.85);drawGood(g,'bread');WSI=c}return[WSI,-17,-19,34,34]}
contentTap=(o=>function(w){
  const hit=(id,rx,top)=>{const s=NB2[id];return Math.abs(w.x-s.x)<rx&&w.y<s.y+.4&&w.y>s.y-top};
  for(const id in NB2){const s=NB2[id];if(!regOK(s.reg))continue;
    if(G.built[id]){if(id==='workshop'&&hit(id,1.9,3.4)){if(readyCount()){collectAll();craftTab='make'}openModal('craft');return true}
      if(HOUSE_RES[id]&&hit(id,1.8,3.4)){talkRes(HOUSE_RES[id]);return true}
      if(id==='dock'&&hit(id,1.4,1.8)){fishOpen('river');return true}
      if(id==='balloon'&&hit(id,1.8,4.6)){skyGift();return true}}
    else if(hit(id,1,1.4)&&!(G.cons&&G.cons.id===id)){buildTab='bld';openModal('build');return true}}
  if(Math.hypot(w.x-P.POND.x,(w.y-P.POND.y)*1.5)<2.2){if(G.built.house4){fishOpen('pond');return true}floatAt(P.POND.x,P.POND.y-1.4,'낚시꾼이 이사 오면 낚시를 배울 수 있어요','#5D6283',1.8);return true}
  return o(w)})(contentTap);
function skyGift(){if(G.skyDay===G.day){floatAt(NB2.balloon.x,NB2.balloon.y-4,'오늘의 하늘 배달은 끝났어요','#5D6283',1.6);return}G.skyDay=G.day;const c=500+G.lv*120;G.coins+=c;G.tix+=3;G.gear+=20;fx(NB2.balloon.x,NB2.balloon.y-3,'spark',24);sfx('ach');toast('send','하늘 배달 선물',`💰+${c.toLocaleString()} · 🎫+3 · 🔩+20 · 내일 또 와요`);bump();save()}
finishBuild=(o=>function(){const id=G.cons&&G.cons.id;o();if(id==='workshop'&&!G.mach.quern){G.mach.quern={s:1,j:[]};fillOrders()}
  if(HOUSE_RES[id]){spawnPerson(HOUSE_RES[id]);banner(`🏡 ${BB[id].n} 완공!`,`${RES[HOUSE_RES[id]].n}이(가) 마을에 왔어요`,3)}
  if(NB2[id]&&NB2[id].reg==='main'||id==='house5'||id==='house6'||id==='house7'){const s=NB2[id];setTimeout(()=>{cam.x=s.x;cam.y=s.y-1;clampCam()},300)}})(finishBuild);

/* ---------- 주민 이벤트 (호감도 ♥5 · ♥10) ---------- */
const HEART_EV={
  gran:{5:[['gran','우편부장, 잠깐 앉아 보련? 이 사진 좀 보렴.'],['gran','젊은 시절 옛 우편부장이랑 찍은 사진이란다. 다들 이 농장에서 웃고 있지.'],['m','순자 할머니, 진짜 예쁘세요!'],['gran','호호, 이 사진을 다시 꺼내 보게 해 줘서 고맙구나.']],
    10:[['gran','우편부장, 이건 내가 손수 뜬 목도리야. 로봇들 것도 떴단다.'],['w','킁킁… 할머니 냄새! 따뜻해요!'],['gran','이 마을에서 가족이 생긴 기분이야. 고마워.'],['sys','순자 할머니와 가족 같은 사이가 됐어요! 🎫+5 · 💰 보너스']]},
  kid:{5:[['kid','우편부장님! 이거 제가 그린 그림이에요. 모비랑 저랑 우편부장님!'],['m','삐빗… 저장 완료! 평생 간직할게요!'],['kid','헤헤, 다음엔 다른 로봇들도 다 그려 줄게요!']],
    10:[['kid','저 학교 장래희망 발표에서 우편부장이라고 했어요!'],['kid','선생님이 왜냐고 해서… 마음을 배달하는 사람이 되고 싶다고 했어요.'],['r','민준이 마음 신호가 엄청 반짝여요!'],['sys','민준이의 영웅이 됐어요! 🎫+5 · 💰 보너스']]},
  baker:{5:[['baker','신메뉴 시식회에 초대할게요! 이름은… "말랑 우편빵"!'],['n','냐앗, 모비 얼굴 모양이에요!'],['baker','농장 재료로만 만든 빵이에요. 우편부장님 덕분이죠.']],
    10:[['baker','사실 빵집을 그만두려던 적이 있었어요. 손님이 하나도 없었거든요.'],['baker','그때 우편부장님 사연 배달 로봇이 왔죠. 그날부터 다시 굽기 시작했어요.'],['sys','보람 씨의 단골 1호가 됐어요! 🎫+5 · 💰 보너스']]},
  fisher:{5:[['fisher','자네, 새벽 낚시 가 봤나? 물안개 핀 강은 그림 같다네.'],['fisher','옛 우편부장이랑 둘이서 이 강의 전설 철갑상어를 쫓았었지.'],['fisher','겨울에 강에 나가 보게. 혹시 아나, 자네가 그 녀석을 낚을지.']],
    10:[['fisher','이 나룻배는 옛 우편부장이랑 같이 만든 거라네.'],['fisher','이제 나보다 자네한테 더 어울리는구먼. 받아 주게.'],['sys','덕배 할아버지가 「작은 나룻배」를 선물했어요! (꾸미기 보관함)']]},
  painter:{5:[['painter','우편부장님, 잠깐만 그대로 있어 주세요! 빛이 너무 좋아요!'],['painter','…완성! 노을 속 농장이랑 로봇들. 제목은 「마음이 닿는 곳」이에요.'],['m','저도 그림에 나왔어요! 삐빗!']],
    10:[['painter','제 그림이 큰 전시회에 뽑혔어요! 농장 그림으로요!'],['painter','제가 쓰던 이젤을 드리고 싶어요. 농장에 두면 언제든 그림이 될 거예요.'],['sys','하늘 씨가 「하늘의 이젤」을 선물했어요! (꾸미기 보관함)']]},
  herb:{5:[['herb','우편부장님, 요즘 피곤해 보여요. 라벤더 베개를 만들어 왔어요.'],['herb','로봇들에게도 쉬는 시간을 주세요. 그래야 오래 함께할 수 있어요.'],['m','은비 선생님 말씀대로 오늘은 충전 넉넉히 할게요!']],
    10:[['herb','이 화분엔 제가 제일 아끼는 약초가 자라요.'],['herb','이 마을에 와서 처음으로 "여기가 집이다" 싶었어요. 고마워요.'],['sys','은비 선생님이 「약초 화분」을 선물했어요! (꾸미기 보관함)']]},
  cafe:{5:[['cafe','우편부장님 전용 메뉴를 만들었어요. "우편부 라떼"!'],['cafe','라떼 아트는… 모비예요. 조금 찌그러졌지만요. 하하.'],['m','제 얼굴이 커피 위에! 마시기 아까워요!']],
    10:[['cafe','카페 테라스 자리 하나를 농장에도 놓고 싶어요.'],['cafe','언제든 커피 한 잔 하러 오세요. 우편부장님 자리는 늘 비워 둘게요.'],['sys','루이가 「카페 테이블」을 선물했어요! (꾸미기 보관함)']]}};
const GIFT_DECO={fisher:'boat',painter:'easel',herb:'herbpot',cafe:'cafetable'};
let evQ=[];
function heartCheck(){for(const k of residents()){const h=G.hearts[k]||0;for(const L of[5,10])if(h>=L&&!G.heartEv[k+L]&&HEART_EV[k]){G.heartEv[k+L]=1;evQ.push([k,L])}}}
function playEvQ(){if(!evQ.length||modal||DLG||TITLE)return;const [k,L]=evQ.shift();const lines=HEART_EV[k][L];
  playScene(lines,()=>{if(L===10){if(GIFT_DECO[k]){G.decoInv[GIFT_DECO[k]]=(G.decoInv[GIFT_DECO[k]]||0)+1;G.decoSeen[GIFT_DECO[k]]=1}else{G.tix+=5;G.coins+=300+G.lv*60}}else{G.tix+=2}G.cnt.hev=(G.cnt.hev||0)+1;sfx('ach');bump();save()},`${RES[k].n} · ♥${L} 이야기`)}

/* ---------- 스토리 확장 ---------- */
{const c9=STORY.find(s=>s.id==='c9');if(c9){c9.t='10장 · 시계탑의 종';c9.l[c9.l.length-1]=['sys','시계탑 종이 울리고, 마을에 새 이야기가 시작돼요. 바다 건너 소식을 기다려 봐요!']}}
STORY.push(
 {id:'s1',t:'마을 이야기 · 공방의 불빛',lv:4,when:()=>!!G.built.workshop,l:[['baker','어머, 농장에 공방이 생겼네요! 굴뚝에서 연기가 폴폴!'],['n','맷돌을 고쳐 놨어요. 밀을 갈면 밀가루가 돼요!'],['baker','밀가루로 빵을 굽고, 딸기로 잼을 만들면… 작물보다 훨씬 비싸게 팔 수 있어요.'],['m','주문 게시판도 달았어요! 마을 사람들 주문을 받아 납품해요.'],['sys','[공방] 메뉴가 열렸어요. 기계를 설치하고 가공품을 만들어 주문을 채워 보세요.']]},
 {id:'s2',t:'마을 이야기 · 덕배 할아버지의 낚싯대',lv:6,when:()=>!!G.built.house4,l:[['fisher','허허, 이 마을 연못은 여전하구먼. 옛 우편부장이랑 여기서 붕어 많이 낚았지.'],['fisher','자네 낚시 할 줄 아나? 이 대나무 낚싯대를 주지.'],['fisher','찌가 쏙 들어가면 당기고, 바늘이 초록 칸에 올 때 감는 거여. 서두르면 놓쳐!'],['sys','이제 연못을 눌러 낚시를 할 수 있어요. 물고기는 계절 · 낮밤 · 날씨마다 달라져요.']]},
 {id:'s3',t:'마을 이야기 · 첫 축제',lv:1,when:()=>isFest()&&G.lv>=3,l:[['gran','오늘은 축제날이란다! 이 마을은 계절마다 한 번씩 잔치를 열지.'],['kid','축제 날엔 시장 아저씨들이 작물을 비싸게 사 줘요!'],['r','공방 주문 게시판에 특별 주문도 왔어요. 축제 한정 선물을 준대요!'],['sys','축제일: 모든 판매가 +30% · 특별 주문을 채우면 한정 꾸미기를 받아요.']]},
 {id:'s4',t:'마을 이야기 · 하늘의 그림',lv:9,when:()=>!!G.built.house5,l:[['painter','안녕하세요! 동쪽 언덕 풍경이 너무 예뻐서 화실을 차렸어요.'],['painter','로봇이 일하는 농장이라니, 그림 소재가 끝이 없네요!'],['u','반짝반짝… 하늘 씨 그림에 무지개를 넣어 주세요!'],['painter','물감 재료가 필요할 때 사연으로 부탁할게요. 포도랑 블루베리요!']]},
 {id:'s5',t:'마을 이야기 · 병 속의 편지',lv:8,when:()=>G.letters>=1,l:[['m','우편부장님, 강에서 건진 병 속 편지… 글씨가 옛 우편부장님 거예요!'],['fisher','허, 그 친구 아직도 강물에 편지를 띄우는구먼.'],['m','편지가 더 있을지도 몰라요. 강변 낚시터에서 계속 찾아봐요!'],['sys','병 속의 편지는 모두 5통. 다 모으면 옛 우편부장의 이야기를 알 수 있어요.']]},
 {id:'s6',t:'마을 이야기 · 약초방',lv:13,when:()=>!!G.built.house6,l:[['herb','처음 뵙겠습니다. 숲속 약초방의 은비예요.'],['herb','이 숲은 약초가 정말 좋아요. 라벤더도, 인삼도요.'],['n','로봇도 진찰해 주시나요?'],['herb','후후, 기름칠이랑 낮잠 처방이라면 얼마든지요.']]},
 {id:'s7',t:'마을 이야기 · 계절이 한 바퀴',lv:1,when:()=>G.day>=29,l:[['gran','벌써 봄 · 여름 · 가을 · 겨울이 한 바퀴 돌았구나.'],['m','처음 당근 심던 날이 엊그제 같아요.'],['gran','농장도, 마을도 몰라보게 달라졌어. 다 우편부장 덕분이야.'],['sys','농장 1주년! 🎫+5']]},
 {id:'s8',t:'마을 이야기 · 카페 루이',lv:17,when:()=>!!G.built.house7,l:[['cafe','봉주르! 아, 아니 안녕하세요. 카페 루이입니다!'],['cafe','이 마을 커피콩이 기가 막히다는 소문을 듣고 왔어요.'],['baker','빵이랑 커피라니! 우리 둘이 손잡으면 마을 명물이 되겠어요.'],['sys','카페가 생기면서 커피 · 케이크 주문이 늘어나요.']]},
 {id:'c10',t:'11장 · 바다 건너 소식',lv:22,when:()=>G.lv>=22&&!!G.built.clock,l:[['m','우편부장님! 바다 건너에서 편지가 왔어요. 옛 우편부장님이에요!'],['old','"그쪽 마을 종소리가 바다 건너까지 들리더군. 이곳 아이들이 편지를 기다리고 있다네."'],['old','"길이 없으면 하늘로 가면 되지. 열기구 설계도를 동봉하네."'],['x','설계도대로라면… 엄청 큰 공사예요. 그래도 할 수 있어요!'],['sys','Lv 24에 [하늘 우편 열기구장]을 지을 수 있어요.']]},
 {id:'c11',t:'12장 · 하늘 우편 항로',lv:24,when:()=>!!G.built.balloon,l:[['sys','부풀어 오른 열기구가 하늘로 떠올라요.'],['d','하늘 배달은 제 전문이에요! 미르가 앞장설게요!'],['kid','우와… 바다 건너까지 편지가 날아가요!'],['m','마음이 닿는 곳이라면 어디든. 이제 하늘 길도 생겼어요!'],['sys','매일 열기구장에서 하늘 배달 선물을 받을 수 있어요.']]},
 {id:'c12',t:'마지막 장 · 마음이 닿는 곳',lv:28,when:()=>G.lv>=28&&!!G.built.balloon,l:[['sys','어느 맑은 날, 열기구가 손님 한 명을 태우고 내려왔어요.'],['old','허허, 드디어 내 발로 왔구먼. 이 농장… 정말 몰라보겠어.'],['m','옛 우편부장님! 저예요, 모비예요!'],['old','그래, 모비. 네가 이렇게 많은 친구들과 마을을 지켜 줬구나.'],['old','새 우편부장, 이 농장은 이제 완전히 자네 걸세. 앞으로도 마음을 잘 배달해 주게.'],['sys','메인 스토리 완결! 도감 · 업적 · 축제 · 시설 강화로 농장은 계속 자라요. 고마워요, 우편부장님!']]});
/* 스토리 보상 보정 (s7: 1주년) */
const _s7=STORY.find(s=>s.id==='s7');

/* ---------- 업적 확장 ---------- */
const MACH_N=()=>Object.keys(G.mach).length;
ACH.push(
 {id:'craft1',ic:'cooking-pot',n:'첫 가공품',d:'공방에서 처음 무언가를 만들어요',r:1,c:()=>(G.cnt.craft||0)>=1},
 {id:'craft100',ic:'croissant',n:'공방 장인',d:'가공품 100개 만들기',r:5,c:()=>(G.cnt.craft||0)>=100},
 {id:'craft500',ic:'factory',n:'말랑 브랜드',d:'가공품 500개 만들기',r:10,c:()=>(G.cnt.craft||0)>=500},
 {id:'mach4',ic:'cog',n:'기계 수집가',d:'공방 기계 4대 설치',r:3,c:()=>MACH_N()>=4},
 {id:'machall',ic:'wrench',n:'풀옵션 공방',d:'공방 기계 8대 모두 설치',r:8,c:()=>MACH_N()>=MACHS.length},
 {id:'order1',ic:'clipboard-check',n:'첫 납품',d:'주문 게시판 주문 1건 납품',r:1,c:()=>(G.cnt.order||0)>=1},
 {id:'order25',ic:'truck',n:'믿을 만한 농장',d:'주문 25건 납품',r:4,c:()=>(G.cnt.order||0)>=25},
 {id:'order100',ic:'medal',n:'마을 최고 거래처',d:'주문 100건 납품',r:10,c:()=>(G.cnt.order||0)>=100},
 {id:'fish1',ic:'fish',n:'첫 입질',d:'물고기를 처음 낚아요',r:1,c:()=>(G.cnt.fish||0)>=1},
 {id:'fish50',ic:'fish',n:'강태공',d:'50번 낚기',r:4,c:()=>(G.cnt.fish||0)>=50},
 {id:'fish200',ic:'anchor',n:'전설의 낚시꾼',d:'200번 낚기',r:8,c:()=>(G.cnt.fish||0)>=200},
 {id:'fishr3',ic:'sparkles',n:'반짝이는 비늘',d:'희귀 물고기 낚기',r:3,c:()=>(G.cnt.fishR3||0)>=1},
 {id:'fishr4',ic:'crown',n:'전설과의 만남',d:'전설 물고기 낚기',r:6,c:()=>(G.cnt.fishR4||0)>=1},
 {id:'fishall',ic:'book-marked',n:'물고기 박사',d:'물고기 도감 완성',r:12,c:()=>FISH.every(f=>G.fishLog[f.id]>0)},
 {id:'letters',ic:'scroll',n:'강물의 편지',d:'병 속의 편지 5통 모으기',r:5,c:()=>G.letters>=5},
 {id:'rod5',ic:'fish-symbol',n:'무지개 낚싯대',d:'낚싯대 최고 등급',r:6,c:()=>G.rod>=ROD.length-1},
 {id:'fest1',ic:'party-popper',n:'첫 축제',d:'계절 축제를 처음 맞이해요',r:3,c:()=>(G.cnt.fest||0)>=1},
 {id:'fest4',ic:'sparkles',n:'사계절 축제',d:'네 계절 축제를 모두 맞이해요',r:8,c:()=>[0,1,2,3].every(s=>G.cnt['fest'+s])},
 {id:'festord',ic:'gift',n:'축제의 주인공',d:'축제 특별 주문 4번 완료',r:8,c:()=>(G.cnt.festOrd||0)>=4},
 {id:'year1',ic:'calendar-heart',n:'농장 1주년',d:'28일(사계절 한 바퀴)을 보내요',r:6,c:()=>G.day>=29},
 {id:'res7',ic:'users',n:'북적이는 마을',d:'주민 7명이 모두 이사 와요',r:6,c:()=>residents().length>=7},
 {id:'heart10',ic:'heart',n:'단짝',d:'주민 한 명과 호감도 ♥10',r:5,c:()=>residents().some(k=>(G.hearts[k]||0)>=10)},
 {id:'heartall',ic:'heart-handshake',n:'모두의 우편부장',d:'주민 7명 모두와 호감도 ♥10',r:12,c:()=>residents().length>=7&&residents().every(k=>(G.hearts[k]||0)>=10)},
 {id:'dexcrop',ic:'sprout',n:'작물 박사',d:'작물 도감 완성',r:8,c:()=>{const [a,b]=dexP('crop');return a>=b}},
 {id:'dexgood',ic:'chef-hat',n:'요리 박사',d:'가공품 도감 완성',r:10,c:()=>{const [a,b]=dexP('good');return a>=b}},
 {id:'deco20',ic:'flower-2',n:'꾸미기 달인',d:'꾸미기 20개 설치',r:4,c:()=>G.deco.length>=20},
 {id:'beauty200',ic:'sparkles',n:'그림 같은 농장',d:'아름다움 200 달성',r:6,c:()=>beauty()>=200},
 {id:'lv20',ic:'star',n:'베테랑 우편부장',d:'농장 레벨 20 달성',r:6,c:()=>G.lv>=20},
 {id:'lv30',ic:'crown',n:'전설의 우편부장',d:'농장 레벨 30 달성',r:12,c:()=>G.lv>=30},
 {id:'balloon',ic:'send',n:'하늘 길',d:'하늘 우편 열기구장 완공',r:6,c:()=>!!G.built.balloon},
 {id:'rich100k',ic:'coins',n:'코인 부자',d:'코인 100,000 보유',r:6,c:()=>G.coins>=100000});

/* ---------- 매 프레임 ---------- */
let c2T=0;
contentTick=(o=>function(dt){o(dt);if(TITLE)return;tickMach(dt);fishTick(dt);
  for(let i=0;i<G.ordWait.length;i++)if(G.ordWait[i]>0){G.ordWait[i]-=dt;if(G.ordWait[i]<=0&&G.built.workshop){fillOrders();bump()}}
  if(G.d2!==G.day){G.d2=G.day;onNewDay()}
  c2T-=dt;if(c2T>0)return;c2T=.5;craftLive();heartCheck();playEvQ();
  if(G.built.workshop&&!G.mach.quern)G.mach.quern={s:1,j:[]};
  if(_s7&&G.story.s7&&!G.cnt.s7r){G.cnt.s7r=1;G.tix+=5}
  const mb=document.querySelector('.mb[data-m="craft"] .dot');if(mb){const on=readyCount()>0||G.orders.some(o=>o&&Object.entries(o.items).every(([id,n])=>have(id)>=n));mb.style.display=on?'block':'none'}})(contentTick);

/* ---------- 자리 비움: 공방 진행 ---------- */
{const now=Date.now();if(G.mt){const away=Math.min(offCap(),Math.max(0,(now-G.mt)/1000));if(away>30){tickMach(away);for(let i=0;i<G.ordWait.length;i++)G.ordWait[i]=Math.max(0,(G.ordWait[i]||0)-away)}}G.mt=now;setInterval(()=>{G.mt=Date.now()},5000)}

/* ---------- 계절 연출 ---------- */
function seasonFX(t,di){const s=season(),Wc=cv.width,Hc=cv.height;if(SET.q==='low')return;
  if(s===2){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(255,226,196,.5)';ctx.fillRect(0,0,Wc,Hc);ctx.restore()}
  if(s===3){ctx.fillStyle=`rgba(232,242,255,${.16+.06*(1-di.night)})`;ctx.fillRect(0,0,Wc,Hc)}
  if(s===0){ctx.fillStyle='rgba(255,214,230,.07)';ctx.fillRect(0,0,Wc,Hc)}
  const n=SET.q==='mid'?12:22;
  if((s===0||s===2)&&di.night<.6&&!G.rain){for(let i=0;i<n;i++){const sp=.6+(i%5)*.12,ph=(t*.05*sp+i*.137)%1;const x=((i*.618+t*.018*sp)%1.2-.1)*Wc+Math.sin(t*.9+i)*30*DPR,y=(ph*1.2-.1)*Hc;ctx.save();ctx.translate(x,y);ctx.rotate(t*1.3+i);ctx.scale(1,Math.abs(Math.sin(t*2+i))*.7+.3);ctx.globalAlpha=.8;
    if(s===0){ctx.fillStyle=i%3?'#FFD6E6':'#FFFFFF';ctx.fill(E(0,0,4*DPR,2.6*DPR))}else{ctx.fillStyle=['#E8803A','#D9572A','#F2B33D','#C9662E'][i%4];ctx.fill(PP(`M 0 ${-5*DPR} Q ${4*DPR} 0 0 ${5*DPR} Q ${-4*DPR} 0 0 ${-5*DPR} Z`))}ctx.restore()}ctx.globalAlpha=1}
  if(s===3&&!G.rain){const m=n*2;for(let i=0;i<m;i++){const sp=.5+(i%7)*.09,x=((i*.381+Math.sin(t*.4+i)*.02)%1)*Wc,y=((t*.035*sp+i*.0731)%1)*Hc;ctx.globalAlpha=.85;ctx.fillStyle='#FFFFFF';ctx.beginPath();ctx.arc(x,y,(1.4+(i%3))*DPR,0,7);ctx.fill()}ctx.globalAlpha=1}
  if(s===1&&di.night>.4){for(let i=0;i<n;i++){const x=((i*.618)%1)*Wc+Math.sin(t*.7+i*2)*40*DPR,y=(.25+((i*.414)%1)*.7)*Hc+Math.cos(t*.9+i)*24*DPR,a=(Math.sin(t*3+i*1.7)*.5+.5)*di.night;ctx.globalAlpha=a;ctx.fillStyle='rgba(220,255,140,.35)';ctx.beginPath();ctx.arc(x,y,7*DPR,0,7);ctx.fill();ctx.fillStyle='#F4FFB0';ctx.beginPath();ctx.arc(x,y,2*DPR,0,7);ctx.fill()}ctx.globalAlpha=1;
    if(isFest()){for(let k=0;k<4;k++){const cyc=(t*.35+k*.27)%1,cx=(.2+k*.2)*Wc,cy=(.18+(k%2)*.1)*Hc;if(cyc<.2){ctx.fillStyle='#FFE9A8';ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(cx,Hc*.6-(Hc*.6-cy)*(cyc/.2),2.5*DPR,0,7);ctx.fill()}else{const r=(cyc-.2)/.8,col=['#FF6B8B','#FFD84D','#7FC8FF','#B7A8FF'][k];ctx.globalAlpha=(1-r)*di.night;ctx.fillStyle=col;for(let j=0;j<18;j++){const a=j/18*Math.PI*2;ctx.beginPath();ctx.arc(cx+Math.cos(a)*r*70*DPR,cy+Math.sin(a)*r*70*DPR+r*r*20*DPR,2.4*DPR,0,7);ctx.fill()}}}ctx.globalAlpha=1}}}
