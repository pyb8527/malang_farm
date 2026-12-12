  if(modal==='team'){$('wtitle').innerHTML=I('bot')+'로봇 도감';
    const own=ORDER.filter(k=>G.bots[k]).length,RK=['SSR','SR','R','N'];
    let ks=[...ORDER].sort((a,b)=>(!!G.bots[b]-!!G.bots[a])||(RK.indexOf(CH[a].r)-RK.indexOf(CH[b].r))||((G.bots[b]?power(b):0)-(G.bots[a]?power(a):0)));
    if(teamF==='own')ks=ks.filter(k=>G.bots[k]);else if(teamF!=='all')ks=ks.filter(k=>CH[k].r===teamF);
    B.innerHTML=`<div class="tbar"><div class="tabs">${[['all','전체'],['own','보유'],['SSR','SSR'],['SR','SR'],['R','R']].map(([f,n])=>`<button data-tf="${f}" class="${teamF===f?'on':''}">${n}</button>`).join('')}</div><span class="cnt">수집 <b>${own}</b> / ${ORDER.length}</span><span class="sp"></span><button class="btn pink" id="gogacha">${I('gift')}로봇 뽑기</button></div><div class="rgrid">`+ks.map(k=>{const b=G.bots[k],c=CH[k];
      return`<div class="rc b${c.r}${b?'':' no'}" data-k="${k}"><div class="art" style="background:${b?`radial-gradient(120% 90% at 50% 100%,#fff,${c.m} 75%,${c.s})`:'radial-gradient(120% 90% at 50% 100%,#F7F4EE,#E6E1D8)'}"><span class="rar r${c.r}">${c.r}</span>${b?`<span class="pw">${I('zap')}${power(k).toLocaleString()}</span>`:''}<img src="${TH.botL[k]}" alt=""></div>${b&&b.pts>0?`<span class="ptdot2">+${b.pts}</span>`:''}<div class="plate"><div class="nm">${b?c.name:'???'}${b?`<span class="stars" style="font-size:11px">${stars(b.star)}</span>`:I('lock')}</div><div class="lv">${b?`Lv ${b.lv} · ${I(JI[b.job])}${JOBS[b.job].n}`:(JOIN[k]?`농장 Lv ${JOIN[k]}에 합류`:`${c.sp} 로봇 · 캡슐`)}</div></div></div>`}).join('')+'</div>';
    $('gogacha').onclick=()=>{gtab='bot';openModal('gacha')};
    B.querySelectorAll('[data-tf]').forEach(bt=>bt.onclick=()=>{teamF=bt.dataset.tf;renderModal()});
    B.querySelectorAll('.rc').forEach(el=>el.onclick=()=>{const k=el.dataset.k;if(G.bots[k])openModal('bot',k);else toast('lock',`${CH[k].name} · ${CH[k].sp} 로봇 (${CH[k].r})`,CH[k].pas)});
  }
  else if(modal==='bag'){$('wtitle').innerHTML=I('backpack')+'장비 가방';B.innerHTML=invHTML();bindInv(B)}
  else if(modal==='bot'){const k=marg,b=G.bots[k],c=CH[k],W=R[k];if(!b){closeModal();return}$('wtitle').innerHTML=I('bot')+'로봇 정보';
    const cap=capLv(b),nxt=b.lv*12,maxed=b.lv>=cap;
    const own=ORDER.filter(x=>G.bots[x]);const idx=own.indexOf(k);
    const trXP=Math.ceil(b.lv*12*.5),trainG=Math.max(2,Math.ceil(b.lv/2)),trainC=b.lv*45;
    const pend=allocPend&&allocPend.k===k?allocPend.a:[0,0,0,0,0];const used=pend.reduce((a,v)=>a+v,0);const left=(b.pts||0)-used;
    const mx=Math.max(16,...[0,1,2,3,4].map(i=>stat(k,i,pend[i])));
    let body='';
    if(botTab==='grow'){
      body=`<div class="card2"><h4>${I('dumbbell')}훈련<span class="sp"></span><small>1회 +${trXP} XP · 일을 해도 자라요</small></h4><div class="trn"><button class="btn blue" id="trg" ${maxed||G.gear<trainG?'disabled':''}>부품으로 훈련<small>${ICON.gear}${trainG}</small></button><button class="btn gold" id="trc" ${maxed||G.coins<trainC?'disabled':''}>코인으로 훈련<small>${ICON.coin}${trainC.toLocaleString()}</small></button></div>${maxed?`<div class="sub" style="font-size:12px;font-weight:600;margin-top:8px">${b.star<5?'최대 레벨이에요. 같은 로봇을 캡슐에서 또 만나면 각성해서 +10 레벨까지 더 자라요.':'최고 각성 · 최대 레벨 달성!'}</div>`:''}</div>
      <div class="card2"><h4>${I('chart-column')}능력치<span class="sp"></span>${left>0?`<span class="ptbox">남은 포인트 ${left}</span>`:'<small>레벨업마다 포인트 +1</small>'}</h4>
      <div class="stats"><canvas id="radar" width="340" height="320" style="width:100%"></canvas><div><div class="alloc">${STATN.map((n,i)=>{const base=statBase(k,i),al=(b.alloc[i]+pend[i])*.5,tot=stat(k,i,pend[i]);const w=x=>Math.min(100,x/mx*100);
        return`<div class="al"><span>${n}</span><div class="bar2"><i style="width:${w(tot)}%;background:#9EE6C3"></i><i style="width:${w(base+al)}%;background:${pend[i]?'#FFB627':'#FFD98A'}"></i><i style="width:${w(base)}%;background:var(--navy)"></i></div><button class="m" data-al="${i}" data-d="-1" ${pend[i]?'':'disabled'} aria-label="빼기">${I('minus')}</button><button data-al="${i}" data-d="1" ${left>0?'':'disabled'} aria-label="더하기">${I('plus')}</button><b>${tot}${pend[i]?'<span class="plus" style="font-size:10px"> ▲</span>':''}</b></div>`}).join('')}</div>
        <div class="legend"><span><i style="background:var(--navy)"></i>기본</span><span><i style="background:#FFD98A"></i>배분</span><span><i style="background:#9EE6C3"></i>장비</span></div>
        <div class="row" style="margin-top:10px;gap:6px">${used?`<button class="btn" id="alok">${I('check')}확정</button><button class="btn gray" id="alno">취소</button>`:''}${!used&&left>1?`<button class="btn blue sm" id="alauto">${I('wand-sparkles')}자동 배분</button>`:''}${!used&&b.alloc.some(v=>v)?`<button class="btn gray sm" id="alreset">${I('rotate-ccw')}초기화 · ${ICON.gear}${resetCost(b)}</button>`:''}</div></div></div></div>
      <div class="card2"><h4>${I('info')}세부 능력</h4><div class="drv">${derived(k,pend)}</div></div>`;
    }else if(botTab==='gear'){
      const slot=eqPick;
      body=`<div class="card2"><h4>${I('gem')}장착 장비<span class="sp"></span><small>칸을 눌러 바꿔요</small></h4><div class="eqs">${['hat','tool','back'].map(s=>{const it=b.eq[s]&&itemOf(b.eq[s]);return`<div class="eqslot${it?' has b'+EB[it.id].r:''}${slot===s?' on':''}" data-slot="${s}"><span class="sl">${SLOTN[s]}</span>${it?`<img src="${TH.eq[it.id]}"><div>${EB[it.id].n}${it.lv?`<span class="en">+${it.lv}</span>`:''}</div>`:`${I('plus')}<div>비어 있음</div>`}</div>`}).join('')}</div></div>`;
      if(slot){const items=G.items.filter(i=>EB[i.id].slot===slot).sort(itemSort);
        body+=`<div class="card2"><h4>${SLOTN[slot]} 장비 고르기<span class="sp"></span>${b.eq[slot]?`<button class="btn gray sm" data-un="1">${I('x')}해제</button>`:''}</h4><div class="plist">`+
        (items.length?items.map(it=>{const e=EB[it.id],ow=eqOwner(it.uid);return`<div class="pi b${e.r}${ow===k?' cur':''}" data-eq="${it.uid}"><div class="th"><img src="${TH.eq[e.id]}"></div><div class="bd"><b>${e.n}${it.lv?`<span class="elv">+${it.lv}</span>`:''}</b> <span class="rar r${e.r}" style="position:static;display:inline-block">${e.r}</span><div>${itemStatTxt(it)}</div></div>${ow===k?'<span class="tag">장착 중</span>':ow?`<span class="tag" style="background:#EEF1FF;color:var(--navy)">${CH[ow].name}</span>`:''}</div>`}).join(''):`<div class="sub" style="text-align:center;padding:18px;font-weight:600">이 칸에 맞는 장비가 없어요.<br><button class="btn blue sm" id="goeq2" style="margin-top:10px">${I('gift')}장비 캡슐 보러 가기</button></div>`)+'</div></div>';
      }
    }else{
      body=`<div class="card2"><h4>${I('sparkles')}고유 능력</h4><div class="pas"><b>${c.pas.split(':')[0]}</b>${c.pas.includes(':')?' — '+c.pas.split(':').slice(1).join(':'):''}<br>특기: <b>${c.job==='all'?'밤에는 모든 일':JOBS[c.job].n}</b> · 특기 일을 하면 더 빨라요</div></div>
      <div class="card2"><h4>${I('clipboard-list')}맡길 일</h4><div class="jobs">${Object.entries(JOBS).map(([j,J])=>`<button class="job${b.job===j?' on':''}" data-j="${j}">${I(JI[j])}${J.n}${c.job===j||(c.job==='all'&&j!=='rest')?'<span class="star">특기</span>':''}</button>`).join('')}</div></div>`;
    }
    B.innerHTML=`<div class="bd2"><div class="hero"><div class="hbg" style="background:radial-gradient(90% 60% at 50% 78%,#fff 0%,${c.m} 58%,${c.s} 100%)"></div>
      ${own.length>1?`<button class="navb l" id="prevb" title="이전 로봇">${I('chevron-left')}</button><button class="navb r" id="nextb" title="다음 로봇">${I('chevron-right')}</button>`:''}
      <div class="htop"><span class="rar r${c.r}">${c.r}</span><div class="hname">${c.name}</div><div class="hsp">${c.en} · ${c.sp} 로봇 · ${idx+1}/${own.length}</div><div class="stars">${stars(b.star)}</div><div class="cp">${I('zap')}종합 능력 ${power(k).toLocaleString()}</div></div>
      <canvas id="detc" width="600" height="660"></canvas>
      <div class="hfoot"><div class="hlv"><b>Lv ${b.lv}<small>/ ${cap}</small></b><span>${maxed?(b.star<5?'각성하면 최대 레벨 +10':'최고 각성'):`${Math.floor(b.xp)} / ${nxt} XP`}</span></div><div class="xp"><i style="width:${maxed?100:b.xp/nxt*100}%"></i></div><div style="font-size:11.5px;color:var(--ink2);font-weight:600;display:flex;align-items:center;gap:5px">${I('battery-medium')}${Math.round(b.bat)}% · ${W?W.status:''}</div></div></div>
      <div class="pane"><div class="ptabs"><div class="tabs">${[['grow','성장','dumbbell'],['gear','장비','gem'],['job','업무','clipboard-list']].map(([t,n,ic])=>`<button data-bt="${t}" class="${botTab===t?'on':''}">${I(ic)}${n}</button>`).join('')}</div></div><div class="pbody">${body}</div></div></div>`;
    detCanvas=$('detc');const rc=$('radar');if(rc)radar(rc,k,pend);
    B.querySelectorAll('[data-bt]').forEach(bt=>bt.onclick=()=>{botTab=bt.dataset.bt;eqPick=null;renderModal()});
    const pv=$('prevb');if(pv){pv.onclick=()=>openModal('bot',own[(idx-1+own.length)%own.length]);$('nextb').onclick=()=>openModal('bot',own[(idx+1)%own.length])}
    const tg=$('trg');if(tg){tg.onclick=()=>{if(G.gear<trainG||maxed)return;G.gear-=trainG;addBotXP(k,trXP);sfx('up');renderModal()};$('trc').onclick=()=>{if(G.coins<trainC||maxed)return;G.coins-=trainC;addBotXP(k,trXP);sfx('up');renderModal()}}
    B.querySelectorAll('[data-al]').forEach(bt=>bt.onclick=()=>{if(!allocPend||allocPend.k!==k)allocPend={k,a:[0,0,0,0,0]};const i=+bt.dataset.al,d=+bt.dataset.d;const l=(b.pts||0)-allocPend.a.reduce((a,v)=>a+v,0);if(d>0&&l<=0)return;if(d<0&&allocPend.a[i]<=0)return;allocPend.a[i]+=d;beep(d>0?820:600,.05,'triangle',.03);renderModal()});
    const ok=$('alok');if(ok)ok.onclick=()=>{for(let i=0;i<5;i++)b.alloc[i]+=allocPend.a[i];b.pts-=allocPend.a.reduce((a,v)=>a+v,0);allocPend=null;sfx('up');if(W){W.hop=1;fx(W.x,W.y-.8,'spark',12)}bump();renderModal()};
    const no=$('alno');if(no)no.onclick=()=>{allocPend=null;renderModal()};
    const rs=$('alreset');if(rs)rs.onclick=()=>{const cst=resetCost(b);if(G.gear<cst){toast('triangle-alert','부품이 부족해요','장비를 분해하면 부품을 얻어요');return}ask({t:'능력치 배분을 초기화할까요?',d:`부품 ${cst}개를 써서 ${c.name}의 포인트를 모두 돌려받아요.`,ok:'초기화',ic:'rotate-ccw'},()=>{G.gear-=cst;b.pts+=b.alloc.reduce((a,v)=>a+v,0);b.alloc=[0,0,0,0,0];bump();renderModal()})};
    const au=$('alauto');if(au)au.onclick=()=>{const w=CH[k].base,tot=w.reduce((a,v)=>a+v,0);allocPend={k,a:w.map(v=>Math.floor(b.pts*v/tot))};let l=b.pts-allocPend.a.reduce((a,v)=>a+v,0);const ord=[0,1,2,3,4].sort((x,y)=>w[y]-w[x]);let i=0;while(l-->0)allocPend.a[ord[i++%5]]++;renderModal()};
    B.querySelectorAll('[data-slot]').forEach(el=>el.onclick=()=>{eqPick=eqPick===el.dataset.slot?null:el.dataset.slot;renderModal()});
    B.querySelectorAll('[data-eq]').forEach(el=>el.onclick=()=>{const uid=+el.dataset.eq,slot=eqPick;const ow=eqOwner(uid);if(ow===k)return;if(ow)G.bots[ow].eq[slot]=null;b.eq[slot]=uid;W&&(W.hop=1);sfx('equip');bump();renderModal()});
    const un=B.querySelector('[data-un]');if(un)un.onclick=()=>{b.eq[eqPick]=null;bump();renderModal()};
    const g2=$('goeq2');if(g2)g2.onclick=()=>{gtab='eq';openModal('gacha')};
    B.querySelectorAll('[data-j]').forEach(bt=>bt.onclick=()=>{b.job=bt.dataset.j;if(W){const busy=W.st==='away'||W.st==='charge'||W.st==='queue'||W.dock>=0||W.coins>0||Object.keys(W.carry).length||W.hold==='crate';if(!busy){freeRes(W);W.st='idle';W.route=[];W.then=null;W.cd=0;W.hold=null;G.reqs.forEach(q=>{if(q.taken===k)q.taken=null})}sayW(W,`${JOBS[b.job].e} ${JOBS[b.job].n} 맡을게요!`,1.8)}bump();renderModal()});
  }
  else if(modal==='gacha'){$('wtitle').innerHTML=I('gift')+'말랑 캡슐';
    const isB=gtab==='bot',PM=PITY[gtab],pity=isB?G.pity:G.pityE,cost=isB?300:150;
    if(!payMode)payMode=G.tix>0?'t':'c';
    const ssr=isB?ORDER.filter(k=>CH[k].r==='SSR'):EQUIP.filter(e=>e.r==='SSR').map(e=>e.id);
    const fimg=x=>isB?TH.botL[x]:TH.eq[x],fname=x=>isB?CH[x].name:EB[x].n;
    const feat=[ssr[0],ssr[1],ssr[2]].filter(Boolean).map(x=>`<img src="${fimg(x)}" alt="">`).join('');
    const pool=isB?BOT_POOL:EQ_POOL,sum=pool.reduce((a,p)=>a+p[3],0);
    const price=(n)=>payMode==='t'?`${ICON.ticket}${n}`:`${ICON.coin}${(cost*(n===10?9:1)).toLocaleString()}`;
    B.innerHTML=`<div class="gw"><div class="gnav">
        <button class="gb-bot${isB?' on':''}" data-g="bot"><img src="${TH.botL.u}" alt="">로봇 캡슐<small>새 친구 · 각성</small></button>
        <button class="gb-eq${isB?'':' on'}" data-g="eq"><img src="${TH.eq.crown||TH.eq[EQUIP[0].id]}" alt="" style="height:70px;bottom:-4px;right:-2px">장비 캡슐<small>모자 · 도구 · 등</small></button>
        <div class="gbal"><div>${ICON.ticket}뽑기권<b id="gbt">${G.tix}</b></div><div>${ICON.coin}코인<b id="gbc">${G.coins.toLocaleString()}</b></div><div>${ICON.gear}부품<b id="gbg">${G.gear}</b></div></div></div>
      <div class="banner ${isB?'bot':'eq'}"><div class="bgart"></div><div class="stars-bg"></div><div class="rays"></div><div class="feat">${feat}</div>
        <div class="btxt"><span class="kick">${I('sparkles')}SSR 출현 중</span><h2>${isB?'별빛 로봇 캡슐':'반짝 장비 캡슐'}</h2><div class="bdesc">${isB?'아주 드물게 전설의 로봇이 나와요. 이미 있는 친구를 또 만나면 각성해서 최대 레벨이 +10 올라요.':'모든 장비에 무작위 보조 옵션이 하나씩 붙어요. 강화하면 능력치가 더 올라가요.'}</div><div class="upl">${ssr.map(x=>`<span>${fname(x)}</span>`).join('')}</div></div>
        <div class="bfoot"><div class="pityw"><div class="ln"><span>SSR 확정까지</span><b id="pleft">${PM-pity}회</b></div><div class="pity"><i id="pbar" style="width:${pity/PM*100}%"></i></div><button class="linkb" id="rates">${I('info')}확률 · 규칙 보기</button></div>
          <div class="pullw">${G.firstFree&&isB?'':`<div class="seg paym"><button data-pm="t" class="${payMode==='t'?'on':''}">뽑기권</button><button data-pm="c" class="${payMode==='c'?'on':''}">코인${'<small style="margin-left:3px;opacity:.7">10회 10%↓</small>'}</button></div>`}
            <div class="pulls">${G.firstFree&&isB?`<button class="pbtn free" data-p="10f">첫 10회 뽑기<small>무료 · SR 이상 1개 확정</small></button>`:`<button class="pbtn one" data-p="1${payMode}">1회 뽑기<small>${price(1)}</small></button><button class="pbtn ten" data-p="10${payMode}">10회 뽑기<small>${price(10)}</small></button>`}</div></div></div>
        ${rateOpen?`<div class="ratesheet"><h3>확률 정보<button class="x" id="rclose">${I('x')}</button></h3><div>${isB?'SSR 3% · SR 12% · R 85%':'SSR 3% · SR 12% · R 30% · N 55%'} · 10회 뽑기는 SR 이상 1개 확정<br>${PM}번째 뽑기까지 SSR이 나오지 않으면 그 뽑기는 SSR로 확정돼요. SSR이 나오면 횟수가 처음부터 다시 세져요.<br>${isB?'중복 로봇은 각성 ★+1 (최대 레벨 +10) · ★5 이후 중복은 부품 30개로 바뀌어요.':'모든 장비에 무작위 보조 옵션이 1개 붙어요.'}<br>뽑기는 게임 안 재화로만 할 수 있어요.</div><table>${pool.map(p=>`<tr><td><span class="rar r${p[2]}">${p[2]}</span>${p[0]==='bot'?CH[p[1]].name+' ('+CH[p[1]].sp+')':EB[p[1]].n}</td><td>${(p[3]/sum*100).toFixed(3)}%</td></tr>`).join('')}</table></div>`:''}
      </div></div>`;
    B.querySelectorAll('[data-g]').forEach(bt=>bt.onclick=()=>{if(pulling)return;gtab=bt.dataset.g;rateOpen=false;renderModal()});
    B.querySelectorAll('[data-pm]').forEach(bt=>bt.onclick=()=>{payMode=bt.dataset.pm;renderModal()});
    B.querySelectorAll('[data-p]').forEach(bt=>bt.onclick=()=>{const p=bt.dataset.p;doPull(+p.slice(0,-1),p.slice(-1))});
    $('rates').onclick=()=>{rateOpen=true;renderModal()};const rcx=$('rclose');if(rcx)rcx.onclick=()=>{rateOpen=false;renderModal()};
  }
  else if(modal==='settings'){$('wtitle').innerHTML=I('settings')+'설정';if(!TITLE)PAUSED=true;
    B.innerHTML=`<div class="set">
      <label><span>${I('music')}배경 음악</span><input type="range" min="0" max="100" value="${SET.bgm}" data-s="bgm"></label>
      <label><span>${I('bell')}효과음</span><input type="range" min="0" max="100" value="${SET.sfx}" data-s="sfx"></label>
      <div class="lrow"><span>${I('image')}화질</span><div class="seg">${[['high','높음'],['mid','보통'],['low','절전']].map(([v,n])=>`<button data-q="${v}" class="${SET.q===v?'on':''}">${n}</button>`).join('')}</div></div>
      <div class="lrow"><span>${I('fast-forward')}게임 속도</span><div class="seg">${[1,2,3].map(v=>`<button data-sp="${v}" class="${SPEED===v?'on':''}">${v}배</button>`).join('')}</div></div>
      <div class="lrow"><span>${I('maximize')}전체 화면</span><button class="btn gray sm" id="fs">전환 <kbd style="margin:0 0 0 4px">F11</kbd></button></div>
      <div class="sec">저장 데이터 · 자동 저장돼요</div>
      <div class="row"><button class="btn gray sm" id="exp">${I('upload')}내보내기</button><button class="btn gray sm" id="imp">${I('download')}불러오기</button><span class="sp"></span><button class="btn ghost sm" id="rst" style="color:var(--red)">${I('trash-2')}처음부터</button></div>
      <textarea class="code" id="code" placeholder="[내보내기]를 누르면 세이브 코드가 나와요. 다른 기기에서 여기에 붙여넣고 [불러오기]를 누르세요."></textarea>
      <div class="sec">조작</div><div class="keys">드래그 · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 화면 이동 · 휠 · 두 손가락 확대 · <kbd>1</kbd>~<kbd>6</kbd> 씨앗<br><kbd>G</kbd>뽑기 <kbd>R</kbd>로봇 <kbd>I</kbd>가방 <kbd>B</kbd>건설 <kbd>M</kbd>시장 <kbd>Q</kbd>사연 · <kbd>Space</kbd>일시정지 · <kbd>Esc</kbd>설정</div>
      <div class="row" style="margin-top:14px;justify-content:space-between">${TITLE?'<span></span>':`<button class="btn gray sm" id="totitle">${I('home')}타이틀로</button>`}<span style="font-size:11px;color:var(--ink3);font-weight:600">말랑 우편부 농장 v${VERSION}</span></div></div>`;
    B.querySelectorAll('[data-s]').forEach(r=>r.oninput=()=>{SET[r.dataset.s]=+r.value;saveSet();applyVol()});
    B.querySelectorAll('[data-q]').forEach(bt=>bt.onclick=()=>{SET.q=bt.dataset.q;saveSet();resize();renderModal()});
    B.querySelectorAll('[data-sp]').forEach(bt=>bt.onclick=()=>{SPEED=+bt.dataset.sp;renderModal()});
    $('fs').onclick=toggleFS;
    $('exp').onclick=()=>{const was=TITLE;TITLE=false;save();TITLE=was;$('code').value=btoa(unescape(encodeURIComponent(JSON.stringify(G))));$('code').select();try{navigator.clipboard.writeText($('code').value);toast('clipboard-list','세이브 코드를 복사했어요','다른 기기에서 불러오기에 붙여넣어요')}catch(e){}};
    $('imp').onclick=()=>{try{const sv=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));if(sv.v!==3)throw 0;ask({t:'세이브를 불러올까요?',d:'지금 농장 대신 붙여넣은 농장으로 바뀌어요.',ok:'불러오기',ic:'download'},()=>{RESET=true;localStorage.setItem(SAVEKEY,JSON.stringify(sv));location.reload()})}catch(e){toast('triangle-alert','세이브 코드가 올바르지 않아요','')}};
    $('rst').onclick=()=>ask({t:'처음부터 시작할까요?',d:'지금 농장이 모두 지워져요.<br>되돌릴 수 없어요.',ok:'모두 지우기',danger:1},()=>{RESET=true;localStorage.removeItem(SAVEKEY);location.reload()});
    const tt=$('totitle');if(tt)tt.onclick=()=>{save();closeModal();showTitle()};
  }
  else if(modal==='ach'){const n=ACH.filter(a=>G.ach[a.id]).length;$('wtitle').innerHTML=I('trophy')+'업적';
    B.innerHTML=`<div class="aprog"><span><b style="color:var(--ink);font-size:16px">${n}</b> / ${ACH.length}</span><div class="xp"><i style="width:${n/ACH.length*100}%"></i></div><span style="font-size:12px">달성하면 ${ICON.ticket} 뽑기권</span></div><div class="ach">${ACH.map(a=>`<div class="${G.ach[a.id]?'on':''}"><div class="ai">${I(a.ic)}</div><div><b>${a.n}</b>${a.d}</div><span class="rw">${G.ach[a.id]?I('check'):`${ICON.ticket}${a.r}`}</span></div>`).join('')}</div>`}
  else if(modal==='credits'){$('wtitle').innerHTML=I('heart')+'만든 사람들';
    B.innerHTML=`<div style="text-align:center;line-height:1.8;font-size:14px;font-weight:600;color:var(--ink2)"><div style="display:flex;justify-content:center;gap:2px;margin:6px 0">${['r','m','w','n'].map(k=>`<img src="${TH.bot[k]}" style="width:64px">`).join('')}</div><div style="font-family:var(--disp);font-size:30px;color:var(--ink)">말랑 우편부 농장</div><div>Mallang Post Farm · v${VERSION}</div>
      <div class="sec" style="justify-content:center">기획 · 캐릭터 · 세계관</div><div style="color:var(--ink)">말랑 우편부 팀</div><div class="sec" style="justify-content:center">개발</div><div style="color:var(--ink)">말랑 우편부 팀 · Claude</div>
      <div class="sec" style="justify-content:center">글꼴</div><div style="color:var(--ink)">Pretendard (길형진) · 주아체 (배달의민족)<br><small>SIL Open Font License 1.1</small></div><div class="sec" style="justify-content:center">아이콘</div><div style="color:var(--ink)">Lucide Icons <small>(ISC License)</small></div>
      <div class="sec" style="justify-content:center">음악 · 효과음</div><div style="color:var(--ink)">게임 안에서 실시간으로 만들어지는 소리</div><div style="margin-top:16px">플레이해 줘서 고마워요!</div></div>`}
  else if(modal==='away'){$('wtitle').innerHTML=I('moon')+'다녀오셨어요?';const a=AWAY||{sec:0,coins:0,gear:0};const h=Math.floor(a.sec/3600),m=Math.floor(a.sec%3600/60);
    B.innerHTML=`<div style="text-align:center"><div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:6px 0 12px">${ORDER.filter(k=>G.bots[k]).slice(0,7).map(k=>`<img src="${TH.bot[k]}" style="width:56px;height:56px;border-radius:16px;background:${CH[k].m}">`).join('')}</div>
      <div style="font-size:17px;font-weight:800">${h?h+'시간 ':''}${m}분 동안 로봇들이 열심히 일했어요</div><div class="sub" style="margin-top:4px;font-size:13px;font-weight:600">자리를 비운 동안 최대 8시간까지 모여요</div>
      <div style="display:flex;justify-content:center;gap:10px;margin:18px 0"><div class="card2" style="min-width:130px;margin:0"><div style="font-size:12px;color:var(--ink3);font-weight:700">코인</div><div style="font-size:24px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px">${ICON.coin}+${a.coins.toLocaleString()}</div></div>${a.gear?`<div class="card2" style="min-width:110px;margin:0"><div style="font-size:12px;color:var(--ink3);font-weight:700">부품</div><div style="font-size:24px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:6px">${ICON.gear}+${a.gear}</div></div>`:''}</div><button class="btn gold lg" id="awok" style="min-width:180px">받기</button></div>`;
    $('awok').onclick=()=>{sfx('coin');closeModal()}}

  else if(modal==='build'){$('wtitle').innerHTML=I('hammer')+'건설 · 성장';
    const hasB=Object.entries(G.bots).filter(([k,r])=>r.job==='build').map(([k])=>CH[k].name);
    const facUp=FAC.some(f=>facLv(f.k)<facMax()&&G.coins>=facCost(f,facLv(f.k)).c&&G.gear>=facCost(f,facLv(f.k)).g);
    let h=`<div class="tbar"><div class="tabs">${[['bld','건설','hammer'],['fac','시설 강화','trending-up'],['deco','꾸미기','flower-2']].map(([t,n,ic])=>`<button data-bt="${t}" class="${buildTab===t?'on':''}">${I(ic)}${n}${t==='fac'&&facUp?'<i class="tdot"></i>':''}</button>`).join('')}</div><span class="sp"></span>${buildTab==='deco'?`<span class="pill">${I('sparkles')}아름다움 ${beauty()} · 판매가 +${Math.round(Math.min(.15,beauty()*.003)*100)}%</span>`:''}</div>`;
    if(buildTab==='bld'){
      h+=`<div class="bnote">${I('hard-hat')}<span>한 번에 하나씩 지어요 · 건설 담당 <b>${hasB.length?hasB.join(', '):'없음'}</b>${hasB.length?'':' — 공사장을 눌러 직접 도울 수 있어요'}</span></div>`;
      const list=[...BUILDS].sort((a,b)=>{const sa=G.built[a.id]?2:(G.lv<a.lv||(a.req&&!G.built[a.req]))?1:0,sb=G.built[b.id]?2:(G.lv<b.lv||(b.req&&!G.built[b.req]))?1:0;return sa-sb||a.lv-b.lv});
      h+=`<div class="bgrid">`+list.map(b=>{const done=G.built[b.id],cur=G.cons&&G.cons.id===b.id,lk=G.lv<b.lv||(b.req&&!G.built[b.req]);const big=['east','south'].includes(b.id);
        const st=done?`<span class="bst ok">${I('check')}완공</span>`:cur?`<span class="bst cur">공사 중 ${Math.floor(G.cons.prog/b.work*100)}%</span>`:lk?`<span class="bst lk">${I('lock')}${G.lv<b.lv?'Lv '+b.lv:BB[b.req].n+' 필요'}</span>`:'';
        return`<div class="bcard${done?' done':''}${lk?' lk':''}${cur?' cur':''}${big?' big':''}"><div class="bic">${I(BICON[b.id]||'hammer')}</div><div class="bb"><div class="bn">${b.n}${st}</div><div class="bd">${b.d}</div><div class="bm">${I('hammer')}작업량 ${b.work}</div>${cur?`<div class="gbar"><i style="width:${G.cons.prog/b.work*100}%"></i></div>`:''}</div>${!done&&!cur&&!lk?`<button class="btn ${G.coins>=b.cost&&!G.cons?'gold':'gray'} sm" data-b="${b.id}" ${G.cons||G.coins<b.cost?'disabled':''}>${ICON.coin}${b.cost.toLocaleString()}</button>`:''}</div>`}).join('')+`</div>`;
    }else if(buildTab==='fac'){
      h+=`<div class="bnote">${I('infinity')}<span>시설은 끝없이 강화할 수 있어요 · 지금 한도 <b>Lv ${facMax()}</b> <small>(농장 레벨 2마다 +1)</small></span></div><div class="flist">`+FAC.map(f=>{const L=facLv(f.k),c=facCost(f,L),mx=L>=facMax(),ok=!mx&&G.coins>=c.c&&G.gear>=c.g;
        return`<div class="frow"><div class="fic">${I(f.ic)}</div><div class="fb"><div class="fn">${f.n}<span class="flv">Lv ${L}</span></div><div class="fd">${L?f.d(L):'아직 강화 전'} <span class="nx">${I('arrow-right')} ${f.d(L+1)}</span></div><div class="fpips">${Array.from({length:Math.min(facMax(),30)},(_,i)=>`<i class="${i<L?'on':''}"></i>`).join('')}</div></div><button class="btn ${ok?'gold':'gray'} sm" data-f="${f.k}" ${ok?'':'disabled'}>${mx?I('lock')+'한도':`${ICON.coin}${c.c.toLocaleString()}${c.g?` ${ICON.gear}${c.g}`:''}`}</button></div>`}).join('')+`</div>`;
    }else{
      const placed={};G.deco.forEach(d=>placed[d.id]=(placed[d.id]||0)+1);
      h+=`<div class="bnote">${I('move')}<span>사서 농장 어디든 놓을 수 있어요 · 놓인 꾸미기는 <b>배치 모드</b>에서 옮겨요</span><span class="sp"></span><button class="btn sm" id="darr">${I('move')}배치 모드</button></div><div class="dgrid">`+DECO.map(d=>{const lk=G.lv<d.lv,inv=G.decoInv[d.id]||0;
        return`<div class="dcard${lk?' lk':''}"><div class="dimg"><img src="${TH.deco[d.id]}" alt="">${inv?`<span class="dinv">보관 ${inv}</span>`:''}${placed[d.id]?`<span class="dpl">설치 ${placed[d.id]}</span>`:''}</div><div class="dn">${d.n}</div><div class="db">${I('sparkles')}+${d.b}</div>${lk?`<button class="btn gray sm" disabled>${I('lock')}Lv ${d.lv}</button>`:`<div class="dbt"><button class="btn ${G.coins>=d.c?'gold':'gray'} sm" data-dbuy="${d.id}" ${G.coins>=d.c?'':'disabled'}>${ICON.coin}${d.c}</button>${inv?`<button class="btn sm" data-dput="${d.id}">${I('hand')}놓기</button>`:''}</div>`}</div>`}).join('')+`</div>`;
    }
    B.innerHTML=h;
    B.querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>{buildTab=b.dataset.bt;renderModal()});
    B.querySelectorAll('[data-b]').forEach(bt=>bt.onclick=()=>{startBuild(bt.dataset.b);renderModal()});
    B.querySelectorAll('[data-f]').forEach(bt=>bt.onclick=()=>{upFac(bt.dataset.f);renderModal()});
    B.querySelectorAll('[data-dbuy]').forEach(bt=>bt.onclick=()=>{const d=DECO_B[bt.dataset.dbuy];if(G.coins<d.c)return;G.coins-=d.c;G.decoInv[d.id]=(G.decoInv[d.id]||0)+1;sfx('coin');decoStart(d.id)});
    B.querySelectorAll('[data-dput]').forEach(bt=>bt.onclick=()=>decoStart(bt.dataset.dput));
    const da=$('darr');if(da)da.onclick=()=>decoStart(null);
  }
  else if(modal==='missions'){$('wtitle').innerHTML=I('flag')+'목표 · 스토리';
    const d=G.daily,g=G.goal;let h='<div class="mcol"><div>';
    if(g){const p=goalP(g),done=p>=g.n,r=goalRw(g);h+=`<div class="card2 mgoal${done?' done':''}"><h4>${I('flag')}지금 목표<span class="sp"></span><small>달성 ${G.cnt.goals||0}회</small></h4><div class="mgt">${I(g.ic||'flag')}<b>${g.t}</b></div><div class="gbar lg"><i style="width:${p/g.n*100}%"></i></div><div class="mgf"><span>${p.toLocaleString()} / ${g.n.toLocaleString()}</span><span class="rw">${ICON.coin}${r.c} ${ICON.ticket}${r.t} · 경험치</span>${done?`<button class="btn gold sm" id="mgc">보상 받기</button>`:''}</div></div>`}
    if(d){const all=d.m.every(m=>m.cl);h+=`<div class="card2"><h4>${I('calendar-check')}오늘의 일일 미션<span class="sp"></span><small>${G.day}일차 · 내일 새로 바뀌어요</small></h4>`+d.m.map((m,i)=>{const p=dP(m),ok=p>=m.n;
      return`<div class="drow${m.cl?' cl':''}"><div class="dic">${I(m.ic)}</div><div class="dbx"><div class="dt">${m.t} <small>${Math.min(p,m.n).toLocaleString()}/${m.n.toLocaleString()}</small></div><div class="gbar"><i style="width:${Math.min(1,p/m.n)*100}%"></i></div></div>${m.cl?`<span class="bst ok">${I('check')}완료</span>`:`<button class="btn ${ok?'gold':'gray'} sm" data-dm="${i}" ${ok?'':'disabled'}>${ICON.ticket}1 ${ICON.coin}${30+G.lv*10}</button>`}</div>`}).join('')+
      `<div class="chest${d.chest?' cl':all?' ok':''}"><div class="dic">${I('gift')}</div><div class="dbx"><b>모두 완료 보너스</b><small>뽑기권 3 · 부품 15</small></div>${d.chest?`<span class="bst ok">${I('check')}받음</span>`:`<button class="btn ${all?'gold':'gray'} sm" id="mch" ${all?'':'disabled'}>${all?'열기':d.m.filter(m=>m.cl).length+'/3'}</button>`}</div></div>`}
    h+=`<div class="card2"><h4>${I('book-open')}이야기<span class="sp"></span><small>${STORY.filter(s=>G.story[s.id]).length}/${STORY.length}장</small></h4><div class="slist">`+STORY.map(s=>{const seen=G.story[s.id];
      return`<div class="srow${seen?'':' lk'}" ${seen?`data-st="${s.id}"`:''}><span class="sic">${I(seen?'book-open':'lock')}</span><span class="stt">${seen?s.t:s.t.split(' · ')[0]+' · ???'}</span>${seen?`<span class="sre">${I('play')}다시 보기</span>`:`<small>Lv ${s.lv}</small>`}</div>`}).join('')+`</div></div>`;
    h+='</div><div><div class="card2"><h4>'+I('map')+'성장 로드맵<span class="sp"></span><small>앞으로 열리는 것</small></h4><div class="road">';
    for(let lv=G.lv+1,n=0;n<7&&lv<=G.lv+20;lv++){const u=unlocksAt(lv);if(!u.length)continue;n++;
      h+=`<div class="rlv"><div class="rn"><span>Lv</span>${lv}</div><div class="ru">${u.map(([ic,t])=>`<span class="rchip">${I(ic)}${t}</span>`).join('')}</div></div>`}
    h+=`<div class="rlv more"><div class="rn">${I('infinity')}</div><div class="ru"><span class="rchip">레벨마다 코인 보상 · 시설 강화는 Lv 30까지 · 목표는 끝없이 이어져요</span></div></div></div></div></div></div>`;
    B.innerHTML=h;
    const mg=$('mgc');if(mg)mg.onclick=()=>{claimGoal();renderModal()};
    B.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{claimDaily(+b.dataset.dm);renderModal()});
    const mc=$('mch');if(mc)mc.onclick=()=>{claimChest();renderModal()};
    B.querySelectorAll('[data-st]').forEach(r=>r.onclick=()=>{const s=STORY.find(x=>x.id===r.dataset.st);closeModal();playScene(s.l,null,s.t)});
  }
