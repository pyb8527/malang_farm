/* ===================================================================
   x_meta (v1.10): 체크리스트 #13 천장 진행도 · #14 부품 교환소 · #16 축제 변주
                   #17 농장 완성도 · #19 주민 선물 취향 · 생일 · 하트 장면 · #20 바닷가 고유 항목
   상태: G.xm = {
     gd:{주민:선물한 날}, gp:{주민:선물 점수 0~3}, pk:{주민:{아이템:1좋아함|2아주 좋아함|-1싫어함|0보통}},
     hs:{'gran3':1 …본 하트 장면}, ms:{25:1 …받은 완성도 보상}, mn:{25:1 …알린 보상}, ti:칭호 키,
     ex:{s:마지막 로봇 교환 계절 번호}, ff:{d:장면 본 축제 날, g:미니 목표 받은 날}, bd:{생일 알림 본 날} }

   ── 부품 교환소 경제 메모 (#14) ─────────────────────────────────────
   · 부품 수입(중반 Lv 15~25, 1배속, 게임 하루 = 4분):
       주문 납품 ≈ 하루 6건 × 18%(부품 보상 확률 .72×.25) × (5+Lv/2≈15) ≈ 16
       하늘 배달(Lv 24~) 20 · 주간 보드 ≈ 7/일 · 레벨업 10 · 오늘의 상자 15(실제 하루 1번)
       → 훈련 등에 쓰기 전 하루 약 25~45개. 장비 분해를 더하면 뽑기 1회당 기대 ≈ 4.9개.
   · 뽑기 1회의 부품 가치 ≈ 5개(장비 분해 기대값 4.9 · 코인 300 ≈ 부품 3.3).
   · 천장 60회 기준 "특정 SSR"은 천장의 1.5~2배(90~120회) ≈ 부품 450~600 → SSR 600.
     특정 SR(2.4%): 평균 ≈ 42회 → 1.5~2배 ≈ 60~85회 ≈ 300~420 → SR 360. R은 흔하므로 100.
     각성(★+1)은 새로 얻는 것보다 가치가 낮아 절반 가격 (SSR 300 · SR 180 · R 50).
   · SSR 한 마리 = 600 ÷ 하루 25~45 ≈ 게임 13~24일 ≈ 1배속 실제 1~1.6시간(2~3계절).
     같은 시간에 코인 뽑기로는 무작위 SSR 1마리 정도라, 원하는 걸 "고르는" 값만큼 비쌈.
   · 로봇 교환은 계절(7일)마다 1번. 막판 한 마리를 채우는 용도이지 뽑기를 대신하지 않음.
   · 장비: N 25 · R 60 · SR 160 · SSR 450 (분해 2/5/12/30보다 훨씬 비싸서 되팔기 이득 없음).
   =================================================================== */
(function () {
  const $$ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const bat = w => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
  const jo = (w, a, b) => w + (bat(w) ? a : b);

  function xSt() {
    if (!G.xm || typeof G.xm !== 'object') G.xm = {};
    const X = G.xm;
    for (const k of ['gd', 'gp', 'pk', 'hs', 'ms', 'mn', 'ex', 'ff', 'bd']) if (!X[k] || typeof X[k] !== 'object') X[k] = {};
    if (typeof X.ti !== 'string') X.ti = '';
    return X;
  }
  const absSeason = () => Math.floor((Math.max(1, G.day || 1) - 1) / 7);
  const resAll = () => Object.keys(RES);
  const resHere = () => (typeof residents === 'function' ? residents() : []);

  /* ===================================================================
     #13 천장 진행도
     =================================================================== */
  function pityHTML(isB, where) {
    const PM = PITY[isB ? 'bot' : 'eq'], n = Math.min(PM, isB ? G.pity : G.pityE), left = Math.max(1, PM - n), seg = 20, on = Math.floor(n / PM * seg), near = left <= 10;
    return `<div class="xpity ${where}${near ? ' near' : ''}"><div class="xpt"><span class="xpk">${I('sparkles')}SSR 확정까지</span><b>${left}회</b><span class="sp"></span><small>${n} / ${PM}</small></div>`
      + `<div class="xpbar" role="progressbar" aria-valuemin="0" aria-valuemax="${PM}" aria-valuenow="${n}">${Array.from({ length: seg }, (_, i) => `<i class="${i < on ? 'on' : ''}${i === seg - 1 ? ' end' : ''}"></i>`).join('')}</div>`
      + (near ? `<div class="xpnear">${I('star')}곧 SSR 확정!</div>` : '') + `</div>`;
  }

  /* ===================================================================
     #14 부품 교환소
     =================================================================== */
  const EX_BOT = { SSR: 600, SR: 360, R: 100 }, EX_STAR = { SSR: 300, SR: 180, R: 50 }, EX_EQ = { SSR: 450, SR: 160, R: 60, N: 25 };
  let exTab = 'bot';
  const exUsed = () => xSt().ex.s === absSeason();
  const exLeftDays = () => 7 - ((Math.max(1, G.day || 1) - 1) % 7);
  function exBotPrice(k) { const b = G.bots[k], r = CH[k].r; if (!b) return EX_BOT[r]; if (b.star >= 5) return 0; return EX_STAR[r]; }
  function exBuyBot(k) {
    const b = G.bots[k], p = exBotPrice(k); if (!p) return;
    if (exUsed()) { toast('hourglass', '이번 계절 로봇 교환을 마쳤어요', `${exLeftDays()}일 뒤 새 계절에 다시 바꿀 수 있어요`); return; }
    if (G.gear < p) { toast('triangle-alert', '부품이 부족해요', `${CH[k].name} · 부품 ${p}개 필요 (지금 ${G.gear})`); return; }
    ask({ t: `${CH[k].name}${b ? ` 각성 ★${b.star + 1}` : ''}`, d: `부품 ${p}개로 ${b ? `${jo(CH[k].name, '을', '를')} 한 단계 각성해요` : `${jo(CH[k].name, '을', '를')} 데려와요`}.<br>로봇 교환은 계절마다 1번이에요.`, ok: '교환', ic: 'arrow-left-right' }, () => {
      if (G.gear < p || exUsed()) return;
      G.gear -= p; xSt().ex.s = absSeason(); G.cnt.xex = (G.cnt.xex || 0) + 1;
      const o = grant(['bot', k, CH[k].r]);
      sfx(CH[k].r === 'SSR' ? 'ssr' : 'ach');
      toast('arrow-left-right', o.isNew ? `${CH[k].name} 합류!` : `${CH[k].name} 각성 ★${o.star}`, o.isNew ? '농장으로 걸어오고 있어요' : '최대 레벨 +10');
      bump(); save(); renderModal();
    });
  }
  function exBuyEq(id) {
    const e = EB[id], p = EX_EQ[e.r];
    if (G.gear < p) { toast('triangle-alert', '부품이 부족해요', `${e.n} · 부품 ${p}개 필요 (지금 ${G.gear})`); return; }
    ask({ t: e.n, d: `부품 ${p}개로 ${jo(e.n, '을', '를')} 만들어요.<br>보조 옵션은 무작위로 붙어요.`, ok: '교환', ic: 'arrow-left-right' }, () => {
      if (G.gear < p) return; G.gear -= p;
      G.items.push({ uid: ++G.uid, id, lv: 0, sub: rollSub(e.r), lock: false });
      G.cnt.xexe = (G.cnt.xexe || 0) + 1; sfx(e.r === 'SSR' ? 'ssr' : 'coin');
      toast('arrow-left-right', `${e.n} 교환 완료`, '장비 가방에 넣었어요'); bump(); save(); renderModal();
    });
  }
  function exHTML() {
    const used = exUsed(), RO = ['SSR', 'SR', 'R', 'N'];
    let h = `<div class="xex"><div class="xexh"><div class="xexg">${ICON.gear}<span>보유 부품</span><b>${fmt(G.gear)}</b></div>
      <div class="seg xexs">${[['bot', '로봇'], ['eq', '장비']].map(([t, n]) => `<button data-xt="${t}" class="${exTab === t ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
    if (exTab === 'bot') {
      h += `<div class="xexn${used ? ' used' : ''}">${I(used ? 'hourglass' : 'info')}<span>${used ? `이번 계절 로봇 교환 완료 · <b>${exLeftDays()}일 뒤</b> 다시 열려요` : '원하는 로봇을 골라 데려오거나 각성해요 · <b>계절마다 1번</b>'}</span></div>`;
      const L = ORDER.slice().sort((a, b) => (!!G.bots[a] - !!G.bots[b]) || (RO.indexOf(CH[a].r) - RO.indexOf(CH[b].r)));
      h += `<div class="xexl">` + L.map(k => {
        const c = CH[k], b = G.bots[k], p = exBotPrice(k), mx = b && b.star >= 5, ok = !used && p && G.gear >= p;
        const sub = !b ? `${I('sparkles')}새 친구` : mx ? '최고 각성 ★5' : `각성 ★${b.star} → ★${b.star + 1}`;
        return `<div class="xrow r${c.r}${b ? '' : ' new'}"><div class="xth" style="background:${c.m}"><img src="${TH.botL[k] || TH.bot[k]}" alt=""></div><div class="xinf"><b>${c.name}<span class="rar r${c.r}">${c.r}</span></b><small>${sub} · ${c.sp}</small></div>`
          + (mx ? `<span class="xdone">${I('check')}완료</span>` : `<button class="btn ${ok ? 'gold' : 'gray'} sm" data-xb="${k}" ${ok ? '' : 'aria-disabled="true"'}>${ICON.gear}${p}</button>`) + `</div>`;
      }).join('') + `</div>`;
    } else {
      h += `<div class="xexn">${I('info')}<span>원하는 장비를 부품으로 만들어요 · 보조 옵션은 무작위</span></div>`;
      const L = EQUIP.slice().sort((a, b) => (RO.indexOf(a.r) - RO.indexOf(b.r)) || a.slot.localeCompare(b.slot));
      h += `<div class="xexl">` + L.map(e => {
        const p = EX_EQ[e.r], ok = G.gear >= p, own = G.items.filter(i => i.id === e.id).length;
        return `<div class="xrow r${e.r}"><div class="xth eq"><img src="${TH.eq[e.id]}" alt=""></div><div class="xinf"><b>${e.n}<span class="rar r${e.r}">${e.r}</span></b><small>${SLOTN[e.slot]}${own ? ` · 보유 ${own}` : ''}</small></div><button class="btn ${ok ? 'gold' : 'gray'} sm" data-xe="${e.id}" ${ok ? '' : 'aria-disabled="true"'}>${ICON.gear}${p}</button></div>`;
      }).join('') + `</div>`;
    }
    return h + `</div>`;
  }

  /* ===================================================================
     #16 축제 변주
     =================================================================== */
  /* 계절 s 축제가 몇 번째인지: G.fest(축제가 열린 날)에서 셈 */
  const festYear = s => Object.keys(G.fest || {}).filter(d => Math.floor((+d - 1) / 7) % 4 === s).length;
  const FTW = [
    { n: '기본 축제', d: '모든 판매가 +30% · 특별 주문을 채우면 한정 꾸미기' },
    { n: '축제 작물', d: '올해의 축제 작물이 특별 주문에 추가 · 보상 코인 +50% · 뽑기권 +2', ic: 'sprout' },
    { n: '수확 대회', d: '오늘 안에 작물을 목표만큼 수확하면 상품', ic: 'target' },
    { n: '축제 손님', d: '오늘 공방 주문 납품 코인 +50%', ic: 'users' }];
  const FRW = ['한정 꾸미기', '부품 꾸러미', 'SR 장비 상자', '뽑기권 다발'];
  /* 계절 × 변주 대사 (말하는 사람이 마을에 없으면 그 줄은 빠짐) */
  const FEST_L = [
    [[['gran', '벚꽃이 흩날리는 걸 보니 올해도 봄 축제구나.'], ['kid', '벚꽃잎을 땅에 닿기 전에 잡으면 소원이 이루어진대요!'], ['m', '벚꽃잎 잡기는 제가 도와줄게요! 삐빗!']],
     [['baker', '올해 벚꽃 축제엔 벚꽃 크림빵을 내놓을 거예요!'], ['gran', '올해는 축제 작물도 정했단다. 바로 {c}!'], ['m', '특별 주문에 {c}도 들어갔어요. 보상이 두둑해요!']],
     [['kid', '올해는 벚꽃 아래서 수확 대회를 한대요!'], ['gran', '해가 바뀌기 전에 목표만큼 거두면 마을에서 상을 준단다.'], ['m', '로봇 총출동! 오늘 안에 {n}개 수확해요!']],
     [['baker', '축제 손님이 너무 많아서 빵이 모자라요!'], ['herb', '꽃구경 온 손님들이 약초차도 찾네요.'], ['m', '오늘은 공방 주문 납품 코인이 +50%예요!']]],
    [[['kid', '오늘 밤에 불꽃놀이 한대요! 제일 앞자리 맡아 놨어요!'], ['baker', '시원한 수박 빙수도 팔 거예요.'], ['m', '불꽃이 터지면 제 화면도 반짝반짝해요!']],
     [['fisher', '허허, 여름 축제엔 다들 배가 고프구먼.'], ['kid', '올해 축제 작물은 {c}래요! 특별 주문에 들어갔어요!'], ['m', '{c} 챙겨서 특별 주문을 채워요!']],
     [['kid', '수확 대회다! 이번엔 꼭 1등 할 거예요!'], ['gran', '더위 먹지 않게 쉬엄쉬엄 하렴.'], ['m', '오늘 안에 작물 {n}개! 시원하게 해치워요!']],
     [['cafe', '여름 축제 한정 아이스커피, 벌써 다 팔렸어요!'], ['painter', '손님들 표정을 그리느라 손이 바빠요!'], ['m', '오늘은 공방 주문 납품 코인이 +50%예요!']]],
    [[['gran', '수확 감사제구나. 한 해 농사가 고마운 날이지.'], ['baker', '햅쌀로 무지개떡을 빚어 볼까 해요.'], ['m', '올해도 고생 많았어요, 우편부장님!']],
     [['gran', '올해 감사제 작물은 {c}란다. 정성껏 거둬 보렴.'], ['baker', '특별 주문을 채우면 보상을 더 얹어 준대요!'], ['m', '{c} 수확 준비 완료!']],
     [['fisher', '허허, 감사제 수확 대회는 내가 젊을 적부터 있었지.'], ['kid', '오늘 안에 많이 거두면 상품을 준대요!'], ['m', '목표는 작물 {n}개! 가 볼까요?']],
     [['baker', '감사제엔 이웃 마을에서도 손님이 와요.'], ['cafe', '단풍 라떼를 찾는 손님이 줄을 섰어요!'], ['m', '오늘은 공방 주문 납품 코인이 +50%예요!']]],
    [[['kid', '눈꽃 축제예요! 눈사람 만들 사람?'], ['gran', '손 시리지 않게 장갑 꼭 끼고 다니렴.'], ['m', '제 몸은 따끈따끈해요. 손 녹여 드릴게요!']],
     [['herb', '추운 날엔 몸을 데워 주는 작물이 최고예요.'], ['gran', '올해 눈꽃 축제 작물은 {c}란다.'], ['m', '특별 주문에 {c}가 들어갔어요!']],
     [['kid', '눈 속에서 수확 대회라니, 완전 신나요!'], ['fisher', '허허, 겨울 수확은 손이 곱아서 쉽지 않을 텐데.'], ['m', '오늘 안에 작물 {n}개! 로봇들은 추위 안 타요!']],
     [['cafe', '따뜻한 커피 한 잔에 줄이 끝도 없어요!'], ['baker', '저도 호빵을 쪄야겠어요. 손님이 정말 많네요.'], ['m', '오늘은 공방 주문 납품 코인이 +50%예요!']]]];
  const fo = () => G.festOrd && G.festOrd.day === G.day && isFest() ? G.festOrd : null;
  const festGoalN = () => Math.round((30 + G.lv * 3) / 5) * 5;
  {
    const _mf = makeFestOrder;
    makeFestOrder = function () {
      const r = _mf.apply(this, arguments);
      try {
        const F = G.festOrd; if (!F) return r;
        const y = Math.max(1, festYear(F.s)); F.y = y; F.rw = (y - 1) % 4; F.tw = y < 2 ? 0 : 1 + ((y - 2) % 3);
        if (F.tw === 1) {
          const cs = CROPS.filter(c => c.lv <= G.lv && !F.items[c.id]), ins = cs.filter(c => CROP_SEASON[c.id] === F.s), pool = ins.length ? ins : cs;
          if (pool.length) { const c = pool[Math.floor(Math.random() * pool.length)]; const q = Math.round(6 + G.lv * .4); F.items[c.id] = q; F.bc = c.id; F.c = Math.round((F.c + c.p * q * 2) * 1.5 / 10) * 10; F.tix += 2; }
          else F.tw = 0;
        }
        if (F.tw === 2) F.goal = { n: festGoalN(), h0: G.cnt.harv || 0, done: 0 };
      } catch (e) { console.error(e); }
      return r;
    };
  }
  {
    const _df = deliverFest;
    deliverFest = function () {
      const o = G.festOrd;
      if (!o || o.done || o.day !== G.day || !o.rw) return _df.apply(this, arguments);   /* 1회차 · 옛 세이브: 원래대로(한정 꾸미기) */
      for (const [id, n] of Object.entries(o.items)) if (have(id) < n) return toast('triangle-alert', '축제 주문 재료가 모자라요', Object.entries(o.items).map(([k, n]) => `${itemN(k)} ${have(k)}/${n}`).join(' · '));
      for (const [id, n] of Object.entries(o.items)) takeIt(id, n);
      o.done = 1; G.coins += o.c; G.tix += o.tix; G.cnt.festOrd = (G.cnt.festOrd || 0) + 1;
      let rw = '';
      if (o.rw === 1) { const g = 40 + G.lv * 2; G.gear += g; rw = `🔩+${g}`; }
      else if (o.rw === 2) { const L = EQUIP.filter(e => e.r === 'SR'), e = L[Math.floor(Math.random() * L.length)]; G.items.push({ uid: ++G.uid, id: e.id, lv: 0, sub: rollSub('SR'), lock: false }); rw = `SR 장비 「${e.n}」`; }
      else { G.tix += 4; rw = '🎫+4'; }
      sfx('ach'); banner(`🎉 제${o.y}회 ${SEASONS[o.s].fest} 주문 완료!`, `💰+${fmt(o.c)} · 🎫+${o.tix} · ${rw}`, 3.4); bump(); save();
    };
  }
  {
    const _dl = deliver;
    deliver = function (i) {
      const F = fo(), o = G.orders && G.orders[i];
      if (F && F.tw === 3 && o && !o.xfb && Object.entries(o.items).every(([id, n]) => have(id) >= n)) { o.xfb = 1; o.c = Math.round(o.c * 1.5 / 5) * 5; }
      return _dl.apply(this, arguments);
    };
  }
  function festTick() {
    const F = fo(), X = xSt(); if (!F) return;
    /* 수확 대회 */
    if (F.tw === 2 && F.goal && !F.goal.done && (G.cnt.harv || 0) - F.goal.h0 >= F.goal.n) {
      F.goal.done = 1; const g = 30 + G.lv; G.tix += 2; G.gear += g; sfx('ach');
      banner('🏆 수확 대회 목표 달성!', `작물 ${F.goal.n}개 수확 · 🎫+2 · 🔩+${g}`, 3.2); bump(); save();
    }
    /* 축제 대사: 첫 축제 스토리(s3)가 먼저 */
    if (X.ff.d !== G.day && !modal && !DLG && !TITLE && !pulling && (typeof evQ === 'undefined' || !evQ.length) && !(G.lv >= 3 && !G.story.s3)) {
      X.ff.d = G.day;
      const here = resHere(), c = F.bc ? itemN(F.bc) : '', n = F.goal ? F.goal.n : '';
      const L = (FEST_L[F.s][F.tw || 0] || []).filter(([k]) => k === 'sys' || CH[k] && G.bots[k] || here.includes(k)).map(([k, t]) => [k, t.replace(/\{c\}/g, c).replace(/\{n\}/g, n)]);
      L.push(['sys', `제${F.y || 1}회 ${SEASONS[F.s].fest} · ${FTW[F.tw || 0].n}: ${FTW[F.tw || 0].d}`]);
      playScene(L, () => bump(), `제${F.y || 1}회 ${SEASONS[F.s].fest}`);
    }
  }
  /* 공방 주문 탭: 축제 카드를 회차 · 변주 · 보상 표시로 바꿈 */
  {
    const _ch = craftHTML;
    craftHTML = function () {
      let h = _ch.apply(this, arguments);
      try {
        const F = fo(); if (!F || craftTab !== 'order') return h;
        const a = h.indexOf('<div class="ocard fest'), b = h.indexOf('<div class="olist">', a); if (a < 0 || b < 0) return h;
        const y = F.y || Math.max(1, festYear(F.s)), tw = F.tw || 0, rw = F.rw || 0, T = FTW[tw];
        const rwH = rw === 0 ? `<img src="${TH.deco[F.deco]}" class="odeco" alt=""> 한정 꾸미기` : rw === 1 ? `${ICON.gear}${40 + G.lv * 2} 부품 꾸러미` : rw === 2 ? `${I('gem')}SR 장비 상자` : `${ICON.ticket}+4 뽑기권 다발`;
        let tl = '';
        if (tw === 1 && F.bc) tl = `<div class="xftw">${I('sprout')}<span>올해의 축제 작물 · <b>${itemN(F.bc)}</b> · 보상 코인 +50% · 🎫+2</span></div>`;
        else if (tw === 2 && F.goal) { const p = Math.min(F.goal.n, (G.cnt.harv || 0) - F.goal.h0); tl = `<div class="xftw${F.goal.done ? ' ok' : ''}">${I('target')}<span>수확 대회 · 오늘 안에 작물 <b>${p}/${F.goal.n}</b>${F.goal.done ? ' · 달성!' : ` · 상품 🎫+2 🔩+${30 + G.lv}`}</span><div class="xftb"><i style="width:${p / F.goal.n * 100}%"></i></div></div>`; }
        else if (tw === 3) tl = `<div class="xftw">${I('users')}<span>축제 손님 · 오늘 공방 주문 납품 <b>코인 +50%</b></span></div>`;
        const card = `<div class="ocard fest${F.done ? ' done' : ''}"><div class="oh">${I('party-popper')}<b>제${y}회 ${SEASONS[F.s].fest} 특별 주문</b><span class="sp"></span>${F.done ? `<span class="bst ok">${I('check')}완료</span>` : ''}</div>${tl}<div class="oin">${needHTML(F.items)}</div><div class="of"><span class="orw">${ICON.coin}${fmt(F.c)} ${ICON.ticket}${F.tix} ${rwH}</span>${F.done ? '' : `<button class="btn gold sm" id="festgo">${I('gift')}납품</button>`}</div></div>`;
        h = h.slice(0, a) + card + h.slice(b);
      } catch (e) { console.error(e); }
      return h;
    };
  }

  /* ===================================================================
     #17 농장 완성도 · #20 바닷가
     =================================================================== */
  const META_DECO = [{ id: 'xflag', n: '완성 기념 깃발', b: 16 }, { id: 'xgold', n: '황금 우편부 기념상', b: 40 }];
  META_DECO.forEach(d => { if (!DECO_B[d.id]) { const o = { id: d.id, n: d.n, lv: 1, c: 0, b: d.b, src: 'meta' }; DECO.push(o); DECO_B[d.id] = o; } });
  try { if (TH.deco) META_DECO.forEach(d => { if (pxHas('deco:' + d.id)) TH.deco[d.id] = pxThumb('deco:' + d.id, 100, .86); }); } catch (e) { }
  /* 완성 보상 꾸미기는 꾸미기 도감 분모에서 뺌 (100%가 100% 보상을 요구하는 순환 방지) */
  try { DEX.deco.L = () => DECO.filter(d => d.src !== 'meta'); } catch (e) { }
  const SEA_B = ['sea', 'boathouse', 'fishmkt', 'lighthouse'];
  const MILE = [
    { p: 25, ti: '새싹 농장주', rw: { t: 3, g: 30 } },
    { p: 50, ti: '솜씨 좋은 농장주', rw: { t: 5, d: 'xflag' } },
    { p: 75, ti: '마을의 자랑', rw: { t: 5, g: 100 } },
    { p: 100, ti: '전설의 말랑 농장', rw: { t: 10, d: 'xgold' } }];
  function compCats() {
    const C = [], add = (id, n, ic, a, b, note) => C.push({ id, n, ic, a: Math.min(a, b), b: Math.max(1, b), note });
    try { const [a, b] = dexP('crop'); add('crop', '작물 도감', 'sprout', a, b); } catch (e) { }
    try { const [a, b] = dexP('good'); add('good', '가공품 도감', 'cooking-pot', a, b); } catch (e) { }
    { const L = FISH.filter(f => f.spot !== 'sea'); add('fish', '물고기 도감', 'fish', L.filter(f => G.fishLog[f.id] > 0).length, L.length, '연못 · 강'); }
    try { if (window.FUN && FUN.BUGS) { const S = FUN.st().bug; add('bug', '곤충 도감', 'bug', FUN.BUGS.filter(b => S[b.id] && S[b.id].d).length, FUN.BUGS.length, '기증 기준'); } } catch (e) { }
    try { const [a, b] = dexP('deco'); add('deco', '꾸미기 도감', 'flower-2', a, b); } catch (e) { }
    { const L = BUILDS.filter(b => !SEA_B.includes(b.id)); add('build', '건물', 'hammer', L.filter(b => G.built[b.id]).length, L.length); }
    { const R0 = resAll(); add('heart', '주민 우정', 'heart', R0.reduce((s, k) => s + Math.min(10, G.hearts[k] || 0), 0), R0.length * 10, `주민 ${R0.length}명 × ♥10`); }
    add('bot', '로봇 친구', 'bot', ORDER.filter(k => G.bots[k]).length, ORDER.length);
    {
      let a = STORY.filter(s => G.story[s.id]).length, b = STORY.length;
      try { if (window.QUEST) { const d = QUEST.st().d; a += QUEST.QM.filter(q => d[q.id]).length; b += QUEST.QM.length; } } catch (e) { }
      add('story', '이야기', 'book-marked', a, b, '스토리 · 메인 퀘스트');
    }
    { const sb = SEA_B.filter(id => BB[id]), sf = FISH.filter(f => f.spot === 'sea'); add('sea', '바닷가', 'sailboat', sb.filter(id => G.built[id]).length + sf.filter(f => G.fishLog[f.id] > 0).length, sb.length + sf.length, `건물 ${sb.filter(id => G.built[id]).length}/${sb.length} · 바다 물고기 ${sf.filter(f => G.fishLog[f.id] > 0).length}/${sf.length}`); }
    return C;
  }
  function compPct(C) { C = C || compCats(); const v = C.reduce((s, c) => s + c.a / c.b, 0) / C.length * 100; return v >= 99.95 ? 100 : Math.floor(v * 10) / 10; }
  const mileReady = (pct) => MILE.filter(m => pct >= m.p && !xSt().ms[m.p]);
  function mileClaim(p) {
    const m = MILE.find(x => x.p === p), X = xSt(); if (!m || X.ms[p] || compPct() < p) return;
    X.ms[p] = 1; X.ti = m.ti; const r = m.rw; G.tix += r.t || 0; G.gear += r.g || 0;
    if (r.d) { G.decoInv[r.d] = (G.decoInv[r.d] || 0) + 1; G.decoSeen[r.d] = 1; }
    sfx(p === 100 ? 'ssr' : 'ach');
    banner(`🏅 농장 완성도 ${p}% 달성!`, `칭호 「${m.ti}」 · 🎫+${r.t}${r.g ? ` · 🔩+${r.g}` : ''}${r.d ? ` · 꾸미기 「${DECO_B[r.d].n}」` : ''}`, 3.6);
    bump(); save();
  }
  const rwTxt = r => [r.t ? `${ICON.ticket}${r.t}` : '', r.g ? `${ICON.gear}${r.g}` : '', r.d ? `<img src="${TH.deco[r.d] || ''}" alt="">` : ''].join(' ');
  function compHTML() {
    const C = compCats(), pct = compPct(C), X = xSt(), seg = 20, on = Math.floor(pct / 100 * seg);
    let h = `<div class="xcomp"><div class="xchd"><div class="xcpct"><b>${pct >= 100 ? 100 : pct.toFixed(1)}<small>%</small></b><span>농장 완성도</span></div>
      <div class="xchr"><div class="xcti">${I('award')}<span>${X.ti ? `칭호 <b>「${X.ti}」</b>` : '아직 칭호가 없어요'}</span></div>
      <div class="xcbar">${Array.from({ length: seg }, (_, i) => `<i class="${i < on ? 'on' : ''}${(i + 1) % 5 === 0 && i < 19 ? ' mk' : ''}"></i>`).join('')}</div>
      <small class="xcsub">도감 · 건물 · 주민 · 로봇 · 이야기 · 바닷가를 모두 합친 진행도</small></div></div>`;
    h += `<div class="xmile">` + MILE.map(m => {
      const got = X.ms[m.p], rd = !got && pct >= m.p;
      return `<div class="xmc${got ? ' got' : rd ? ' rd' : ''}"><div class="xmp">${m.p}%</div><div class="xmt">${m.ti}</div><div class="xmr">${rwTxt(m.rw)}</div>${got ? `<span class="xmok">${I('check')}받음</span>` : rd ? `<button class="btn gold sm" data-xm="${m.p}">${I('gift')}받기</button>` : `<span class="xmlk">${I('lock')}</span>`}</div>`;
    }).join('') + `</div>`;
    h += `<div class="xcats">` + C.map(c => {
      const p = c.a / c.b * 100, cs = 10, co = Math.floor(p / 100 * cs);
      return `<div class="xcat${p >= 100 ? ' full' : ''}"><div class="xci">${I(c.ic)}</div><div class="xcb"><div class="xcn"><b>${c.n}</b><span class="sp"></span><span class="xcv">${c.a} / ${c.b}</span></div><div class="xcs">${Array.from({ length: cs }, (_, i) => `<i class="${i < co ? 'on' : ''}"></i>`).join('')}</div>${c.note ? `<small>${c.note}</small>` : ''}</div><div class="xcp">${Math.floor(p)}%</div></div>`;
    }).join('') + `</div></div>`;
    return h;
  }
  const swHTML = cur => `<div class="swtab xsw3"><button data-xsw="ach" class="${cur === 'ach' ? 'on' : ''}">${I('trophy')}업적</button><button data-xsw="dex" class="${cur === 'dex' ? 'on' : ''}">${I('book-marked')}도감</button><button data-xsw="comp" class="${cur === 'comp' ? 'on' : ''}">${I('award')}완성도${mileReady(compPct()).length ? '<i class="tdot"></i>' : ''}</button></div>`;
  function swFix(B, cur) {
    const old = B.querySelector('.swtab'); if (!old) return;
    const dexDot = !!old.querySelector('[data-sw="dex"] .tdot');
    old.outerHTML = swHTML(cur);
    const n = B.querySelector('.swtab'); if (dexDot) { const d = n.querySelector('[data-xsw="dex"]'); if (d) d.insertAdjacentHTML('beforeend', '<i class="tdot"></i>'); }
    n.querySelectorAll('[data-xsw]').forEach(b => b.onclick = () => { const t = b.dataset.xsw; if (t === cur) return; openModal(t === 'comp' ? 'xcomp' : t); });
  }
  let compT = 0, compLast = -1;
  function compTick() {
    const pct = compPct(), X = xSt();
    for (const m of mileReady(pct)) if (!X.mn[m.p]) { X.mn[m.p] = 1; toast('award', `농장 완성도 ${m.p}%!`, '업적 → 완성도에서 보상을 받아요'); sfx('ach'); }
    compLast = pct;
  }

  /* ===================================================================
     #19 주민: 선물 취향 · 생일 · 하트 장면
     =================================================================== */
  /* 2 = 아주 좋아함, 1 = 좋아함, -1 = 싫어함 (나머지는 보통) */
  const PREF = {
    gran: { 2: ['pumpkin', 'kimchi', 'ginsengtea'], 1: ['carrot', 'carrotjuice', 'tomatopickle', 'potato', 'ricecake', 'crucian', 'melon'], '-1': ['pepper', 'coffeecup', 'boot'] },
    kid: { 2: ['berry', 'smoothie', 'berrycake'], 1: ['corn', 'carrot', 'melon', 'crab', 'goldfish', 'starjam', 'grapejuice'], '-1': ['eggplant', 'eggplantdish', 'ginsengtea'] },
    baker: { 2: ['wheat', 'flour', 'berryjam'], 1: ['corn', 'pumpkin', 'berry', 'cornmeal', 'ricepowder', 'grapejam', 'coffeecup'], '-1': ['loach', 'boot', 'squid'] },
    fisher: { 2: ['spicystew', 'grilledfish', 'eelrice'], 1: ['crucian', 'carp', 'potato', 'trout', 'mackerel', 'tuna', 'pepper'], '-1': ['smoothie', 'blueshake', 'rosebouquet'] },
    painter: { 2: ['sunflower', 'sunbouquet', 'rosebouquet'], 1: ['grape', 'blueberry', 'koi', 'goldfish', 'grapejuice', 'rose', 'conch'], '-1': ['boot', 'loach', 'cabbage'] },
    herb: { 2: ['lavender', 'lavtea', 'ginseng'], 1: ['ginsengtea', 'lavbag', 'cabbage', 'tomato', 'rice', 'berry'], '-1': ['coffeecup', 'pepperpickle', 'pepper'] },
    cafe: { 2: ['coffee', 'coffeecup', 'berrycake'], 1: ['bread', 'blueshake', 'berryjam', 'starjam', 'potatobread', 'snapper'], '-1': ['kimchi', 'loach', 'boot'] }};
  const prefOf = (k, id) => { const P = PREF[k]; if (!P) return 0; for (const t of ['2', '1', '-1']) if (P[t].includes(id)) return +t; return 0; };
  const PTS = { 2: 4, 1: 2, 0: 1, '-1': 0 };
  const BDAY = { gran: [2, 3], kid: [1, 5], baker: [0, 4], fisher: [3, 2], painter: [1, 2], herb: [0, 6], cafe: [3, 5] };
  const isBday = k => BDAY[k] && BDAY[k][0] === season() && BDAY[k][1] === sDay();
  const bdayTxt = k => BDAY[k] ? `${SEASONS[BDAY[k][0]].n} ${BDAY[k][1]}일` : '?';
  const REACT = {
    gran: { 2: '어머나, {i}! 이 할미가 제일 좋아하는 걸 어찌 알았누.', 1: '{i}! 고맙다, 요긴하게 쓰마.', 0: '마음 써 줘서 고맙구나.', '-1': '아이고… 이건 이 할미 입에는 좀 안 맞는구나. 그래도 마음은 고맙다.', b: '내 생일을 기억해 줬구나… 고맙다, 우편부장.' },
    kid: { 2: '우와아! {i}! 제가 세상에서 제일 좋아하는 거예요!', 1: '{i}! 고맙습니다, 우편부장님!', 0: '헤헤, 선물 고마워요!', '-1': '으… 이건 좀… 그래도 고마워요.', b: '오늘 제 생일인 거 알았어요?! 최고의 선물이에요!' },
    baker: { 2: '세상에, {i}! 오늘 반죽이 술술 풀리겠어요!', 1: '{i}, 고마워요! 빵 만들 때 잘 쓸게요.', 0: '어머, 고마워요. 잘 받을게요.', '-1': '아… 이건 제가 잘 못 다뤄요. 마음만 받을게요.', b: '생일에 이런 선물이라니! 오늘은 저를 위한 케이크를 구워야겠어요.' },
    fisher: { 2: '허허! {i}! 자네 이 늙은이 마음을 아는구먼!', 1: '{i}! 고맙네, 잘 먹겠구먼.', 0: '허허, 뭘 이런 걸 다.', '-1': '음… 이건 내 취향이 아니구먼. 그래도 고맙네.', b: '허허, 이 늙은이 생일을 다 챙기고… 고맙구먼.' },
    painter: { 2: '꺄! {i}! 영감이 마구 솟아요!', 1: '{i}! 색이 참 예뻐요, 고마워요!', 0: '고마워요! 어디 한번 그려 볼까?', '-1': '아하하… 이건 그림 소재로는 좀… 그래도 고마워요!', b: '생일 선물이라니! 오늘을 꼭 그림으로 남길래요!' },
    herb: { 2: '어머, {i}… 정말 좋아하는 거예요. 마음이 따뜻해지네요.', 1: '{i}, 고마워요. 잘 쓸게요.', 0: '고마워요. 마음이 담긴 선물이네요.', '-1': '음… 이건 제 몸에 잘 안 맞아요. 그래도 고마워요.', b: '생일을 기억해 주셨네요. 오늘은 제가 차를 대접할게요.' },
    cafe: { 2: '{i}?! 트레 비앵! 정말 최고의 선물이에요!', 1: '{i}, 고마워요! 메뉴에 써 볼게요.', 0: '오, 고마워요! 잘 받을게요.', '-1': '아… 이건 카페랑은 좀 안 어울리네요. 마음은 고마워요.', b: '생일 축하를 받다니! 오늘 커피는 제가 다 쏠게요, 하하.' }};
  const giftedToday = k => xSt().gd[k] === G.day;
  const learn = (k, id, t) => { const X = xSt(); (X.pk[k] = X.pk[k] || {})[id] = t; };
  const giftItems = () => [...CROPS.filter(c => have(c.id) > 0), ...GOODS.filter(g => have(g.id) > 0), ...FISH.filter(f => f.id !== 'bottle' && have(f.id) > 0)];
  function doGift(k, id) {
    if (!RES[k] || giftedToday(k) || have(id) <= 0) return;
    const t = prefOf(k, id), bd = isBday(k), X = xSt();
    takeIt(id, 1); X.gd[k] = G.day; learn(k, id, t);
    const pts = PTS[t] * (bd ? 3 : 1), tot = (X.gp[k] || 0) + pts, hh = Math.floor(tot / 4); X.gp[k] = tot % 4;
    if (hh) G.hearts[k] = (G.hearts[k] || 0) + hh;
    if (bd) { G.tix += 1; G.cnt.xbday = (G.cnt.xbday || 0) + 1; }
    G.cnt.xgift = (G.cnt.xgift || 0) + 1;
    const nm = itemN(id), R = REACT[k] || REACT.gran;
    const L = [];
    if (bd) L.push([k, R.b]);
    L.push([k, (R[t] || R[0]).replace(/\{i\}/g, nm)]);
    const tn = t === 2 ? '아주 좋아해요' : t === 1 ? '좋아해요' : t === -1 ? '별로 안 좋아해요' : '보통이에요';
    L.push(['sys', `${RES[k].n} · ${nm}: ${tn}${hh ? ` · ♥+${hh}` : ''}${bd ? ' · 생일 보너스 ×3 · 🎫+1' : ''} (취향 노트에 적었어요)`]);
    const p = PPL[k]; if (p) { p.cheer = 1; if (typeof fx === 'function') fx(p.x, p.y - 1.2, 'heart', 8); }
    sfx(t >= 1 ? 'ach' : 'coin'); bump(); save();
    closeModal(); if (DLG) endScene(); playScene(L, () => bump(), `${RES[k].n}에게 선물`);
  }
  let giftK = null;
  function giftHTML(k) {
    const X = xSt(), R0 = RES[k], h = G.hearts[k] || 0, gp = X.gp[k] || 0, done = giftedToday(k), bd = isBday(k), pk = X.pk[k] || {};
    const known = t => Object.keys(pk).filter(id => pk[id] === t);
    const chip = id => `<span class="xpch"><img src="${thumbOf(id)}" alt="">${itemN(id)}</span>`;
    const row = (t, lab, ic, cls) => { const L = known(t); return `<div class="xpr ${cls}"><span class="xpl">${I(ic)}${lab}</span><div class="xpcs">${L.length ? L.map(chip).join('') : '<em>아직 몰라요</em>'}</div></div>`; };
    const nk = Object.values(PREF[k] || {}).reduce((s, a) => s + a.length, 0) - Object.keys(pk).filter(id => prefOf(k, id) !== 0).length;
    let s = `<div class="xgift"><div class="card2 xgh"><div class="xgp"><img src="${TH.res[k]}" alt="">${bd ? `<i class="xbd">${I('cake')}</i>` : ''}</div><div class="xgb"><b>${R0.n}</b>
      <div class="hearts">${'♥'.repeat(Math.min(10, h))}<span>${'♥'.repeat(Math.max(0, 10 - h))}</span></div>
      <div class="xgpt"><span>다음 ♥까지</span>${[0, 1, 2, 3].map(i => `<i class="${i < gp ? 'on' : ''}"></i>`).join('')}<span class="sp"></span><span class="xgbd">${I('cake')}생일 ${bdayTxt(k)}${bd ? ' · <b>오늘!</b>' : ''}</span></div></div></div>`;
    s += `<div class="bnote${done ? '' : bd ? ' xbdn' : ''}">${I(done ? 'check' : bd ? 'cake' : 'gift')}<span>${done ? '오늘은 이미 선물했어요 · 내일 또 줄 수 있어요' : bd ? `오늘 생일이에요! 선물하면 <b>호감도 3배</b> · ${ICON.ticket}+1` : '하루에 한 번 선물할 수 있어요 · 아주 좋아하는 선물은 ♥ 하나'}</span></div>`;
    s += `<div class="card2 xpref"><h4>${I('scroll')}취향 노트<span class="sp"></span><small>${nk > 0 ? `모르는 취향 ${nk}개` : '모두 알아냈어요!'}</small></h4>${row(2, '아주 좋아함', 'heart', 'love')}${row(1, '좋아함', 'smile', 'like')}${row(-1, '싫어함', 'frown', 'hate')}</div>`;
    const L = giftItems().sort((a, b) => ((pk[b.id] != null ? pk[b.id] : -0.5) - (pk[a.id] != null ? pk[a.id] : -0.5)));
    s += `<div class="sec">가진 것 중에서 고르기</div>`;
    s += L.length ? `<div class="xgg">` + L.map(x => {
      const t = pk[x.id], badge = t === 2 ? `<i class="xgt love">${I('heart')}</i>` : t === 1 ? `<i class="xgt like">${I('smile')}</i>` : t === -1 ? `<i class="xgt hate">${I('frown')}</i>` : '';
      return `<button class="xgc" data-xg="${x.id}" ${done ? 'disabled' : ''}><img src="${thumbOf(x.id)}" alt="">${badge}<span class="xgq">${have(x.id)}</span><span class="xgn">${x.n}</span></button>`;
    }).join('') + `</div>` : `<div class="sub" style="text-align:center;padding:18px">선물할 작물 · 가공품 · 물고기가 없어요</div>`;
    return s + `</div>`;
  }
  function openGift(k) { if (!RES[k] || !resHere().includes(k)) return; giftK = k; openModal('xgift', k); }

  /* 하트 장면 (♥3 · ♥6 · ♥8) — 기존 ♥5 · ♥10 이야기 사이 */
  const HS_LV = [3, 6, 8];
  const HSC = {
    gran: {
      3: [['gran', '우편부장, 바쁜데 잠깐 쉬었다 가렴. 호박죽을 끓였단다.'], ['gran', '어릴 적 우리 어머니가 늘 끓여 주시던 맛이야. 호박만 보면 그 생각이 나지.'], ['m', '할머니 호박죽 냄새에 제 센서가 반짝반짝해요!'], ['L', 'pumpkin']],
      6: [['gran', '올해 김장은 혼자 하려니 엄두가 안 났는데…'], ['gran', '로봇들이 배추를 날라 주니 금방 끝났구나. 다 같이 하니 잔치 같았어.'], ['gran', '김치 한 통 담아 뒀다. 이 할미는 잘 익은 김치만 있으면 아무것도 안 부럽단다.'], ['L', 'kimchi']],
      8: [['gran', '요즘 밤마다 뜨개질을 한단다. 손주 녀석 생일 선물이야.'], ['gran', '손이 예전 같지 않아서, 인삼차 한 잔씩 마시면서 뜨지. 그게 내 보약이야.'], ['gran', '우편부장도 너무 무리하지 말거라. 네가 아프면 이 할미 마음이 아프단다.'], ['L', 'ginsengtea']]},
    kid: {
      3: [['kid', '우편부장님! 딸기밭에서 제일 큰 딸기 찾기 놀이 해요!'], ['kid', '제가 찾은 거 보세요, 주먹만 해요! 딸기는 세상에서 제일 맛있는 과일이에요!'], ['m', '삐빗, 크기 측정 완료! 마을 신기록이에요!'], ['L', 'berry']],
      6: [['kid', '오늘 받아쓰기 시험 망쳤어요… 엄마한테 혼날 것 같아요.'], ['kid', '…그래도 우편부장님이 괜찮다고 해 주니까 조금 나아요.'], ['kid', '딸기 스무디 한 잔이면 완전히 기운 날 것 같아요! 헤헤.'], ['L', 'smoothie']],
      8: [['kid', '비밀 하나 알려 드릴까요? 이건 제 보물 상자예요!'], ['kid', '우편부장님이 배달해 준 편지, 한 장도 안 버리고 다 모아 뒀어요!'], ['kid', '제 생일엔 딸기 케이크에 초 꽂고 우편부장님이랑 로봇들 다 초대할 거예요!'], ['L', 'berrycake']]},
    baker: {
      3: [['baker', '새벽 네 시에 일어나 반죽하는 게 제 하루의 시작이에요.'], ['baker', '좋은 빵은 좋은 밀에서 나와요. 우편부장님 밭 밀은 향부터 달라요.'], ['m', '밀밭이 바람에 출렁이면 빵 냄새가 나는 것 같아요!'], ['L', 'wheat']],
      6: [['baker', '어제 빵을 몽땅 태워 버렸어요. 하루 종일 울적했는데…'], ['baker', '모비가 "괜찮아요, 다시 구우면 돼요!" 하면서 밀가루 포대를 들고 왔지 뭐예요.'], ['baker', '고운 밀가루만 있으면 저는 언제든 다시 시작할 수 있어요.'], ['L', 'flour']],
      8: [['baker', '제 꿈은 언젠가 마을 축제에서 빵 잔치를 여는 거예요.'], ['baker', '빵마다 딸기잼을 듬뿍 발라서, 온 마을 사람이 한 입씩 먹는 거죠.'], ['baker', '그 첫 번째 손님은 꼭 우편부장님이었으면 좋겠어요.'], ['L', 'berryjam']]},
    fisher: {
      3: [['fisher', '허허, 비 오는 날엔 얼큰한 매운탕이 최고여.'], ['fisher', '옛날엔 낚은 고기로 한 솥 끓여서 마을 사람들이랑 나눠 먹었지.'], ['fisher', '자네도 언제 한 그릇 가져오게. 이 늙은이 입맛은 그거면 충분하구먼.'], ['L', 'spicystew']],
      6: [['fisher', '자네, 붕어 굽는 법 아나? 소금만 살짝 쳐서 숯불에 굽는 거여.'], ['fisher', '옛 우편부장이 제일 좋아하던 거라네. 둘이서 강가에서 참 많이도 구워 먹었지.'], ['m', '덕배 할아버지 이야기는 언제 들어도 따뜻해요.'], ['L', 'grilledfish']],
      8: [['fisher', '요즘 손이 떨려서 큰 고기는 못 끌어올리겠더구먼.'], ['fisher', '그래도 자네가 낚시터에 오면 마음이 든든해. 꼭 아들 같어.'], ['fisher', '장어 덮밥이나 한 그릇 같이 하세. 기운 나는 데는 그만한 게 없지.'], ['L', 'eelrice']]},
    painter: {
      3: [['painter', '우편부장님, 해바라기는 왜 늘 해만 바라볼까요?'], ['painter', '저는 그게 좋아요. 좋아하는 걸 계속 바라보는 거요. 그래서 제일 좋아하는 꽃이에요!'], ['m', '저도 우편부장님을 계속 바라봐요! 삐빗!'], ['L', 'sunflower']],
      6: [['painter', '요즘 그림이 안 그려져요. 하얀 캔버스만 보면 무서워요.'], ['painter', '…그런데 농장 꽃다발을 보니까 손이 저절로 움직였어요.'], ['painter', '해바라기 꽃다발은 저한테 물감보다 좋은 선물이에요.'], ['L', 'sunbouquet']],
      8: [['painter', '무지개 장미 들어 보셨어요? 일곱 빛깔 꽃잎이 핀대요.'], ['painter', '그걸로 만든 꽃다발을 그리는 게 제 오랜 꿈이에요.'], ['painter', '우편부장님 농장이라면 언젠가 피울 수 있을 것 같아요!'], ['L', 'rosebouquet']]},
    herb: {
      3: [['herb', '라벤더 향 맡아 보실래요? 숨을 천천히 들이쉬고…'], ['herb', '어때요, 마음이 차분해지죠. 저는 이 꽃이 세상에서 제일 좋아요.'], ['m', '제 회로도 차분해졌어요. 신기해요!'], ['L', 'lavender']],
      6: [['herb', '사실 저도 잠을 잘 못 자요. 생각이 많은 밤이 있거든요.'], ['herb', '그런 밤엔 라벤더 차를 한 잔 우려요. 따뜻한 김이 걱정을 데려가 줘요.'], ['herb', '우편부장님도 힘든 밤엔 꼭 말해 주세요. 차 한 잔 내어 드릴게요.'], ['L', 'lavtea']],
      8: [['herb', '인삼은 겨울 땅속에서 몇 해를 견뎌야 약이 돼요.'], ['herb', '사람도 마찬가지 같아요. 힘든 계절이 지나야 단단해지죠.'], ['herb', '이 마을에서 저는 조금 더 단단해졌어요. 우편부장님 덕분이에요.'], ['L', 'ginseng']]},
    cafe: {
      3: [['cafe', '봉주르! 아, 또 프랑스 말이 나왔네요. 하하.'], ['cafe', '이 향 맡아 보세요. 커피콩은 볶는 순간이 제일 행복해요.'], ['cafe', '좋은 커피콩만 보면 저는 아이처럼 신나요!'], ['L', 'coffee']],
      6: [['cafe', '오늘은 손님이 한 명도 없었어요. 이런 날도 있죠.'], ['cafe', '그래도 우편부장님이 와 주셨네요. 따뜻한 커피 한 잔 대접할게요.'], ['cafe', '사실 제가 마시는 것보다, 누가 제 커피를 마셔 주는 게 더 좋아요.'], ['L', 'coffeecup']],
      8: [['cafe', '보람 씨랑 새 메뉴를 고민 중이에요. 딸기 케이크에 어울리는 커피!'], ['cafe', '케이크 한 조각에 커피 한 잔. 제가 아는 가장 완벽한 오후예요.'], ['m', '저도 그 오후에 초대해 주세요!'], ['L', 'berrycake']]}};
  let hsT = 0;
  function heartSceneTick() {
    if (modal || DLG || TITLE || pulling || (typeof evQ !== 'undefined' && evQ.length)) return;
    if (performance.now() - hsT < 75000 && hsT) return;
    const X = xSt();
    for (const k of resHere()) {
      const h = G.hearts[k] || 0, S = HSC[k]; if (!S) continue;
      for (const L of HS_LV) if (h >= L && !X.hs[k + L]) {
        X.hs[k + L] = 1; hsT = performance.now();
        const raw = S[L], lid = (raw.find(l => l[0] === 'L') || [])[1];
        const lines = raw.filter(l => l[0] !== 'L' && (l[0] !== 'm' || G.bots.m));
        if (lid) lines.push(['sys', `💝 ${RES[k].n}${bat(RES[k].n) ? '이' : '가'} 아주 좋아하는 선물: ${itemN(lid)} · 취향 노트에 적었어요 · 🎫+1`]);
        playScene(lines, () => { if (lid) learn(k, lid, 2); G.tix += 1; G.cnt.xhs = (G.cnt.xhs || 0) + 1; sfx('ach'); bump(); save(); }, `${RES[k].n} · ♥${L} 이야기`);
        return;
      }
    }
  }

  /* 생일: 새 날 알림 + HUD 칩 */
  {
    const _nd = onNewDay;
    onNewDay = function () {
      const r = _nd.apply(this, arguments);
      try { const ks = resHere().filter(isBday); if (ks.length) setTimeout(() => toast('cake', `오늘은 ${ks.map(k => RES[k].n).join(' · ')} 생일!`, '선물하면 호감도 3배 · 마을 사연 창에서 선물해요'), 4200); } catch (e) { }
      return r;
    };
  }
  {
    const _rq = renderQuests;
    renderQuests = function () {
      const r = _rq.apply(this, arguments);
      try {
        if (TITLE) return r;
        const box = $$('quests'); let el = $$('xbday');
        const ks = G.lv >= 2 ? resHere().filter(k => isBday(k) && !giftedToday(k)) : [];
        if (ks.length && box) {
          if (!el) { el = document.createElement('div'); el.id = 'xbday'; el.className = 'qh wood'; }
          el.innerHTML = `${I('cake')}<span>오늘은 <b>${RES[ks[0]].n}</b> 생일</span><img src="${TH.res[ks[0]]}" alt="">`;
          el.onclick = e => { e.stopPropagation(); openGift(ks[0]); };
          const last = box.lastElementChild; if (el.parentNode !== box || el !== last) box.appendChild(el);
        } else if (el) el.remove();
      } catch (e) { console.error(e); }
      return r;
    };
  }

  /* ===================================================================
     연결: 창 그리기 · 열기 · 매 프레임(0.5초 간격)
     =================================================================== */
  const DSRC = { fest: '축제 보상', gift: '주민 선물', bug: '곤충 기증', meta: '완성도 보상' };
  {
    const _rm = renderModal;
    renderModal = function () {
      if (modal === 'xcomp') {
        mver = VER; const B = $$('wbody'); $$('wtitle').innerHTML = I('award') + '농장 완성도';
        B.innerHTML = swHTML('comp') + compHTML(); swFix(B, 'comp');
        B.querySelectorAll('[data-xm]').forEach(b => b.onclick = () => { mileClaim(+b.dataset.xm); renderModal(); });
        return;
      }
      if (modal === 'xgift') {
        mver = VER; const k = marg || giftK, B = $$('wbody'); if (!RES[k]) { closeModal(); return; }
        $$('wtitle').innerHTML = I('gift') + '선물하기'; B.innerHTML = giftHTML(k);
        B.querySelectorAll('[data-xg]').forEach(b => b.onclick = () => {
          const id = b.dataset.xg; if (giftedToday(k)) return;
          const t = (xSt().pk[k] || {})[id];
          ask({ t: `${RES[k].n}에게 선물할까요?`, d: `${itemN(id)} 1개를 줘요.${t === -1 ? '<br><b>싫어하는 선물이에요!</b>' : ''}${isBday(k) ? '<br>오늘은 생일이라 호감도 3배!' : ''}`, ok: '선물하기', ic: 'gift' }, () => doGift(k, id));
        });
        return;
      }
      const isGacha = modal === 'gacha', ex = isGacha && gtab === 'ex';
      let savedTop = 0;
      if (ex) { const B0 = $$('wbody'), L0 = B0 && B0.querySelector('.xexl'), W0 = B0 && B0.querySelector('.gw'); savedTop = [B0 ? B0.scrollTop : 0, L0 ? L0.scrollTop : 0, W0 ? W0.scrollTop : 0]; gtab = 'bot'; }
      let r;
      try { r = _rm.apply(this, arguments); } finally { if (ex) gtab = 'ex'; }
      try {
        const B = $$('wbody');
        if (isGacha && B.querySelector('.gnav')) {
          const nav = B.querySelector('.gnav');
          if (!nav.querySelector('.gb-ex')) {
            const eqb = nav.querySelector('.gb-eq');
            eqb.insertAdjacentHTML('afterend', `<button class="gb-ex${ex ? ' on' : ''}" data-xgt="ex"><span class="xgi">${ICON.gear}</span>부품 교환소<small>${ICON.gear}${fmt(G.gear)}</small></button>`);
            nav.querySelector('.gb-ex').onclick = () => { if (pulling) return; gtab = 'ex'; renderModal(); };
          }
          if (ex) {
            nav.querySelectorAll('[data-g]').forEach(b => b.classList.remove('on'));
            const bn = B.querySelector('.banner'); if (bn) bn.outerHTML = exHTML();
            B.querySelectorAll('[data-xt]').forEach(b => b.onclick = () => { exTab = b.dataset.xt; renderModal(); });
            B.querySelectorAll('[data-xb]').forEach(b => b.onclick = () => exBuyBot(b.dataset.xb));
            B.querySelectorAll('[data-xe]').forEach(b => b.onclick = () => exBuyEq(b.dataset.xe));
            const L1 = B.querySelector('.xexl'), W1 = B.querySelector('.gw'); B.scrollTop = savedTop[0]; if (L1) L1.scrollTop = savedTop[1]; if (W1) W1.scrollTop = savedTop[2];
          } else {
            const isB = gtab === 'bot', pw = B.querySelector('.pityw');
            if (pw) { pw.querySelectorAll('.ln,.pity').forEach(e => e.remove()); pw.insertAdjacentHTML('afterbegin', pityHTML(isB, 'foot')); pw.classList.add('xpw'); }
            nav.insertAdjacentHTML('afterend', pityHTML(isB, 'top')); nav.parentNode.classList.add('xgw');
          }
        }
        if (modal === 'ach' || modal === 'dex') swFix(B, modal);
        if (modal === 'story' && G.lv >= 2) storyGiftRows(B);
        if (modal === 'quest') questGiftBtns(B);
        if (modal === 'build') B.querySelectorAll('.dcard').forEach(c => { const s = c.querySelector('.dsrc'), n = c.querySelector('.dn'); if (!s || !n) return; const d = DECO.find(x => x.n === n.textContent); if (d && DSRC[d.src]) s.textContent = DSRC[d.src]; });
      } catch (e) { console.error(e); }
      return r;
    };
  }
  /* 마을 사연 창: 주민 호감도 줄에 생일 · 선물 버튼 */
  function storyGiftRows(B) {
    const secs = [...B.querySelectorAll('.sec')], sec = secs.find(s => s.textContent.includes('주민 호감도')); if (!sec) return;
    const list = sec.nextElementSibling; if (!list) return;
    const ks = resHere();
    [...list.querySelectorAll('.item')].forEach((it, i) => {
      const k = ks[i]; if (!k) return;
      const sub = it.querySelector('.sub'), done = giftedToday(k), bd = isBday(k);
      const gp = xSt().gp[k] || 0;
      if (sub) sub.innerHTML = `<span class="xsb">${I('cake')}생일 ${bdayTxt(k)}${bd ? ' <b class="xtd">오늘!</b>' : ''}</span><span class="xsb xgpt">다음 ♥${[0, 1, 2, 3].map(i => `<i class="${i < gp ? 'on' : ''}"></i>`).join('')}</span>`;
      it.classList.add('xres');
      it.insertAdjacentHTML('beforeend', `<button class="btn sm ${done ? 'gray' : bd ? 'gold' : 'blue'} xgbtn" data-xgo="${k}">${I(done ? 'check' : 'gift')}${done ? '완료' : '선물'}</button>`);
    });
    sec.insertAdjacentHTML('beforeend', `<small class="xsech">하루 한 번 선물 · 생일엔 3배</small>`);
    B.querySelectorAll('[data-xgo]').forEach(b => b.onclick = () => openGift(b.dataset.xgo));
  }
  /* 퀘스트 창 사이드 탭: 주민 카드 머리에 선물 버튼 */
  function questGiftBtns(B) {
    B.querySelectorAll('.qside h4').forEach(h4 => {
      const img = h4.querySelector('.qmini img'); if (!img) return;
      const k = resHere().find(x => TH.res[x] === img.getAttribute('src')); if (!k || h4.querySelector('[data-xgo]')) return;
      const done = giftedToday(k), bd = isBday(k);
      h4.insertAdjacentHTML('beforeend', `<button class="btn sm ${done ? 'gray' : bd ? 'gold' : 'blue'} xgbtn" data-xgo="${k}">${I(bd && !done ? 'cake' : done ? 'check' : 'gift')}${done ? '완료' : '선물'}</button>`);
    });
    B.querySelectorAll('[data-xgo]').forEach(b => b.onclick = () => openGift(b.dataset.xgo));
  }
  {
    const _om = openModal;
    openModal = function (m, arg) {
      const r = _om.apply(this, arguments);
      if (m === 'xcomp' || m === 'xgift') { const M = $$('modal'); M.classList.remove('wide'); }
      return r;
    };
  }
  {
    let t = 0, ct = 0;
    const _ct = contentTick;
    contentTick = function (dt) {
      const r = _ct.apply(this, arguments);
      if (TITLE) return r;
      t -= dt; if (t > 0) return r; t = .5;
      try { festTick(); heartSceneTick(); ct -= .5; if (ct <= 0) { ct = 3; compTick(); } } catch (e) { console.error(e); }
      return r;
    };
  }
  xSt();

  /* 테스트 · 디버그용 */
  window.XMETA = { st: xSt, compCats, compPct, mileClaim, festYear, exBuyBot, exBuyEq, exPrice: exBotPrice, doGift, openGift, prefOf, isBday, BDAY, PREF, HSC, heartSceneTick, festTick, pityHTML, exTab: v => { exTab = v; }, resetHsT: () => { hsT = 0; } };
})();
