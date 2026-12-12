/* ===================================================================
   콘텐츠 확장: 지역 개척 · 신규 건물 · 시설 강화 · 목표/일일 미션 · 스토리 · 꾸미기 · 상호작용
=================================================================== */
G.fac=G.fac||{};G.cnt=G.cnt||{};G.story=G.story||{};G.deco=G.deco||[];G.decoInv=G.decoInv||{};G.daily=G.daily||null;G.goal=G.goal||null;G.honey=G.honey||0;G.wishDay=G.wishDay||0;
const OL2='#5E3A1E';
const REG={east:{x0:44,y0:0,x1:62,y1:26,n:'동쪽 언덕',lab:[46.2,10.2]},south:{x0:0,y0:26,x1:62,y1:34,n:'남쪽 숲',lab:[25.5,27.6]}};
const NB={mill:{x:47.6,y:7.8,r:1.8},gh:{x:50.2,y:18.8,r:2},shop:{x:56.2,y:8.6,r:1.9},fount:{x:56.6,y:17.4,r:1.6},bee:{x:7.4,y:30.4,r:1.4},annex:{x:21.6,y:31,r:1.9},clock:{x:38.4,y:30.6,r:1.4}};
const BICON={field4:'sprout',field5:'sprout',field6:'sprout',tank2:'droplet',tank3:'droplet',dock2:'zap',dock3:'zap',shed2:'package',shed3:'package',house2:'house',house3:'croissant',lamps:'lightbulb',east:'map',south:'trees',mill:'wind',gh:'flower-2',shop:'wrench',fount:'sparkles',bee:'hexagon',annex:'mail',clock:'clock'};
const regionOpen=k=>!!G.built[k];
const camW=()=>G.built.east?WW:44+3.2,camH=()=>G.built.south?WH:26+3.2;
const inLocked=(x,y)=>{for(const k in REG){const r=REG[k];if(!G.built[k]&&x>=r.x0&&x<r.x1&&y>=r.y0&&y<r.y1)return k}return null};
/* ---------- 시설 강화 (끝없이 이어지는 성장) ---------- */
const FAC=[
 {k:'tank',n:'물탱크 펌프',ic:'droplet',d:L=>`저장량 +${L*20}% · 펌프 +${L*15}%`,base:60},
 {k:'shed',n:'창고 선반',ic:'package',d:L=>`창고 +${L*15}칸`,base:80},
 {k:'soil',n:'비옥한 흙',ic:'sprout',d:L=>`작물 성장 +${L*6}%`,base:120},
 {k:'trade',n:'시장 협상',ic:'trending-up',d:L=>`판매가 +${L*3}%`,base:150},
 {k:'charge',n:'충전 효율',ic:'zap',d:L=>`충전 속도 +${L*10}%`,base:100},
 {k:'train',n:'훈련 교본',ic:'dumbbell',d:L=>`로봇 경험치 +${L*8}%`,base:140}];
const facLv=k=>G.fac[k]||0,facMax=()=>Math.min(30,Math.floor(G.lv/2)+2),facSum=()=>FAC.reduce((a,f)=>a+facLv(f.k),0);
const facCost=(f,L)=>({c:Math.round(f.base*Math.pow(1.55,L)/10)*10,g:L>=4?L*3:0});
function upFac(k){const f=FAC.find(x=>x.k===k),L=facLv(k);if(L>=facMax())return toast('lock','강화 한도예요',`농장 레벨을 올리면 한도가 늘어요 (지금 최대 Lv ${facMax()})`);const c=facCost(f,L);
  if(G.coins<c.c||G.gear<c.g)return toast('triangle-alert','재료가 부족해요',c.g?`코인 ${c.c.toLocaleString()} · 부품 ${c.g}`:`코인 ${c.c.toLocaleString()}`);
  G.coins-=c.c;G.gear-=c.g;G.fac[k]=L+1;sfx('up');addXP(Math.round(5+L*3));toast(f.ic,`${f.n} Lv ${L+1}`,f.d(L+1));bump();save()}
const beauty=()=>G.deco.reduce((a,d)=>a+((DECO.find(x=>x.id===d.id)||{}).b||0),0);
const growMul=()=>(1+.06*facLv('soil'))*(G.built.gh?1.2:1);
const sellMul=()=>(1+.03*facLv('trade'))*(G.built.mill?1.1:1)*(1+Math.min(.15,beauty()*.003));
const chgMul=()=>(1+.1*facLv('charge'))*(G.built.shop?1.3:1);
const botXpMul=()=>(1+.08*facLv('train'))*(G.built.shop?1.3:1);
const offCap=()=>(G.built.balloon?24:G.built.clock?12:8)*3600;
/* ---------- 목표 · 일일 미션 ---------- */
const maxBotLv=()=>Math.max(1,...Object.values(G.bots).map(b=>b.lv));
const gval=k=>k==='facsum'?facSum():k==='botlv'?maxBotLv():k==='builds'?Object.keys(G.built).length:(G.cnt[k]||0);
const GOALT=[
 ()=>{const cs=CROPS.filter(c=>c.lv<=G.lv);const c=cs[cs.length-1];const n=Math.max(5,Math.round(12+G.lv*1.5-c.lv));return{k:'h_'+c.id,n,t:`${c.n} ${n}개 수확하기`,ic:'sprout'}},
 ()=>{const n=Math.round((150+G.lv*G.lv*40)/50)*50;return{k:'earn',n,t:`작물을 팔아 ${n.toLocaleString()} 코인 벌기`,ic:'coins'}},
 ()=>G.lv<2?null:{k:'quest',n:2+Math.floor(G.lv/6),t:`마을 사연 ${2+Math.floor(G.lv/6)}개 해결하기`,ic:'mail'},
 ()=>facSum()>=facMax()*FAC.length?null:{k:'facsum',abs:1,n:facSum()+1+Math.floor(G.lv/8),t:`시설 강화 합계 Lv ${facSum()+1+Math.floor(G.lv/8)} 달성`,ic:'trending-up'},
 ()=>{const n=20+G.lv*4;return{k:'harv',n,t:`작물 아무거나 ${n}개 수확하기`,ic:'shopping-basket'}},
 ()=>({k:'pulls',n:3+Math.floor(G.lv/5),t:`캡슐 ${3+Math.floor(G.lv/5)}회 뽑기`,ic:'gift'}),
 ()=>({k:'botlv',abs:1,n:maxBotLv()+3,t:`로봇 하나를 Lv ${maxBotLv()+3}까지 키우기`,ic:'bot'})];
function newGoal(i){for(let k=0;k<GOALT.length;k++){const g=GOALT[(i+k)%GOALT.length]();if(g){g.i=i+k;g.base=g.abs?0:gval(g.k);return g}}}
const goalP=g=>Math.min(g.n,g.abs?gval(g.k):gval(g.k)-g.base);
const goalRw=g=>({c:60+G.lv*35,t:g.i%3===2?2:1});
function claimGoal(){const g=G.goal;if(!g||goalP(g)<g.n)return;const r=goalRw(g);G.coins+=r.c;G.tix+=r.t;addXP(Math.round(need(G.lv)*.12));G.cnt.goals=(G.cnt.goals||0)+1;sfx('ach');toast('flag','목표 달성!',`${g.t} · 💰${r.c} 🎫${r.t}`);G.goal=newGoal(g.i+1);bump();save()}
function newDaily(){const L=[{k:'harv',n:12+G.lv*2,t:'작물 수확',ic:'shopping-basket'},{k:'earn',n:Math.round((80+G.lv*G.lv*14)/10)*10,t:'판매로 코인 벌기',ic:'coins'},G.lv>=2?{k:'quest',n:2,t:'사연 해결',ic:'mail'}:{k:'water',n:10,t:'밭에 물 주기',ic:'droplet'}];
  G.daily={d:G.day,m:L.map(x=>({...x,base:gval(x.k),cl:0})),chest:0}}
const dP=m=>Math.min(m.n,gval(m.k)-m.base);
function claimDaily(i){const m=G.daily.m[i];if(m.cl||dP(m)<m.n)return;m.cl=1;G.tix+=1;G.coins+=30+G.lv*10;sfx('coin');toast(m.ic,`일일 미션 완료 · ${m.t}`,`🎫+1 · 💰+${30+G.lv*10}`);bump();save()}
function claimChest(){if(G.daily.chest||!G.daily.m.every(m=>m.cl))return;G.daily.chest=1;G.tix+=3;G.gear+=15;sfx('ach');toast('gift','오늘의 상자!','🎫+3 · 🔩+15');bump();save()}
const dailyLeft=()=>G.daily?G.daily.m.filter(m=>!m.cl&&dP(m)>=m.n).length+(!G.daily.chest&&G.daily.m.every(m=>m.cl)?1:0):0;
/* ---------- 성장 로드맵 ---------- */
function unlocksAt(lv){const u=[];CROPS.filter(c=>c.lv===lv).forEach(c=>u.push(['sprout',`${c.n} 씨앗`]));BUILDS.filter(b=>b.lv===lv).forEach(b=>u.push([BICON[b.id]||'hammer',b.n]));
  ORDER.filter(k=>JOIN[k]===lv).forEach(k=>u.push(['bot',`${CH[k].name} 합류`]));DECO.filter(d=>d.lv===lv).forEach(d=>u.push(['flower-2',`꾸미기 · ${d.n}`]));
  if(lv%2===0)u.push(['trending-up',`시설 강화 한도 Lv ${Math.min(30,Math.floor(lv/2)+2)}`]);if(lv%5===0)u.push(['gift','레벨 보상 🎫5 · 🔩20']);
  STORY.filter(s=>s.lv===lv).forEach(s=>u.push(['book-open',s.t]));return u}
/* ---------- 스토리 ---------- */
const STORY=[
 {id:'c0',t:'1장 · 다시 열린 우편부',lv:1,when:()=>true,l:[['sys','오래전 문을 닫은 마을 끝의 작은 우편부 농장.'],['gran','어머, 정말 왔구나! 옛 우편부장님이 떠난 뒤로 이 농장은 쭉 비어 있었단다.'],['m','삐빗… 전원 켜짐! 안녕하세요, 새 우편부장님! 저는 말랑 우편부 1호 모비예요.'],['m','창고에서 오래 잠들어 있었어요. 밭을 다시 일구고, 마을에 편지와 마음을 배달하는 게 저희 일이에요!'],['gran','밭에 당근부터 심어 보렴. 이 마을은 작은 일부터 시작하는 걸 좋아한단다.']]},
 {id:'c1',t:'2장 · 첫 편지',lv:2,when:()=>G.lv>=2,l:[['m','우편부장님! 게시판에 편지가 붙었어요. 마을 사람들의 부탁이에요.'],['w','킁킁… 순자 할머니 편지에서 당근 냄새가 나요!'],['m','부탁을 들어주면 마음이 쌓여요. 마음이 쌓이면 마을이 살아나고요.'],['sys','이제 마을 사연이 도착해요. 로봇에게 [사연 해결] 일을 맡겨 보세요.']]},
 {id:'c2',t:'3장 · 새 이웃',lv:3,when:()=>!!G.built.house2,l:[['kid','안녕하세요! 저 민준이에요. 로봇이 진짜 일하는 농장이 있다고 해서 이사 왔어요!'],['n','냐아~ 꼬마 손님이다. 충전 케이블 만지면 안 돼요!'],['kid','우와, 말한다! 나중에 저도 우편부 할래요!'],['gran','허허, 마을에 아이 웃음소리가 다시 들리는구나.']]},
 {id:'c3',t:'4장 · 빵 냄새',lv:5,when:()=>!!G.built.house3,l:[['baker','갓 구운 빵 냄새 맡고 오셨나요? 보람 빵집 문 열었어요!'],['r','빵집 사장님, 마음 신호가 아주 따뜻해요. 분명 좋은 이웃이 될 거예요.'],['baker','농장 밀이랑 딸기로 빵을 굽고 싶어요. 사연으로 부탁드릴게요!'],['sys','마을이 조금씩 북적이기 시작했어요.']]},
 {id:'c4',t:'5장 · 안개 너머',lv:7,when:()=>G.lv>=7,l:[['m','우편부장님, 오늘 이상한 편지가 왔어요. 보낸 사람이… 옛 우편부장님이에요!'],['old','"동쪽 언덕의 안개가 걷히면, 내가 남겨 둔 풍차를 찾아 주게. 거기서 이야기를 이어 가세."'],['r','동쪽 언덕은 몇 년째 안개에 덮여 있었대요. 건설 창에서 개척할 수 있어요!'],['sys','[건설] → [동쪽 언덕 개척]으로 새 땅을 열어 보세요.']]},
 {id:'c5',t:'6장 · 언덕의 풍차',lv:8,when:()=>!!G.built.mill,l:[['w','풍차가 다시 돌아요! 바람 냄새가 달라졌어요.'],['old','"풍차가 돌면 시장 사람들도 우리 농장을 기억할 걸세. 작물 값을 제대로 쳐줄 거야."'],['m','편지 뒤에 그림이 있어요. 로봇… 설계도 같아요?'],['sys','풍차 덕분에 작물 판매가가 10% 올랐어요.']]},
 {id:'c6',t:'7장 · 설계도',lv:10,when:()=>!!G.built.shop,l:[['n','정비소 서랍에서 찾았어요. "말랑 우편부 1호 — 마음을 배달하는 로봇."'],['m','그건… 제 설계도예요. 옛 우편부장님이 저를 만드셨구나.'],['n','여기 메모도 있어요. "모든 로봇은 친구가 생길 때 가장 강해진다."'],['m','그래서 캡슐 친구들이 하나둘 오는 거였군요. 다 같이 더 강해질 거예요!']]},
 {id:'c7',t:'8장 · 숲의 시계',lv:12,when:()=>!!G.built.south,l:[['kid','남쪽 숲에서 오래된 시계탑 터를 봤어요! 시곗바늘이 멈춰 있었어요.'],['gran','옛 우편부장님은 그 시계가 다시 울리면 돌아오겠다고 했었지…'],['r','시계탑을 다시 세우면 그 약속을 지킬 수 있을까요?'],['sys','남쪽 숲이 열렸어요. 양봉장 · 우체국 별관 · 시계탑을 지을 수 있어요.']]},
 {id:'c8',t:'9장 · 마을과 마을',lv:15,when:()=>!!G.built.annex,l:[['r','별관이 생기니까 옆 마을 편지까지 와요! 마음 신호가 엄청 많아졌어요.'],['baker','옆 마을에서 우리 농장 딸기잼 주문이 들어왔어요!'],['m','우편부는 마을과 마을을 잇는 다리예요. 우리 일이 점점 커지고 있어요.']]},
 {id:'c9',t:'마지막 장 · 고마워요, 우편부',lv:18,when:()=>!!G.built.clock,l:[['sys','댕— 댕— 몇 년 만에 시계탑 종이 울렸어요.'],['old','"종소리가 들리는구먼. 농장도, 로봇들도, 마을도 잘 돌봐 줘서 고맙네."'],['old','"이제 이 우편부는 자네 것일세. 나는 바다 건너 마을에서 새 편지를 보내겠네."'],['m','우편부장님, 앞으로도 쭉 같이 배달해요! 마음이 닿는 곳이라면 어디든지요.'],['sys','메인 스토리 완료! 앞으로도 시설 강화 · 목표 · 꾸미기로 농장을 계속 키워 갈 수 있어요.']]}];
const SPK=k=>CH[k]?{n:CH[k].name,img:TH.bot[k],bg:CH[k].m}:RES[k]?{n:RES[k].n,img:TH.res[k],bg:'#FFE9C7'}:k==='old'?{n:'옛 우편부장의 편지',ic:'mail',bg:'#FFF3DC'}:{n:'',bg:null};
let DLG=null;
function playScene(lines,done,title){const el=$('dlg');DLG={lines,i:0,done,wasP:PAUSED};document.body.classList.add('dlgon');if(!TITLE)PAUSED=true;el.classList.add('on');$('dtitle').textContent=title||'';$('dtitle').style.display=title?'':'none';showLine()}
function showLine(){const [k,txt]=DLG.lines[DLG.i],s=SPK(k),el=$('dlg');el.classList.toggle('nar',k==='sys');el.classList.toggle('letter',k==='old');
  $('dpic').innerHTML=s.img?`<img src="${s.img}" alt="">`:s.ic?I(s.ic):'';$('dpic').style.background=s.bg||'transparent';$('dname').textContent=s.n;
  const dt=$('dtext');let n=0;clearInterval(DLG.tw);dt.textContent='';DLG.full=txt;DLG.tw=setInterval(()=>{n+=2;dt.textContent=txt.slice(0,n);if(n%6===0)beep(900+Math.random()*200,.02,'triangle',.008);if(n>=txt.length){clearInterval(DLG.tw);DLG.tw=null}},24)}
function nextLine(){if(!DLG)return;if(DLG.tw){clearInterval(DLG.tw);DLG.tw=null;$('dtext').textContent=DLG.full;return}DLG.i++;if(DLG.i>=DLG.lines.length)endScene();else showLine()}
function endScene(){if(!DLG)return;clearInterval(DLG.tw);const d=DLG;DLG=null;$('dlg').classList.remove('on');document.body.classList.remove('dlgon');if(!TITLE&&modal!=="settings")PAUSED=false;d.done&&d.done()}
/* ---------- 상호작용 대사 ---------- */
const BLINE={m:['물 주는 시간이 제일 좋아요!','하늘을 날면 밭이 다 보여요'],w:['킁킁… 잘 익은 냄새!','수확은 저한테 맡겨요!'],n:['플러그만 있으면 어디든 충전!','고장 나면 제가 고쳐 줄게요'],r:['오늘도 편지가 잔뜩이에요','마음을 전하는 게 우편부의 일이죠'],p:['시원~한 하루예요','배터리가 오래가요'],h:['볼주머니 가득 실었어요!','시장 아주머니가 반겨 줬어요'],t:['도토리 하나 숨겨 뒀어요','씨앗은 제가 심을게요'],o:['밤이 되면 제 시간이에요','부엉… 별이 예쁘네요'],g:['비 오는 날이 좋아요!','개굴~ 물 주러 가요'],c:['아침이다! 일어나요!','삐약! 씨앗 심기 출동!'],f:['오늘 시세 좋은데요?','흥정은 제 특기예요'],x:['뚝딱뚝딱 만들어요','든든하게 지어 드릴게요'],u:['무지개 행운을 줄게요','반짝반짝 사연 해결!'],d:['불은 안 뿜어요, 약속!','하늘 배달은 저한테!']};
const AFF_T=[5,15,30,50,80];
function petBot(k,W){const b=G.bots[k];const now=performance.now();W.hop=1;fx(W.x,W.y-1.2,'heart',6);beep(980,.06,'sine',.03,1300);
  const ln=(BLINE[k]||['고마워요!'])[Math.floor(Math.random()*2)];const pool=[ln,`${JOBS[b.job].n} 중이에요 · 배터리 ${Math.round(b.bat)}%`,'쓰다듬어 줘서 좋아요!'];sayW(W,pool[Math.floor(Math.random()*pool.length)],2.2);
  if(!W.petT||now-W.petT>12000){W.petT=now;b.aff=(b.aff||0)+1;addBotXP(k,3+b.lv);if(AFF_T.includes(b.aff)){G.tix++;toast('heart',`${CH[k].name}와 더 친해졌어요!`,`친밀도 ${b.aff} · 🎫+1`);sfx('ach')}bump()}}
const RLINE={gran:[['우리 농장 당근이 마을에서 제일 달아.','옛날엔 이 길로 매일 편지가 왔었지.'],['로봇들이 아주 싹싹하구나.','손주한테 편지를 보내고 싶은데 부탁해도 될까?'],['우편부장 덕분에 마을이 다시 살아났어.','이 은혜를 어떻게 갚나 몰라.']],
 kid:[['로봇이랑 술래잡기하고 싶어요!','저 커서 우편부장 될 거예요!'],['미르가 저를 태워 준다고 했어요!','오늘 학교에서 농장 자랑했어요!'],['우편부장님은 제 영웅이에요!','저도 언젠가 로봇을 만들 거예요.']],
 baker:[['빵은 기다림이 맛을 만들어요.','딸기잼 빵 신메뉴 준비 중이에요!'],['농장 밀가루가 정말 고소해요.','로봇들 간식으로 작은 빵을 구웠어요.'],['우리 빵이 옆 마을에서도 유명해졌대요!','우편부장님 몫은 늘 따로 챙겨 둬요.']]};
function talkRes(k){const p=PPL[k];if(p)p.cheer=.8;const h=G.hearts[k]||0,tier=Math.min(2,Math.floor(h/4)),ls=RLINE[k]?RLINE[k][tier]:['좋은 하루예요!'];const q=G.reqs.find(r=>r.who===k);
  const lines=[[k,ls[Math.floor(Math.random()*ls.length)]]];if(q)lines.push([k,`그리고… 부탁이 하나 있어요. "${q.text}"`]);else lines.push(['sys',`${RES[k].n}의 호감도 ♥ ${h}`]);
  playScene(lines,()=>{if(q)openModal('story')})}
/* ---------- 꾸미기 ---------- */
const DECO=[
 {id:'hay',n:'건초 더미',lv:1,c:40,b:1},{id:'flowerbed',n:'꽃밭',lv:1,c:60,b:2},{id:'bench',n:'나무 벤치',lv:2,c:120,b:3},{id:'mailbox',n:'빨간 우체통',lv:2,c:90,b:3},
 {id:'scarecrow',n:'허수아비',lv:3,c:140,b:3},{id:'lamp',n:'정원 가로등',lv:3,c:150,b:4},{id:'tulips',n:'튤립 화단',lv:4,c:100,b:3},{id:'birdhouse',n:'새집',lv:4,c:120,b:3},
 {id:'picnic',n:'피크닉 테이블',lv:5,c:260,b:5},{id:'mushroom',n:'버섯 친구',lv:6,c:80,b:2},{id:'arch',n:'꽃 아치',lv:8,c:900,b:12},{id:'statue',n:'모비 황금 동상',lv:10,c:1500,b:20},{id:'balloon',n:'풍선 다발',lv:12,c:1200,b:15}];
const DECO_B=Object.fromEntries(DECO.map(d=>[d.id,d]));
function drawDeco(g,id,t=0){const OL=OL2;
  if(id==='hay'){shadow(g,24,6,.2);fs(g,E(0,-12,20,13),'#F5D27A',OL,2.4);g.strokeStyle='#D9A84A';g.lineWidth=1.6;for(const y of[-18,-12,-6]){g.beginPath();g.moveTo(-16,y);g.lineTo(16,y);g.stroke()}fs(g,E(14,-12,5,11),'#E8BC5C',OL,2)}
  else if(id==='flowerbed'){fs(g,E(0,-4,26,10),'#8A5A3A',OL,2.2);for(let i=0;i<9;i++){const a=i*.7,x=Math.cos(a)*(6+i*1.5),y=-6+Math.sin(a)*4;fs(g,E(x,y-4,3.4,3.4),['#FF8FC8','#FFD84D','#B7A8FF','#FF9A6B'][i%4]);g.fillStyle='#FFE066';g.fill(E(x,y-4,1.2,1.2))}}
  else if(id==='bench'){shadow(g,30,6,.2);for(const x of[-20,16])fs(g,RR(x,-14,5,14,1.5),'#8A5A3A',OL,1.6);fs(g,RR(-26,-18,52,7,3),'#C98E58',OL,2.2);for(const x of[-22,18])fs(g,RR(x,-34,4,18,1.5),'#8A5A3A',OL,1.6);fs(g,RR(-26,-34,52,7,3),'#D9A06A',OL,2.2);fs(g,RR(-26,-26,52,5,2),'#D9A06A',OL,2)}
  else if(id==='mailbox'){shadow(g,14,4,.2);fs(g,RR(-3,-26,6,26,2),'#8A5A3A',OL,1.8);fs(g,PP('M -12 -26 L -12 -40 Q 0 -50 12 -40 L 12 -26 Z'),'#F2545B',OL,2.4);fs(g,RR(-8,-36,16,3,1.5),'#7A1E24');fs(g,RR(12,-46,3,14,1),'#FFD84D',OL,1.4)}
  else if(id==='scarecrow'){shadow(g,16,4,.2);fs(g,RR(-2.5,-52,5,52,2),'#8A5A3A',OL,1.8);fs(g,RR(-24,-40,48,5,2),'#8A5A3A',OL,1.6);fs(g,PP('M -14 -42 L 14 -42 L 11 -18 L -11 -18 Z'),'#6FA8DC',OL,2.2);fs(g,E(0,-52,9,9),'#F5D27A',OL,2.2);fs(g,PP('M -16 -56 L 16 -56 L 8 -64 L -8 -64 Z'),'#C98E58',OL,2);g.fillStyle=OL;g.fill(E(-3,-52,1.4,1.4));g.fill(E(3,-52,1.4,1.4))}
  else if(id==='lamp'){shadow(g,10,3,.2);fs(g,RR(-2.5,-56,5,56,2),'#3B4560','#1A2150',1.6);const on=dayInfo().night>.3;fs(g,RR(-8,-68,16,13,4),on?'#FFE58A':'#E8EEF5','#1A2150',2);fs(g,RR(-10,-72,20,5,2),'#3B4560');if(on){g.fillStyle='rgba(255,220,120,.25)';g.fill(E(0,-62,22,22))}}
  else if(id==='tulips'){fs(g,RR(-26,-8,52,9,4),'#8A5A3A',OL,2);for(let i=0;i<6;i++){const x=-21+i*8.4;g.strokeStyle='#5FA84A';g.lineWidth=1.6;g.beginPath();g.moveTo(x,-6);g.lineTo(x,-18);g.stroke();fs(g,PP(`M ${x-4} -22 Q ${x-4} -15 ${x} -15 Q ${x+4} -15 ${x+4} -22 L ${x+2} -19 L ${x} -23 L ${x-2} -19 Z`),['#FF6B8B','#FFD84D','#FF9A6B','#B7A8FF'][i%4],OL,1.2)}}
  else if(id==='birdhouse'){shadow(g,10,3,.2);fs(g,RR(-2.5,-46,5,46,2),'#8A5A3A',OL,1.8);fs(g,RR(-11,-64,22,18,3),'#9CD3F2',OL,2);fs(g,PP('M -15 -62 L 0 -74 L 15 -62 Z'),'#E8735A',OL,2);fs(g,E(0,-56,3.5,3.5),'#3B2A10');const by=Math.abs(Math.sin(t*3))*2;fs(g,E(10,-78-by,4.5,3.5),'#FFD84D',OL,1.2);g.fillStyle='#F2913D';g.fill(PP(`M 14 ${-78-by} l 3 1 l -3 1 z`))}
  else if(id==='picnic'){shadow(g,34,7,.2);fs(g,RR(-2,-58,4,58,2),'#8A5A3A');fs(g,PP('M -30 -54 Q 0 -74 30 -54 Z'),'#FF8FB0',OL,2.2);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(-10,-60);g.lineTo(-8,-54);g.moveTo(10,-60);g.lineTo(8,-54);g.stroke();for(const x of[-22,18])fs(g,RR(x,-14,4,14,1),'#8A5A3A',OL,1.4);fs(g,RR(-28,-20,56,7,3),'#C98E58',OL,2);g.fillStyle='#FFF';g.fill(E(-8,-22,5,2.5));fs(g,E(10,-23,4,3),'#FF6B6B')}
  else if(id==='mushroom'){for(const [x,s] of[[-7,1],[8,.75]]){g.save();g.translate(x,0);g.scale(s,s);fs(g,RR(-4,-14,8,14,3),'#FFF3DC',OL,1.8);fs(g,PP('M -13 -12 Q 0 -32 13 -12 Z'),'#F2545B',OL,2);g.fillStyle='#fff';g.fill(E(-5,-18,2.4,2));g.fill(E(4,-21,2,1.6));g.restore()}}
  else if(id==='arch'){shadow(g,40,7,.18);for(const x of[-30,26])fs(g,RR(x,-60,5,60,2),'#FFFFFF',OL,1.8);g.lineWidth=9;g.strokeStyle='#7DC985';g.beginPath();g.arc(0,-60,28,Math.PI,0);g.stroke();for(let i=0;i<=10;i++){const a=Math.PI+i/10*Math.PI;fs(g,E(Math.cos(a)*28,-60+Math.sin(a)*28,3.6,3.6),['#FF8FC8','#FFD84D','#FFFFFF','#B7A8FF'][i%4],OL,1)}}
  else if(id==='statue'){shadow(g,26,6,.2);fs(g,RR(-22,-16,44,16,3),'#D9DEE5',OL,2.2);fs(g,RR(-18,-22,36,7,2),'#C2C9D3',OL,2);g.save();g.translate(0,-22);g.scale(.42,.42);try{g.filter='sepia(1) saturate(2.4) brightness(1.08)'}catch(e){}drawRobot(g,'m',{face:'happy',a1:.6,a2:-.6,look:0});g.filter='none';g.restore();g.fillStyle='rgba(255,255,255,.7)';g.fill(E(-8,-70+Math.sin(t*2)*2,1.8,1.8))}
  else if(id==='balloon'){shadow(g,10,3,.2);fs(g,RR(-2,-8,4,8,1),'#8A5A3A');for(let i=0;i<5;i++){const a=-1.1+i*.55,bx=Math.sin(a)*22+Math.sin(t*1.5+i)*2,by=-70-Math.cos(a)*10+Math.cos(t*1.3+i)*2;g.strokeStyle='rgba(94,58,30,.5)';g.lineWidth=1;g.beginPath();g.moveTo(0,-8);g.lineTo(bx,by+10);g.stroke();fs(g,E(bx,by,9,11),['#FF6B8B','#FFD84D','#7FC8FF','#B7A8FF','#7DC985'][i],OL,1.6);g.fillStyle='rgba(255,255,255,.55)';g.fill(E(bx-3,by-4,2.4,3))}}
}

let DECO_M={on:false,hold:null,pt:null};
function decoBar(){let el=$('decobar');if(!el){el=document.createElement('div');el.id='decobar';el.className='glass';document.body.appendChild(el)}
  if(!DECO_M.on){el.style.display='none';return}el.style.display='flex';
  el.innerHTML=`<span class="dbi">${I('palette')}</span><div><b>꾸미기 모드</b><small>${DECO_M.hold?`<b>${DECO_B[DECO_M.hold].n}</b> 놓을 곳을 눌러요`:'놓인 꾸미기를 누르면 들어서 옮겨요'}</small></div>${DECO_M.hold?`<button class="btn gray sm" id="dkeep">${I('backpack')}보관</button>`:''}<button class="btn gold sm" id="ddone">${I('check')}완료</button>`;
  $('ddone').onclick=()=>decoEnd();const dk=$('dkeep');if(dk)dk.onclick=()=>{G.decoInv[DECO_M.hold]=(G.decoInv[DECO_M.hold]||0)+1;DECO_M.hold=null;decoBar();bump()}}
function decoStart(id){if(id){if(!(G.decoInv[id]>0))return;G.decoInv[id]--;}DECO_M={on:true,hold:id||null,pt:null};closeModal();decoBar();bump()}
function decoEnd(){if(DECO_M.hold)G.decoInv[DECO_M.hold]=(G.decoInv[DECO_M.hold]||0)+1;DECO_M={on:false,hold:null,pt:null};decoBar();bump();save()}
const decoOK=(x,y)=>!inLocked(x,y)&&x>.6&&y>1&&x<WW-.6&&y<WH-.3&&free(x,y)&&!G.deco.some(d=>Math.hypot(d.x-x,d.y-y)<.75);
function decoTap(w){const x=Math.round(w.x*4)/4,y=Math.round(w.y*4)/4;
  if(DECO_M.hold){if(!decoOK(x,y)){toast('triangle-alert','여기엔 놓을 수 없어요','길 · 밭 · 건물 근처는 비워 둬요');return}G.deco.push({id:DECO_M.hold,x,y});fx(x,y-.3,'spark',8);beep(700,.08,'triangle',.04,1000);
    const id=DECO_M.hold;DECO_M.hold=G.decoInv[id]>0?(G.decoInv[id]--,id):null;decoBar();bump();save();return}
  const i=G.deco.findIndex(d=>Math.abs(d.x-w.x)<.55&&w.y<d.y+.3&&w.y>d.y-1.4);if(i>=0){DECO_M.hold=G.deco[i].id;G.deco.splice(i,1);beep(500,.06,'triangle',.03);decoBar();bump()}}
/* ---------- 신규 건물 그리기 ---------- */
let NSPR=null;
function nspr(){if(!NSPR){const SO={wt:'stone',sign:'로봇 정비소',props:[['crate',76],['barrel',-76]],seed:211,chx:-34},AO={wt:'plaster',sign:'우체국 별관',awning:'#3F6E8C',props:[['mailbox',78],['pot',-76]],seed:233,lamp:1};
  NSPR={shop:sprite(190,180,95,170,g=>drawCottage(g,'#A9A9A2','#4A5468','#3E4654',SO)),shopN:sprite(190,180,95,170,g=>drawCottage(g,'#A9A9A2','#4A5468','#3E4654',{...SO,win:1})),
  annex:sprite(190,180,95,170,g=>drawCottage(g,'#E7D9C2','#A8483E','#5A4636',AO)),annexN:sprite(190,180,95,170,g=>drawCottage(g,'#E7D9C2','#A8483E','#5A4636',{...AO,win:1}))}}return NSPR}
function dGH(g){const OL=OL2;shadow(g,82,16,.2);fs(g,RR(-72,-14,144,16,5),'#C9B79A',OL,3);const dome=PP('M -66 -12 L -66 -58 Q -66 -104 0 -104 Q 66 -104 66 -58 L 66 -12 Z');
  g.save();g.clip(dome);g.fillStyle='#EAF8FF';g.fill(dome);for(const [x,y,r,c] of[[-44,-22,16,'#6FBF73'],[-16,-28,21,'#86D08A'],[16,-24,18,'#5FAE6A'],[44,-22,16,'#86D08A'],[0,-46,14,'#7DC985']]){g.fillStyle=c;g.fill(E(x,y,r,r*.8))}for(const [x,y,c] of[[-40,-30,'#FF8FA8'],[-12,-40,'#FFD84D'],[20,-32,'#FF8FA8'],[46,-28,'#B7A8FF'],[2,-52,'#FF9A6B']]){g.fillStyle=c;g.fill(E(x,y,3.2,3.2))}g.fillStyle='rgba(190,232,252,.42)';g.fill(dome);g.restore();
  g.lineWidth=3;g.strokeStyle=OL;g.stroke(dome);g.strokeStyle='rgba(94,58,30,.5)';g.lineWidth=2;for(const x of[-33,0,33]){g.beginPath();g.moveTo(x,-12);g.lineTo(x,x===0?-104:-96);g.stroke()}g.beginPath();g.moveTo(-66,-58);g.lineTo(66,-58);g.stroke();
  g.fillStyle='rgba(255,255,255,.65)';g.fill(PP('M -56 -62 Q -54 -90 -28 -98 L -24 -92 Q -46 -84 -48 -62 Z'));fs(g,RR(-12,-42,24,30,4),'rgba(255,255,255,.55)',OL,2.4)}
function dMill(g,t){const OL=OL2;shadow(g,56,13,.2);const body=PP('M -30 0 L -20 -110 L 20 -110 L 30 0 Z');fs(g,body,'#FFF4DE',OL,3);g.save();g.clip(body);g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,-120,40,130);g.restore();
  fs(g,RR(-9,-30,18,30,8),'#C98E58',OL,2.6);fs(g,E(0,-70,7,9),'#9CC3E6',OL,2.2);fs(g,PP('M -28 -106 Q 0 -148 28 -106 Z'),'#E8735A',OL,3);
  g.save();g.translate(0,-114);g.rotate(t*.8);for(let i=0;i<4;i++){g.rotate(Math.PI/2);fs(g,RR(-3,-76,6,72,3),'#B98256',OL,2);fs(g,RR(3,-74,17,54,3),'#FFFFFF',OL,2);g.strokeStyle='rgba(94,58,30,.35)';g.lineWidth=1.4;for(let k=0;k<4;k++){g.beginPath();g.moveTo(3,-66+k*13);g.lineTo(20,-66+k*13);g.stroke()}}fs(g,E(0,0,8,8),'#E8735A',OL,2.4);g.restore()}
function dFount(g,t){const OL=OL2;shadow(g,70,14,.18);fs(g,E(0,-6,62,20),'#C9CED6',OL,3);fs(g,E(0,-9,53,15),'#7CC6F2');g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.6;for(let i=0;i<3;i++){const r=((t*.5+i/3)%1);g.globalAlpha=1-r;g.beginPath();g.ellipse(0,-9,10+r*40,3+r*11,0,0,7);g.stroke()}g.globalAlpha=1;
  fs(g,RR(-7,-42,14,34,4),'#DDE2E8',OL,2.4);fs(g,E(0,-43,22,7),'#C9CED6',OL,2.4);fs(g,E(0,-44,17,4.5),'#9FD8F7');
  g.strokeStyle='rgba(170,220,252,.95)';g.lineWidth=3;g.setLineDash([7,5]);g.lineDashOffset=-t*40;for(const s of[-1,1]){g.beginPath();g.moveTo(0,-50);g.quadraticCurveTo(s*24,-76,s*40,-12);g.stroke()}g.setLineDash([]);
  for(let i=0;i<5;i++){const p=(t*1.4+i/5)%1;g.fillStyle='rgba(210,240,255,.9)';g.fill(E(Math.sin(i*2.3)*4,-50-p*22,2,2.4))}
  if(G.wishDay!==G.day){g.fillStyle='#FFE066';const s=Math.sin(t*4)*.5+.5;g.globalAlpha=.6+.4*s;g.fill(PP('M 0 -86 l 3 7 7 1 -5 5 1.5 7 -6.5 -3.5 -6.5 3.5 1.5 -7 -5 -5 7 -1 z'));g.globalAlpha=1}}
function dBee(g,t){const OL=OL2;for(const [ox,s] of[[-20,1],[22,.85]]){g.save();g.translate(ox,0);g.scale(s,s);shadow(g,24,6,.2);fs(g,RR(-20,-24,40,24,4),'#FFF1C9',OL,2.4);fs(g,RR(-19,-44,38,20,4),'#FFE08A',OL,2.4);fs(g,RR(-18,-62,36,18,4),'#FFF1C9',OL,2.4);fs(g,PP('M -25 -60 L 0 -76 L 25 -60 Z'),'#E8A040',OL,2.4);fs(g,RR(-7,-11,14,4,2),OL);g.restore()}
  for(let i=0;i<6;i++){const a=t*2.2+i*1.1,x=Math.cos(a)*(30+i*3),y=-46+Math.sin(a*1.4)*16;fs(g,E(x,y,3.4,2.6),'#FFC93C','#3B2A10',1.1);g.fillStyle='rgba(255,255,255,.85)';g.fill(E(x-1,y-3,2.2,1.5))}
  const f=Math.min(1,G.honey/honeyCap());if(f>.25){fs(g,RR(-10,-104,20,22,6),'#FFFFFF',OL,2);fs(g,RR(-8,-102+18*(1-f),16,18*f,4),'#FFB627');g.fillStyle=OL;g.font="800 9px 'Pretendard Variable',sans-serif";g.textAlign='center';if(f>=1)g.fillText('가득!',0,-108)}}
function dClock(g,t){const OL=OL2;shadow(g,46,11,.2);fs(g,RR(-26,-150,52,150,6),'#F4E4C8',OL,3);g.save();g.clip(RR(-26,-150,52,150,6));g.fillStyle='rgba(0,0,0,.06)';g.fillRect(4,-150,30,150);g.restore();
  fs(g,RR(-10,-34,20,34,9),'#C98E58',OL,2.4);fs(g,RR(-8,-78,16,20,6),'#9CC3E6',OL,2);fs(g,PP('M -34 -146 L 0 -198 L 34 -146 Z'),'#5C6BA8',OL,3);fs(g,RR(-1.5,-214,3,18,1),OL);fs(g,PP(`M 1.5 -214 L ${14+Math.sin(t*3)*2} -209 L 1.5 -204 Z`),'#FF6B8B',OL,1.2);
  fs(g,E(0,-114,19,19),'#FFFFFF',OL,3);g.strokeStyle=OL;g.lineWidth=1.6;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.moveTo(Math.cos(a)*15,-114+Math.sin(a)*15);g.lineTo(Math.cos(a)*17,-114+Math.sin(a)*17);g.stroke()}
  const hm=G.time*24,ha=(hm%12)/12*Math.PI*2-Math.PI/2,ma=(hm%1)*Math.PI*2-Math.PI/2;g.lineCap='round';g.lineWidth=3;g.beginPath();g.moveTo(0,-114);g.lineTo(Math.cos(ha)*9,-114+Math.sin(ha)*9);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(0,-114);g.lineTo(Math.cos(ma)*14,-114+Math.sin(ma)*14);g.stroke();fs(g,E(0,-114,2.4,2.4),'#F2545B')}
function dPlot(g,b,ok){g.fillStyle='rgba(120,90,50,.12)';g.fill(E(0,-4,50,15));g.setLineDash([6,5]);g.strokeStyle='rgba(94,58,30,.4)';g.lineWidth=2;g.stroke(E(0,-4,50,15));g.setLineDash([]);
  fs(g,RR(-2.5,-40,5,40,2),'#C98E58',OL2,1.8);g.save();g.shadowColor='rgba(20,24,50,.22)';g.shadowBlur=6;g.shadowOffsetY=2;fs(g,RR(-44,-62,88,30,8),ok?'#FFF4D2':'#FFFFFF');g.restore();
  g.textAlign='center';g.fillStyle=ok?'#B8761A':'#5D6283';g.font="800 10px 'Pretendard Variable',Pretendard,sans-serif";g.fillText(ok?'건설 가능!':`Lv ${b.lv} 해금`,0,-50);g.fillStyle='#232742';g.font="700 11px 'Pretendard Variable',Pretendard,sans-serif";g.fillText(b.n,0,-37)}
const honeyCap=()=>60+G.lv*12;
function drawContent(add,t,night){
  for(const id in NB){const s=NB[id],b=BB[id];if(!b)continue;const x=s.x*TS,y=s.y*TS;
    const reg=id==='mill'||id==='gh'||id==='shop'||id==='fount'?'east':'south';if(!regionOpen(reg))continue;
    if(G.built[id])add(y,()=>{if(id==='shop'||id==='annex'){const S=nspr();blit(night?S[id+'N']:S[id],x,y);return}ctx.save();ctx.translate(x,y);({gh:dGH,mill:dMill,fount:dFount,bee:dBee,clock:dClock})[id](ctx,t);ctx.restore()});
    else if(!(G.cons&&G.cons.id===id))add(y,()=>{ctx.save();ctx.translate(x,y);dPlot(ctx,b,G.lv>=b.lv&&(!b.req||G.built[b.req]));ctx.restore()})}
  for(const d of G.deco)add(d.y*TS,()=>{ctx.save();ctx.translate(d.x*TS,d.y*TS);drawDeco(ctx,d.id,t+d.x);ctx.restore()});
  if(DECO_M.on&&DECO_M.hold&&DECO_M.pt){const x=Math.round(DECO_M.pt.x*4)/4,y=Math.round(DECO_M.pt.y*4)/4,ok=decoOK(x,y);add(y*TS+1,()=>{ctx.save();ctx.translate(x*TS,y*TS);ctx.fillStyle=ok?'rgba(52,192,138,.25)':'rgba(242,84,91,.25)';ctx.fill(E(0,0,26,9));ctx.globalAlpha=.7;drawDeco(ctx,DECO_M.hold,t);ctx.restore()})}}
function drawFog(t){for(const k in REG){if(G.built[k])continue;const r=REG[k];const x0=r.x0*TS,y0=r.y0*TS,x1=r.x1*TS,y1=r.y1*TS;
  ctx.fillStyle='rgba(232,240,252,.9)';ctx.fillRect(x0,y0,x1-x0,y1-y0);ctx.fillStyle='rgba(246,249,255,.96)';
  if(k==='east')for(let y=-1;y<=r.y1+1;y+=1.3){const o=Math.sin(t*.6+y)*6;ctx.fill(E(x0+o,y*TS,44+Math.sin(y*3)*12,40))}
  else for(let x=-1;x<=r.x1+1;x+=1.3){const o=Math.sin(t*.6+x)*6;ctx.fill(E(x*TS,y0+o,40,44+Math.sin(x*3)*12))}
  for(let i=0;i<8;i++){const cx=x0+((i*0.618+t*.004)%1)*(x1-x0),cy=y0+((i*0.414)%1)*(y1-y0);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fill(E(cx,cy,120,46))}
  const b=BB[k],ok=G.lv>=b.lv,[lx,ly]=r.lab,X=lx*TS,Y=ly*TS;ctx.save();ctx.shadowColor='rgba(20,24,50,.2)';ctx.shadowBlur=14;ctx.shadowOffsetY=4;fs(ctx,RR(X-92,Y-40,184,80,18),'#FFFFFF');ctx.restore();
  ctx.textAlign='center';ctx.fillStyle='#232742';ctx.font="800 17px 'Pretendard Variable',Pretendard,sans-serif";ctx.fillText(r.n,X,Y-10);ctx.fillStyle=ok?'#B8761A':'#5D6283';ctx.font="700 12px 'Pretendard Variable',Pretendard,sans-serif";ctx.fillText(ok?'건설 메뉴에서 개척할 수 있어요':`농장 Lv ${b.lv}에 개척 가능`,X,Y+12);ctx.fillStyle='#9A9DB8';ctx.font="600 11px 'Pretendard Variable',Pretendard,sans-serif";ctx.fillText('안개 너머 새 땅이 기다려요',X,Y+29)}}
/* ---------- 탭 상호작용 ---------- */
function contentTap(w){
  const reg=inLocked(w.x,w.y);if(reg){buildTab='bld';openModal('build');return true}
  const hitN=(id,rx,top)=>{const s=NB[id];return Math.abs(w.x-s.x)<rx&&w.y<s.y+.4&&w.y>s.y-top};
  if(G.built.fount&&hitN('fount',1.5,1.6)){if(G.wishDay===G.day){floatAt(NB.fount.x,NB.fount.y-2,'소원은 하루에 한 번!','#5D6283',1.4);return true}G.wishDay=G.day;const r=Math.random();let txt;
    if(r<.6){const c=100+G.lv*40;G.coins+=c;txt=`💰+${c}`}else if(r<.85){G.tix+=2;txt='🎫+2'}else{G.gear+=15;txt='🔩+15'}fx(NB.fount.x,NB.fount.y-1.2,'spark',20);sfx('ach');toast('sparkles','분수에 소원을 빌었어요',txt+' · 내일 또 빌 수 있어요');bump();save();return true}
  if(G.built.bee&&hitN('bee',1.6,1.8)){const v=Math.floor(G.honey)*3;if(v<3){floatAt(NB.bee.x,NB.bee.y-2,'꿀이 모이는 중…','#B8761A',1.2);return true}G.coins+=v;G.cnt.earn=(G.cnt.earn||0)+v;G.honey=0;floatAt(NB.bee.x,NB.bee.y-2.2,`꿀 판매 +${v}💰`,'#B8761A',1.6);fx(NB.bee.x,NB.bee.y-1,'spark',10);sfx('coin');bump();return true}
  if(G.built.mill&&hitN('mill',1.3,3.4))return openModal('market'),true;
  if(G.built.shop&&hitN('shop',1.8,3.4))return openModal('team'),true;
  if(G.built.annex&&hitN('annex',1.8,3.4))return openModal('story'),true;
  if(G.built.clock&&hitN('clock',1,4.2))return openModal('missions'),true;
  if(G.built.gh&&hitN('gh',1.6,2.2)){toast('flower-2','유리 온실',`작물 성장 속도 ×${growMul().toFixed(2)}`);return true}
  for(const id in NB){const b=BB[id];if(!G.built[id]&&hitN(id,1,1.4)&&!inLocked(NB[id].x,NB[id].y)){buildTab='bld';openModal('build');return true}}
  return false}
/* ---------- 매 프레임 ---------- */
let ctT=0;
function contentTick(dt){if(TITLE)return;
  if(G.built.bee)G.honey=Math.min(honeyCap(),G.honey+dt*(.25+G.lv*.02));
  if(!G.daily||G.daily.d!==G.day){if(G.daily&&G.built.fount&&G.daily.d!==G.day){G.tix+=2}newDaily()}
  if(!G.goal)G.goal=newGoal(0);
  ctT-=dt;if(ctT>0)return;ctT=1;
  if(!modal&&!DLG&&!pulling&&!DECO_M.on&&$('title').classList.contains('hide')){const s=STORY.find(s=>!G.story[s.id]&&s.when());if(s){G.story[s.id]=1;save();playScene(s.l,()=>{const tx=s.id==='c0'?3:2;G.tix+=tx;toast('book-open',`${s.t} 완료`,`스토리 보상 🎫+${tx}`);bump()},s.t)}}}
/* ---------- HUD 목표 카드 ---------- */
function goalHTML(){const g=G.goal;if(!g)return'';const p=goalP(g),done=p>=g.n,r=goalRw(g);
  return`<div class="goal glass${done?' done':''}" id="goalc"><div class="gh">${I('flag')}<span>목표</span><span class="sp"></span><span class="gd${dailyLeft()?' on':''}">${I('calendar-check')}일일 ${G.daily?G.daily.m.filter(m=>m.cl).length:0}/3</span></div><div class="gt">${g.t}</div><div class="gbar"><i style="width:${p/g.n*100}%"></i></div><div class="gf"><span>${p.toLocaleString()} / ${g.n.toLocaleString()}</span>${done?`<button class="btn gold sm" id="gclaim">보상 받기</button>`:`<span class="rw">${ICON.coin}${r.c} ${ICON.ticket}${r.t}</span>`}</div></div>`}
function bindGoal(){const c=$('goalc');if(!c)return;c.onclick=()=>openModal('missions');const b=$('gclaim');if(b)b.onclick=e=>{e.stopPropagation();claimGoal()}}
