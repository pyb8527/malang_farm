let allocPend=null,gtab='bot',bagF='all',botTab='grow',teamF='all',bagSel=null,payMode=null,rateOpen=false,buildTab='bld';
const JI={water:'droplet',harvest:'shopping-basket',plant:'sprout',market:'truck',build:'hammer',quest:'mail',rest:'moon',all:'sparkles'};
const RORD=['SSR','SR','R','N'];
const resetCost=b=>10+b.lv;
const itemSort=(a,b)=>(RORD.indexOf(EB[a.id].r)-RORD.indexOf(EB[b.id].r))||((b.lv||0)-(a.lv||0))||a.id.localeCompare(b.id)||(a.uid-b.uid);
function itemStatTxt(it){const e=EB[it.id],m=enh(it);let t=Object.entries(e.st).map(([k,v])=>`${STATN[STATK.indexOf(k)]} +${Math.round(v*m*10)/10}`).join(' · ');if(it.sub)t+=` · <span style="color:var(--violet)">✦${STATN[STATK.indexOf(it.sub.s)]} +${it.sub.v}</span>`;if(e.d)t+=' · '+e.d;return t}
function derived(k,pend){const st=i=>stat(k,i,pend[i]);
  const spd=Math.min(5.5,1.5+st(0)*.13),wk=8/(st(2)+3),dr=6/(st(3)+1),lk=Math.min(.6,(st(4)*.025+(k==='w'?.075:0))*(k==='u'?2:1)),carry=Math.round((6+st(1)*1.2+eqSp(k,'carry'))*(k==='h'?2:1)),bld=(st(1)+3)/8;
  return[['footprints','이동 속도',spd.toFixed(2)+'칸/초'],['timer','작업 시간',Math.round(wk*100)+'%'],['battery-medium','배터리 소모',Math.round(dr*100)+'%'],['clover','행운 확률',Math.round(lk*100)+'%'],['package','배달 적재',carry+'개'],['hammer','건설 속도',Math.round(bld*100)+'%']].map(([ic,a,b])=>`<div>${I(ic)}${a}<b>${b}</b></div>`).join('')}
const dismVal=it=>{const r=EB[it.id].r,m=1+(it.lv||0)*.6;return{g:Math.round({N:2,R:5,SR:12,SSR:30}[r]*m),c:Math.round({N:20,R:60,SR:180,SSR:500}[r]*m)}};
const enhCost=it=>{const rm={N:1,R:2,SR:4,SSR:8}[EB[it.id].r];return{g:(it.lv+1)*rm,c:(it.lv+1)*rm*40}};
const enhRate=it=>[1,1,1,1,1,.9,.8,.7,.6,.5][it.lv]||0;
const eqOwner=uid=>{for(const k in G.bots)for(const s in G.bots[k].eq)if(G.bots[k].eq[s]===uid)return k;return null};
function sideHTML(){const it=bagSel!=null&&itemOf(bagSel);
  if(!it)return`<div class="side"><div class="empty">${I('backpack')}장비를 고르면<br>여기서 자세히 보고 강화할 수 있어요</div></div>`;
  const e=EB[it.id],ow=eqOwner(it.uid),cst=enhCost(it),rt=enhRate(it),mx=it.lv>=10,dv=dismVal(it);
  const rows=Object.entries(e.st).map(([sk,v])=>`<div><span>${STATN[STATK.indexOf(sk)]}</span><b>+${Math.round(v*enh(it)*10)/10}${mx?'':` <span class="plus" style="font-size:11px">→ ${Math.round(v*(1+.15*(it.lv+1))*10)/10}</span>`}</b></div>`).join('')+(it.sub?`<div class="subo"><span>보조 옵션</span><b>${STATN[STATK.indexOf(it.sub.s)]} +${it.sub.v}</b></div>`:'')+(e.d?`<div><span>효과</span><b style="font-weight:700;text-align:right">${e.d}</b></div>`:'');
  return`<div class="side"><div class="stop b${e.r}" style="background:radial-gradient(100% 90% at 50% 100%,#fff,color-mix(in srgb,var(--rc) 22%,#fff))"><button class="lockb${it.lock?' on':''}" id="lk" title="${it.lock?'잠금 풀기':'잠그기'}" style="position:absolute;right:12px;top:12px">${I(it.lock?'lock':'lock-open')}</button>
    <div class="big ench" id="ebig"><img src="${TH.eq[e.id]}" alt=""></div><div class="ttl">${e.n}${it.lv?`<span class="elv">+${it.lv}</span>`:''}</div><div class="meta"><span class="rar r${e.r}">${e.r}</span>${SLOTN[e.slot]} 장비 · ${ow?`<span style="color:var(--mint)">${CH[ow].name} 장착 중</span>`:'장착 안 함'}</div></div>
    <div class="sbody"><div class="kv">${rows}</div>
      <div class="sec" style="margin-top:14px">강화 +${it.lv} / +10<span class="sp"></span>${mx?'':`<span style="color:${rt<1?'var(--red)':'var(--mint)'}">성공 ${Math.round(rt*100)}%</span>`}</div><div class="enbar">${Array.from({length:10},(_,i)=>`<i class="${i<it.lv?'on':''}"></i>`).join('')}</div>
      ${mx?'<div style="text-align:center;font-weight:800;padding:8px">최대 강화 달성!</div>':`<button class="btn gold" id="enh" style="width:100%;height:48px;margin-top:4px" ${G.gear<cst.g||G.coins<cst.c?'disabled':''}>${I('hammer')}강화하기<small style="display:inline-flex;align-items:center;gap:3px;margin-left:4px">${ICON.gear}${cst.g} ${ICON.coin}${cst.c.toLocaleString()}</small></button><div class="rate" style="margin-top:6px;text-align:center">실패해도 장비와 단계는 그대로예요</div>`}
      <div class="row" style="margin-top:12px"><button class="btn gray sm" id="dism" style="flex:1" ${it.lock||ow?'disabled':''}>${I('recycle')}분해<small style="display:inline-flex;align-items:center;gap:2px">${ICON.gear}${dv.g} ${ICON.coin}${dv.c}</small></button></div>
      ${ow||it.lock?`<div class="rate" style="text-align:center;font-size:11px">${ow?'장착 중인':'잠긴'} 장비는 분해할 수 없어요</div>`:''}</div></div>`}
function invHTML(){
  const F=[['all','전체'],['hat','모자'],['tool','도구'],['back','등']];
  const list=G.items.filter(it=>bagF==='all'||EB[it.id].slot===bagF).sort(itemSort);
  if(bagSel!=null&&!itemOf(bagSel))bagSel=null;
  return`<div class="bagw"><div class="bagl"><div class="tbar"><div class="tabs">${F.map(([f,n])=>`<button class="${bagF===f?'on':''}" data-f="${f}">${n}</button>`).join('')}</div><span class="cnt"><b>${G.items.length}</b>개</span><span class="sp"></span><button class="btn gray sm" id="bulkN">${I('recycle')}N등급 일괄 분해</button><button class="btn blue sm" id="goeq">${I('gift')}장비 뽑기</button></div>`+
  (list.length?'<div class="igrid">'+list.map(it=>{const e=EB[it.id],ow=eqOwner(it.uid);return`<div class="icell b${e.r}${it.uid===bagSel?' on':''}" data-it="${it.uid}"><div class="ia bg${e.r}"><img src="${TH.eq[e.id]}" alt="">${it.lv?`<span class="plv">+${it.lv}</span>`:''}${it.lock?`<span class="ilock">${I('lock')}</span>`:''}${ow?`<img class="iown" src="${TH.bot[ow]}" style="background:${CH[ow].m}" alt="">`:''}</div><div class="inm">${e.n}</div></div>`}).join('')+'</div>'
   :`<div class="side" style="flex:1"><div class="empty">${I('package')}장비가 없어요<br>장비 캡슐에서 뽑을 수 있어요</div></div>`)+`</div>${sideHTML()}</div>`}
function bindInv(B){
  B.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{bagF=b.dataset.f;renderModal()});
  B.querySelectorAll('[data-it]').forEach(el=>el.onclick=()=>{bagSel=+el.dataset.it;sfx('open');renderModal()});
  $('goeq').onclick=()=>{gtab='eq';openModal('gacha')};
  $('bulkN').onclick=()=>{const del=G.items.filter(it=>EB[it.id].r==='N'&&!it.lock&&!eqOwner(it.uid)&&!it.lv);if(!del.length){toast('recycle','분해할 N등급 장비가 없어요','잠긴 장비 · 장착 중 · 강화한 장비는 빼고 분해해요');return}
    let gg=0,cc=0;del.forEach(it=>{const v=dismVal(it);gg+=v.g;cc+=v.c});
    ask({t:`N등급 장비 ${del.length}개를 분해할까요?`,d:`부품 ${gg}개와 코인 ${cc.toLocaleString()}을 받아요.<br>잠긴 장비 · 장착 중 · 강화한 장비는 빼요.`,ok:'분해하기',ic:'recycle'},()=>{G.items=G.items.filter(it=>!del.includes(it));G.gear+=gg;G.coins+=cc;toast('recycle','한꺼번에 분해',`${del.length}개 → 🔩${gg} · 💰${cc}`);sfx('coin');bump();renderModal()})};
  const it=bagSel!=null&&itemOf(bagSel);if(!it)return;const e=EB[it.id],ow=eqOwner(it.uid),cst=enhCost(it),rt=enhRate(it),dv=dismVal(it);
  const eb=$('enh');if(eb)eb.onclick=()=>{if(G.gear<cst.g||G.coins<cst.c)return;G.gear-=cst.g;G.coins-=cst.c;const ok=Math.random()<rt;
    if(ok){it.lv++;sfx('up');G.cnt.enh=Math.max(G.cnt.enh||0,it.lv)}else sfx('fail');
    bump();renderModal();const b2=$('ebig');b2.classList.add(ok?'go':'no');const fx2=document.createElement('div');fx2.className='efx';fx2.style.color=ok?'#F5A524':'#8A8FB0';fx2.textContent=ok?`강화 성공! +${it.lv}`:'강화 실패…';b2.parentNode.appendChild(fx2)};
  $('lk').onclick=()=>{it.lock=!it.lock;bump();renderModal()};
  $('dism').onclick=()=>{if(it.lock||ow)return;ask({t:`${e.n}${it.lv?' +'+it.lv:''}을(를) 분해할까요?`,d:`부품 ${dv.g}개와 코인 ${dv.c.toLocaleString()}을 받아요.`,ok:'분해하기',danger:EB[it.id].r==='SSR'||EB[it.id].r==='SR'?1:0,ic:'recycle'},()=>{G.items=G.items.filter(i=>i!==it);G.gear+=dv.g;G.coins+=dv.c;bagSel=null;sfx('coin');toast('recycle','분해 완료',`${e.n} → 🔩${dv.g} · 💰${dv.c}`);bump();renderModal()})};
}
let pulling=false;
function doPull(n,mode){if(pulling)return;const kind=gtab;const out=pull(n,mode,kind);if(!out)return;pulling=true;
  const best=out.some(o=>o.rar==='SSR')?'SSR':out.some(o=>o.rar==='SR')?'SR':out.some(o=>o.rar==='R')?'R':'N';
  const RV=$('reveal'),oc={SSR:'#FFC53D',SR:'#B07CF0',R:'#5FA8EA',N:'#C9D0DC'}[best];
  RV.innerHTML=`<div class="rv-rays"></div><button class="skip" id="rvskip">건너뛰기${I('fast-forward')}</button><div class="orb" id="orb" style="--oc:${oc}"></div><div class="hint">눌러서 열기</div>`;RV.classList.add('on');
  [300,360,420,480,560].forEach((f,i)=>setTimeout(()=>beep(f,.09,'square',.03),i*150));
  let opened=false,skip=false,fast=false,auto=setTimeout(()=>open(),best==='SSR'?2600:2000);
  const finish=()=>{pulling=false;RV.classList.remove('on');RV.innerHTML='';
    const nb=out.filter(o=>o.type==='bot'&&o.isNew);if(nb.length)toast('bot',`${nb.map(o=>CH[o.id].name).join(', ')} 합류!`,'농장으로 걸어오고 있어요');
    if(G.tut===4)G.tut=5;bump();if(modal==='gacha')renderModal()};
  function open(){if(opened)return;opened=true;clearTimeout(auto);const orb=$('orb');if(orb)orb.classList.add('burst');
    const f=$('flash');f.style.background=best==='SSR'?'radial-gradient(circle,#FFFBE0,#FFD66B 45%,#FF8FC8)':best==='SR'?'radial-gradient(circle,#F3E6FF,#B07CF0)':'#fff';f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
    if(best==='SSR')sfx('ssr');else beep(best==='SR'?990:660,.3,'sine',.06,best==='SR'?1500:1000);
    setTimeout(()=>{
      RV.innerHTML=`<div class="rv-rays"></div><button class="skip" id="rvskip">모두 보기${I('fast-forward')}</button><div class="rvtitle" id="rvt">${best==='SSR'?'SSR 획득!':best==='SR'?'SR 획득!':'뽑기 결과'}</div><div class="rvgrid${n===1?' one':''}">`+out.map(o=>{const isBot=o.type==='bot';const img=isBot?TH.botL[o.id]:TH.eq[o.id];const nm=isBot?CH[o.id].name:EB[o.id].n;const it=!isBot&&itemOf(o.uid);
        const sub=isBot?(o.isNew?`${I('sparkles')}새 친구!`:o.star?`각성 ★${o.star}`:`🔩+${o.gear}`):`${SLOTN[EB[o.id].slot]}${it&&it.sub?` · ✦${STATN[STATK.indexOf(it.sub.s)]}+${it.sub.v}`:''}`;
        return`<div class="rv b${o.rar}${isBot?'':' eq'}"><div class="art${isBot?'':' bg'+o.rar}" ${isBot?`style="background:radial-gradient(120% 90% at 50% 100%,#fff,${CH[o.id].m} 75%,${CH[o.id].s})"`:''}><span class="rar r${o.rar}">${o.rar}</span>${o.isNew?'<span class="new">NEW</span>':''}<img src="${img}" alt=""></div><div class="plate"><b>${nm}</b><small>${sub}</small></div></div>`}).join('')+
        `</div><div class="rvfoot" id="rvf"><button class="btn gray lg" id="rvok">확인</button>${mode!=='f'?`<button class="btn gold lg" id="rvagain">${I('rotate-ccw')}${n}회 더 뽑기</button>`:''}</div>`;
      const cards=[...RV.querySelectorAll('.rv')];let i=0;
      const showAll=()=>{skip=true;cards.forEach(c=>c.classList.add('show'));$('rvt').classList.add('on');$('rvf').classList.add('on');const sk=$('rvskip');if(sk)sk.remove()};
      $('rvskip').onclick=showAll;setTimeout(()=>$('rvt')&&$('rvt').classList.add('on'),100);
      const step=()=>{if(skip||!cards[i])return;cards[i].classList.add('show');const r=out[i].rar;if(r==='SSR'||r==='SR')beep(r==='SSR'?1400:1100,.14,'triangle',.05);else beep(700+i*30,.04,'triangle',.02);i++;if(i<cards.length)setTimeout(step,r==='SSR'?520:150);else setTimeout(showAll,250)};
      if(fast)showAll();else setTimeout(step,200);
      $('rvok').onclick=finish;const ag=$('rvagain');if(ag)ag.onclick=()=>{finish();setTimeout(()=>doPull(n,mode),60)};
    },380)}
  $('orb').onclick=open;$('rvskip').onclick=()=>{fast=true;open()};
}
