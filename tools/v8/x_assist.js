/* ===================================================================
   x_assist: 미니게임 접근성 (체크리스트 #22 낚시 도우미 · #23 미니게임 난이도)
   상태: G.assist = { fish:0|1, reel:0|1, ms:0|1|2, bug:0|1|2 }  (0 쉬움 · 1 보통 · 2 어려움)
   - 낚시 도우미(켬): 초록 구간 ×1.5 · 바늘 흔들림 줄임 · 입질 여유 ×1.6
       + 자동 감기 보조: 바늘이 초록 구간 안에서 느려지고, 초록 구간이 바늘 쪽으로 천천히 다가옴
       보상: 물고기·도감·퀘스트는 그대로, 경험치만 -20%
   - 우편 분류 / 곤충 채집: 쉬움·보통·어려움 (fun.js 의 DIF 훅이 ASSIST.dif 를 읽음)
=================================================================== */
(function () {
  const $$ = id => document.getElementById(id);
  /* 새 아이콘 (lucide · ISC) */
  (function (o) { for (const k in o) if (!LI[k]) LI[k] = o[k]; })({
    'life-buoy': '<circle cx="12" cy="12" r="10" /> <path d="m4.93 4.93 4.24 4.24" /> <path d="m14.83 9.17 4.24-4.24" /> <path d="m14.83 14.83 4.24 4.24" /> <path d="m9.17 14.83-4.24 4.24" /> <circle cx="12" cy="12" r="4" />',
    gauge: '<path d="m12 14 4-4" /> <path d="M3.34 19a10 10 0 1 1 17.32 0" />'
  });
  const DEF = { fish: 0, reel: 1, ms: 1, bug: 1 };
  function AS() {
    if (!G.assist || typeof G.assist !== 'object') G.assist = {};
    const A = G.assist;
    for (const k in DEF) if (typeof A[k] !== 'number' || !isFinite(A[k])) A[k] = DEF[k];
    A.fish = A.fish ? 1 : 0; A.reel = A.reel ? 1 : 0;
    A.ms = Math.max(0, Math.min(2, A.ms | 0)); A.bug = Math.max(0, Math.min(2, A.bug | 0));
    return A;
  }
  const LV = ['쉬움', '보통', '어려움'];
  /* 우편 분류: t 시간 배수 · fall 낙하 시간 배수(클수록 느림) · gap 편지 간격 배수 · nb 시작 우편함 · nb4 4번째 우편함 등장(초) · pts 점수 배수 */
  const MSD = [
    { t: 1.25, fall: 1.35, gap: 1.3, nb: 3, nb4: 1e9, pts: .8 },
    { t: 1, fall: 1, gap: 1, nb: 3, nb4: 12, pts: 1 },
    { t: 1, fall: .8, gap: .82, nb: 4, nb4: -10, pts: 1.3 }];
  /* 곤충 채집: tol 판정 고리 폭 배수 · per 고리 주기 배수(클수록 느림) · xp 경험치 배수 */
  const BGD = [{ tol: 1.6, per: 1.25, xp: .8 }, { tol: 1, per: 1, xp: 1 }, { tol: .7, per: .9, xp: 1.25 }];
  const MS_TXT = ['천천히 · 우편함 3개 · 50초 · 점수 ×0.8', '기본 규칙 · 12초 뒤 우편함 4개 · 40초', '빠르게 · 처음부터 우편함 4개 · 점수 ×1.3'];
  const BG_TXT = ['겹침 판정 넓게 · 고리 천천히 · 경험치 ×0.8', '기본 규칙', '겹침 판정 좁게 · 경험치 ×1.25'];

  function dif(k) {
    const A = AS();
    if (k === 'ms') return Object.assign({ tol: 1, per: 1, xp: 1, lv: A.ms }, MSD[A.ms]);
    if (k === 'bug') return Object.assign({ t: 1, fall: 1, gap: 1, nb: 3, nb4: 12, pts: 1, lv: A.bug }, BGD[A.bug]);
    return null;
  }
  const segHTML = (key, cur) => `<div class="seg axseg" data-ax="${key}">${LV.map((n, i) => `<button data-axv="${i}" class="${cur === i ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  function setLv(key, v) { const A = AS(); if (A[key] === v) return; A[key] = v; try { sfx('open'); } catch (e) { } try { save(); } catch (e) { } }

  /* ---------- 우편 분류: 시작·결과 카드에 난이도 고르기 ---------- */
  function msSel(o) {
    const card = o.querySelector('.mscard'); if (!card) return;
    const A = AS(), old = card.querySelector('.axdif'); if (old) old.remove();
    const h = `<div class="axdif"><div class="axhd"><b>${I('gauge')}난이도</b><span class="axcur l${A.ms}">${LV[A.ms]}</span></div>${segHTML('ms', A.ms)}<small class="axd">${MS_TXT[A.ms]}</small></div>`;
    const anchor = card.querySelector('#msgo');
    if (card.classList.contains('res')) { const row = card.querySelector('.row'); row ? row.insertAdjacentHTML('beforebegin', h) : card.insertAdjacentHTML('beforeend', h); }
    else if (anchor) anchor.insertAdjacentHTML('beforebegin', h); else card.insertAdjacentHTML('beforeend', h);
    card.querySelectorAll('.axdif [data-axv]').forEach(b => b.onclick = e => { e.stopPropagation(); setLv('ms', +b.dataset.axv); msSel(o); });
  }
  function ov(game, o, kind) { try { if (game === 'ms' && kind) msSel(o); } catch (e) { console.error(e); } }

  /* ---------- 곤충 채집: 화면 아래 난이도 줄 ---------- */
  function bugRow() {
    const B = $$('wbody'); if (!B || !$$('bccv')) return;
    const A = AS(); let r = $$('axbug');
    const h = `<b>${I('gauge')}난이도</b>${segHTML('bug', A.bug)}<small class="axd">${BG_TXT[A.bug]}</small>`;
    if (!r) { const ctl = B.querySelector('.fctl'); if (!ctl) return; ctl.insertAdjacentHTML('afterend', `<div class="axrow" id="axbug"></div>`); r = $$('axbug'); }
    r.innerHTML = h;
    /* 바꾸면 지금 곤충에도 바로 적용 (휘두르는 중이면 다음 시도부터) */
    r.querySelectorAll('[data-axv]').forEach(b => b.onclick = e => {
      e.stopPropagation(); setLv('bug', +b.dataset.axv);
      const bc = window.FUN && FUN.bc(); if (bc && (bc.ph === 'aim' || bc.ph === 'dodge')) bc.dif = dif('bug');
      bugRow();
    });
  }

  /* ---------- 낚시 도우미 ---------- */
  const _fa = fishAct;
  fishAct = function () {
    const was = FS && FS.ph, r = _fa.apply(this, arguments);
    try {
      if (FS && was === 'bite' && FS.ph === 'reel' && AS().fish) {
        const z0 = FS.zw; FS.as = 1;
        FS.zw = Math.min(.55, FS.zw * 1.5);
        FS.zx = Math.max(.02, Math.min(.98 - FS.zw, FS.zx - (FS.zw - z0) / 2));
        FS.sp *= .85;
      }
    } catch (e) { console.error(e); }
    return r;
  };
  const _ft = fishTick;
  fishTick = function (dt) {
    if (modal === 'fish' && FS && G.assist && G.assist.fish) {
      if (FS.ph === 'bite') FS.bt -= dt * .4; /* 입질 판정 0.95초 → 약 1.6초 */
      else if (FS.ph === 'reel' && FS.as && FS.f) {
        const A = G.assist;
        FS.t += dt; if (FS.flash > 0) FS.flash -= dt; if (FS.shake > 0) FS.shake -= dt;
        let sp = FS.sp * (FS.f.r >= 3 ? 1 + .1 * Math.sin(FS.t * 2.3) : 1); /* 큰 물고기 흔들림 0.35 → 0.1 */
        const inZ = FS.m >= FS.zx && FS.m <= FS.zx + FS.zw;
        if (A.reel && inZ) sp *= .55;
        FS.m += FS.dir * dt * sp; if (FS.m > 1) { FS.m = 1; FS.dir = -1; } if (FS.m < 0) { FS.m = 0; FS.dir = 1; }
        if (A.reel) { const c = FS.zx + FS.zw / 2, d = FS.m - c, st = Math.min(Math.abs(d), dt * .1); FS.zx = Math.max(.02, Math.min(.98 - FS.zw, FS.zx + Math.sign(d) * st)); }
        return;
      }
    }
    return _ft.apply(this, arguments);
  };
  const _fc = fishCatch;
  fishCatch = function () {
    if (!(FS && FS.as)) return _fc.apply(this, arguments);
    const _ax = addXP; addXP = x => _ax(Math.max(1, Math.round(x * .8)));
    try { return _fc.apply(this, arguments); }
    finally { addXP = _ax; if (FS && FS.xp) FS.xp = Math.max(1, Math.round(FS.xp * .8)); }
  };
  const _fh = fishHTML;
  fishHTML = function () {
    let h = _fh.apply(this, arguments);
    const on = AS().fish;
    const chip = `<button class="axchip${on ? ' on' : ''}" id="axfish" aria-pressed="${on ? 'true' : 'false'}">${I('life-buoy')}도우미 ${on ? '켬' : '끔'}</button>`;
    /* 낚시 화면 왼쪽 아래 구석에 얹음 (머리줄 알약이 두 줄로 밀리지 않게) · 결과 카드(#fishres)가 위에 덮음 */
    return h.replace('<div id="fishres">', chip + '<div id="fishres">');
  };
  const _bf = bindFish;
  bindFish = function (B) {
    const r = _bf.apply(this, arguments);
    const c = $$('axfish');
    if (c) c.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      const A = AS(); A.fish = A.fish ? 0 : 1; try { save(); } catch (er) { }
      toast('life-buoy', A.fish ? '낚시 도우미를 켰어요' : '낚시 도우미를 껐어요', A.fish ? '초록 구간 넓게 · 입질 여유 · 경험치 -20%' : '다음 입질부터 기본 규칙');
      renderModal();
    };
    return r;
  };
  /* 결과 카드: 도우미로 낚았으면 표시 */
  const _fu = fishUI;
  fishUI = function () {
    const r = _fu.apply(this, arguments);
    try {
      if (FS && FS.ph === 'done' && FS.as) { const fr = document.querySelector('#fishres .fst'); if (fr && !fr.querySelector('.axtag')) fr.insertAdjacentHTML('beforeend', ' <span class="axtag">도우미 · 경험치 -20%</span>'); }
      if (FS && FS.ph === 'reel' && FS.as && G.assist.reel) { const p = $$('fishp'); if (p && !p.querySelector('.axtag')) p.insertAdjacentHTML('beforeend', ' <span class="axtag">자동 감기</span>'); }
    } catch (e) { }
    return r;
  };

  /* ---------- 창 연결: 곤충 채집 · 설정 ---------- */
  const _rm = renderModal;
  renderModal = function () {
    const r = _rm.apply(this, arguments);
    try {
      if (modal === 'bugcatch') bugRow();
      else if (modal === 'settings' && !TITLE && typeof G === 'object' && G) setRows();
    } catch (e) { console.error(e); }
    return r;
  };

  function setRows() {
    const B = $$('wbody'); if (!B) return; const set = B.querySelector('.set'); if (!set || $$('axset')) return;
    const A = AS();
    const onoff = (key, v) => `<div class="seg axseg" data-ax="${key}">${['끔', '켬'].map((n, i) => `<button data-axv="${i}" class="${v === i ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    const h = `<div id="axset"><div class="sec">미니게임</div>
      <div class="lrow"><span>${I('life-buoy')}낚시 도우미</span>${onoff('fish', A.fish)}</div>
      <small class="axnote">초록 구간 1.5배 · 바늘 흔들림 줄임 · 입질 여유 · 물고기는 그대로, 경험치 -20%</small>
      <div class="lrow${A.fish ? '' : ' axoff'}"><span>${I('refresh-cw')}자동 감기 보조</span>${onoff('reel', A.reel)}</div>
      <small class="axnote">도우미가 켜져 있을 때 · 바늘이 초록 구간에서 느려지고 구간이 바늘 쪽으로 다가와요</small>
      <div class="lrow"><span>${I('mailbox')}우편 분류</span>${segHTML('ms', A.ms)}</div>
      <div class="lrow"><span>${I('bug')}곤충 채집</span>${segHTML('bug', A.bug)}</div>
      <small class="axnote">뽑기권은 어느 난이도든 우편 분류 S등급(하루 1번)에서만 나와요</small></div>`;
    const secs = [...set.querySelectorAll('.sec')], ctl = secs.find(s => /조작/.test(s.textContent));
    if (ctl) ctl.insertAdjacentHTML('beforebegin', h); else set.insertAdjacentHTML('beforeend', h);
    $$('axset').querySelectorAll('[data-ax]').forEach(sg => sg.querySelectorAll('[data-axv]').forEach(b => b.onclick = () => {
      const k = sg.dataset.ax, v = +b.dataset.axv; setLv(k, v);
      const wb = $$('wbody'), st = wb ? wb.scrollTop : 0; $$('axset').remove(); setRows(); if (wb) wb.scrollTop = st;
    }));
  }

  /* 세이브: 새 게임(fresh)에 기본값 · 이미 불러온 세이브(옛 세이브 포함)도 지금 채움 */
  fresh = (o => function () { const g = o.apply(this, arguments); if (g && typeof g === 'object' && !g.assist) g.assist = Object.assign({}, DEF); return g; })(fresh);
  try { if (typeof G === 'object' && G) AS(); } catch (e) { }

  window.ASSIST = { dif, ov, st: AS, LV };
})();
