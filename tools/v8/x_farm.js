/* x_farm: 로봇 작업 규칙 · 작물 품질 · 비료 · 창고 가득 · 로봇 쉬는 동작/수다 · 색약 표시 · 초반 안내
   - 저장: G.xf = { rules:{k:{h,w,keep,pr}}, q:{작물:[은,금]}, autoSell, t2, hint:{} }
           타일 G.tiles[i].f = 비료 단계(1 거름 · 2 황금 비료) · 작물 g.c.hp(직접 심음) g.c.hw(직접 물) g.c.q(품질 0/1/2)
   - 창고 G.store 는 그대로(작물 수). 품질은 '그중 은 · 금이 몇 개' 만 따로 셈 → 다른 코드가 작물을 꺼내 쓰면 낮은 품질부터 빠짐
   - 팔 때(출하 상자 · 시장 배달 · 용의 비행)만 좋은 것부터 빠지고 값이 ×1.25 / ×1.6 */
(function () {
  'use strict';
  const XF = window.XF = { fm: 0, bursts: [] };
  const Q_MUL = [1, 1.25, 1.6], Q_N = ['일반', '은', '금'];
  const FJ = ['plant', 'water', 'harvest'];
  const FERT_N = ['', '거름', '황금 비료'];

  /* ---------- 저장 ---------- */
  function S() {
    let o = G.xf; if (!o || typeof o !== 'object') o = G.xf = {};
    if (!o.rules || typeof o.rules !== 'object') o.rules = {};
    if (!o.q || typeof o.q !== 'object') o.q = {};
    if (!o.hint || typeof o.hint !== 'object') o.hint = {};
    if (o.autoSell == null) o.autoSell = 1;
    return o;
  }
  function ruleOf(k) {
    const R0 = S().rules; let r = R0[k];
    if (!r || typeof r !== 'object') r = R0[k] = {};
    if (r.h !== 1) r.h = 0;
    if (![0, 20, 40].includes(r.w)) r.w = 0;
    if (!Array.isArray(r.keep)) r.keep = [];
    if (r.pr != null && !Array.isArray(r.pr)) r.pr = null;
    return r;
  }
  XF.ruleOf = ruleOf;
  S();
  const full = () => storeTotal() >= shedCap();
  const t1On = () => G.lv >= 3;
  const t2On = () => !!S().t2;

  /* ===================================================================
     품질
     =================================================================== */
  /* 돌봄 점수 → 은/금 확률. 직접 심기 +1 · 직접 물 +1 · 거름 +2 · 황금 비료 +4 */
  function qPts(g) { const c = g.c; return (c.hp ? 1 : 0) + (c.hw ? 1 : 0) + (g.f === 2 ? 4 : g.f === 1 ? 2 : 0); }
  function qChance(P) { const pg = Math.min(.6, .02 + P * .07), ps = Math.min(.9 - pg, .13 + P * .06); return [pg, ps]; }
  XF.qChance = qChance;
  /* 익은 순간(처음 볼 때) 품질을 정함 · 이미 정했으면 그대로 */
  function qRoll(i) {
    const g = G.tiles[i]; if (!g || !g.c || g.c.g < 1) return 0;
    if (g.c.q == null) { const [pg, ps] = qChance(qPts(g)), r = Math.random(); g.c.q = r < pg ? 2 : r < pg + ps ? 1 : 0; }
    return g.c.q;
  }
  XF.qRoll = qRoll;
  /* 창고 수가 줄었으면 낮은 품질부터 뺌 (일반 → 은 → 금) */
  function qFix(id) {
    const Q = S().q, a = Q[id]; if (!a) return;
    if (!Array.isArray(a) || a.length < 2) { delete Q[id]; return; }
    a[0] = Math.max(0, a[0] | 0); a[1] = Math.max(0, a[1] | 0);
    const tot = G.store[id] || 0;
    let over = a[0] + a[1] - tot;
    if (over > 0) { const d = Math.min(over, a[0]); a[0] -= d; over -= d; a[1] = Math.max(0, a[1] - over); }
    if (!a[0] && !a[1]) delete Q[id];
  }
  function qFixAll() { for (const id in S().q) qFix(id); }
  XF.qFixAll = qFixAll;
  /* 팔 때: 좋은 것부터 n개 꺼내고, 시세 1개 값 대비 더 받을 몫(배수-1 합)을 돌려줌 */
  function qTakeTop(id, n) {
    const a = S().q[id]; if (!a || n <= 0) return 0;
    const g = Math.min(n, a[1]); a[1] -= g; const s = Math.min(n - g, a[0]); a[0] -= s;
    if (!a[0] && !a[1]) delete S().q[id];
    return g * (Q_MUL[2] - 1) + s * (Q_MUL[1] - 1);
  }
  function qAdd(id, q, n) { if (q <= 0 || n <= 0) return; qFix(id); const Q = S().q, a = Q[id] || (Q[id] = [0, 0]); a[q - 1] += n; }
  XF.qCount = id => { qFix(id); const a = S().q[id]; return a ? [a[0], a[1]] : [0, 0]; };

  /* 직접 심기 · 직접 물 주기 기록 */
  const _plant = plant;
  plant = function (i, W) {
    const r = _plant.apply(this, arguments);
    if (r && !W) { const g = G.tiles[i]; if (g && g.c) g.c.hp = 1; }
    return r;
  };
  const _wt = waterTile;
  waterTile = function (i) {
    const r = _wt.apply(this, arguments);
    if (r) { const g = G.tiles[i]; if (g && g.c) g.c.hw = 1; }
    return r;
  };
  if (typeof fldPlantAll === 'function') {
    const _pa = fldPlantAll;
    fldPlantAll = function (f) {
      const was = new Set(); G.tiles.forEach((g, i) => { if (g && g.c) was.add(i); });
      const r = _pa.apply(this, arguments);
      G.tiles.forEach((g, i) => { if (g && g.c && !was.has(i)) g.c.hp = 1; });
      return r;
    };
  }

  /* 수확: 품질 · 떠오르는 글자에 별 · 보너스 경험치 · 비료 소모 */
  const _hv = harvest;
  harvest = function (i, W) {
    const g = G.tiles[i], c = g && g.c, id = c && c.id;
    let q = 0;
    if (c && c.g >= 1) { q = qRoll(i); qFix(id); }
    const before = id ? (G.store[id] || 0) : 0, nf0 = floats.length;
    const r = _hv.apply(this, arguments);
    if (r && id) {
      g.f = 0;
      /* 로봇: 행운 능력치로 한 단계 오를 수 있음 */
      if (W && q < 2) { let lk = 0; try { lk = luck(W); } catch (e) { } if (Math.random() < lk * .5) q++; }
      const n = Math.max(0, (G.store[id] || 0) - before);
      if (q > 0 && n > 0) {
        qAdd(id, q, n);
        G.cnt['xq' + q] = (G.cnt['xq' + q] || 0) + n;
        const cb = CB[id], xp = Math.max(1, Math.round((cb ? cb.xp : 1) * n * (q === 2 ? .5 : .2)));
        addXP(xp);
        const p = tileC(i);
        for (let k = floats.length - 1; k >= nf0 && k >= 0; k--) {
          const f = floats[k];
          if (Math.abs(f.x - p.x) < .01 && Math.abs(f.y - (p.y - .6)) < .01) { f.txt += q === 2 ? ' ★금' : ' ★은'; if (q === 2) f.col = '#B07A10'; break; }
        }
        if (q === 2) fx(p.x, p.y - .5, 'spark', 6);
      }
    }
    return r;
  };

  /* ---------- 팔기 ---------- */
  const _ship = shipSell;
  shipSell = function (id, n) {
    qFix(id);
    if (XF._low) { const v = _ship.apply(this, arguments); qFix(id); return v; }
    const m = Math.min(n, G.store[id] || 0); if (m <= 0) return _ship.apply(this, arguments);
    const extra = qTakeTop(id, m);
    const v = _ship.apply(this, arguments);
    if (!v) return v;
    const b = Math.round(price(id) * .7 * extra);
    if (b > 0) { G.coins += b; G.cnt.earn = (G.cnt.earn || 0) + b; }
    return v + b;
  };
  const _take = takeIt;
  takeIt = function (id) { const r = _take.apply(this, arguments); if (CB[id]) qFix(id); return r; };
  /* 용의 비행: 창고에서 바로 파는 스킬 */
  try {
    const D = BX && BX.SK && BX.SK.d;
    if (D) {
      const run0 = D.run;
      D.run = function (W) {
        qFixAll(); const pre = Object.assign({}, G.store);
        const msg = run0.apply(this, arguments);
        let b = 0;
        for (const id in pre) { const d = pre[id] - (G.store[id] || 0); if (d > 0) b += price(id) * qTakeTop(id, d); }
        b = Math.round(b);
        if (b > 0) { G.coins += b; G.cnt.earn = (G.cnt.earn || 0) + b; return (msg || '') + ` ★+${b}`; }
        return msg;
      };
    }
  } catch (e) { console.error(e); }

  /* ===================================================================
     비료
     =================================================================== */
  function fertCost(t, i) {
    const g = G.tiles[i], id = (g && g.c && g.c.id) || fldSel(fldOf(i)), p = CB[id] ? CB[id].p : 6;
    return t === 2 ? Math.max(4, Math.round(p * .2)) : Math.max(1, Math.round(p * .07));
  }
  XF.fertCost = fertCost;
  /* 0 가능 · 1 잠김 · 2 이미 있음 · 3 다 익음 */
  function fertWhy(t, i) {
    if (!unlocked(i)) return 1; const g = G.tiles[i];
    if ((g.f || 0) >= t) return 2;
    if (g.c && g.c.g >= 1) return 3;
    return 0;
  }
  function fertApply(t, i, quiet) {
    const why = fertWhy(t, i), p = tileC(i);
    if (why) {
      if (!quiet) floatAt(p.x, p.y - .6, why === 2 ? '비료가 이미 있어요' : why === 3 ? '다 익어서 수확해요' : '잠긴 칸', '#7A5530', 1);
      return false;
    }
    const c = fertCost(t, i);
    if (G.coins < c) { if (!quiet) banner('💰 코인이 부족해요', `${FERT_N[t]} 한 칸 ${c}💰`, 1.6); return false; }
    G.coins -= c; G.tiles[i].f = t;
    G.cnt.fert = (G.cnt.fert || 0) + 1;
    fx(p.x, p.y - .1, t === 2 ? 'spark' : 'dust', t === 2 ? 6 : 5);
    floatAt(p.x, p.y - .6, `${FERT_N[t]} -${c}💰`, t === 2 ? '#B07A10' : '#7A5530', 1);
    try { beep(t === 2 ? 880 : 420, .06, 'triangle', .03, t === 2 ? 1320 : 300); } catch (e) { }
    bump(); return true;
  }
  XF.fertApply = fertApply;
  function fieldTiles(f) { const F = fldGeo()[f], L = []; for (let j = 0; j < F.w * F.h; j++) { const i = F.base + j; if (unlocked(i)) L.push(i); } return L; }
  function fertField(f, t) {
    const L = fieldTiles(f).filter(i => !fertWhy(t, i));
    if (!L.length) { banner('비료를 줄 칸이 없어요', '이미 비료가 있거나 다 익은 칸이에요', 1.6); return; }
    let n = 0, cost = 0;
    for (const i of L) { const c = fertCost(t, i); if (G.coins < c) break; G.coins -= c; cost += c; G.tiles[i].f = t; n++; const p = tileC(i); setTimeout(() => fx(p.x, p.y - .1, t === 2 ? 'spark' : 'dust', 3), n * 35); }
    if (!n) { banner('💰 코인이 부족해요', `${FERT_N[t]} 한 칸 ${fertCost(t, L[0])}💰`, 1.6); return; }
    G.cnt.fert = (G.cnt.fert || 0) + n;
    const F = fldGeo()[f]; floatAt(F.x + fldW(f) / 2, F.y + fldH(f) / 2 - .8, `${FERT_N[t]} ${n}칸 · -${cost.toLocaleString()}💰`, t === 2 ? '#B07A10' : '#7A5530', 1.6);
    sfx && sfx('open'); bump();
  }
  XF.fertField = fertField;
  function fertQuote(f, t) { let n = 0, c = 0; for (const i of fieldTiles(f)) if (!fertWhy(t, i)) { n++; c += fertCost(t, i); } return { n, c }; }

  /* 밭 관리 창: 비료 주기 줄 */
  const _fa = fldActHTML;
  fldActHTML = function (f) {
    const h = _fa.apply(this, arguments);
    if (!t1On()) return h;
    const b = t => {
      const on = t === 1 || t2On(), q = on ? fertQuote(f, t) : { n: 0, c: 0 };
      if (!on) return `<button class="btn gray sm xf-fb" disabled>${I('lock')}황금 비료</button>`;
      return `<button class="btn ${q.n && G.coins >= q.c ? (t === 2 ? 'gold' : 'blue') : 'gray'} sm xf-fb" data-xff="${f}" data-xft="${t}" ${q.n ? '' : 'disabled'}><img src="${XF.th(t)}" alt="">${FERT_N[t]}${q.n ? ` · ${q.n}칸 ${q.c.toLocaleString()}💰` : ' · 다 줬어요'}</button>`;
    };
    return h + `<div class="xf-frow"><span class="xf-fl">${I('sparkles')}비료<small>품질 ★ 확률 ↑ · 한 번 수확까지${t2On() ? '' : ' · 황금 비료는 자동 파종기를 놓으면 열려요'}</small></span><div class="xf-fbs">${b(1)}${b(2)}</div></div>`;
  };
  const _fb = fldBind;
  fldBind = function (B) {
    const r = _fb.apply(this, arguments);
    B.querySelectorAll('[data-xff]').forEach(el => el.onclick = e => { e.stopPropagation(); fertField(+el.dataset.xff, +el.dataset.xft); renderModal(); });
    return r;
  };

  /* 비료 자루 썸네일 */
  const THC = {};
  XF.th = t => THC[t] || (THC[t] = (typeof pxThumb === 'function' && pxHas('xf:bag' + t)) ? pxThumb('xf:bag' + t, 64, .9) : '');

  /* 핫바: 비료 칸 (누를 때마다 끔 → 거름 → 황금 비료) */
  const _rh = renderHotbar;
  renderHotbar = function () {
    const r = _rh.apply(this, arguments);
    try {
      const hb = document.getElementById('hotbar');
      if (hb && t1On() && !hb.classList.contains('uicz')) {
        if (XF.fm === 2 && !t2On()) XF.fm = 0;
        const t = XF.fm || 1;
        if (XF.fm) hb.querySelectorAll('.slot[data-c].on').forEach(el => el.classList.remove('on'));
        hb.insertAdjacentHTML('beforeend', `<div class="slot xf-fs${XF.fm ? ' on' : ''}" id="xffs" title="비료 뿌리기"><span class="k">비료</span><img src="${XF.th(t)}" alt=""><span class="pr">${XF.fm ? FERT_N[XF.fm].replace(' 비료', '') : '끔'}</span></div>`);
        hb.querySelector('#xffs').onclick = () => {
          XF.fm = XF.fm === 0 ? 1 : XF.fm === 1 && t2On() ? 2 : 0;
          if (XF.fm) { const i = fieldTiles(G.fcur)[0]; banner(`${XF.fm === 2 ? '✨' : '🌱'} ${FERT_N[XF.fm]} 뿌리기`, `밭 칸을 누르거나 끌어서 뿌려요 · 칸마다 약 ${i != null ? fertCost(XF.fm, i) : '?'}💰 · 다시 누르면 꺼져요`, 2.2); }
          else banner('비료 뿌리기 끔', '밭을 누르면 다시 심고 · 물 주고 · 수확해요', 1.4);
          try { sfx('open'); } catch (e) { }
          renderHotbar();
        };
        hb.querySelectorAll('.slot[data-c]').forEach(el => el.addEventListener('click', () => { if (XF.fm) { XF.fm = 0; renderHotbar(); } }));
      }
    } catch (e) { console.error(e); }
    return r;
  };
  /* 비료 모드: 밭 칸 누르기 · 끌기 */
  const _tap = onTap;
  onTap = function (sx, sy) {
    if (XF.fm && !TITLE && !DLG && !(typeof DECO_M !== 'undefined' && DECO_M.on)) {
      if (XF._drag) { XF._drag = 0; return; }
      const w = toWorld(sx, sy), i = fldHit(w.x, w.y);
      if (i >= 0 && unlocked(i)) { fldPick(fldOf(i)); fertApply(XF.fm, i); return; }
    }
    return _tap.apply(this, arguments);
  };
  (function () {
    const cvE = document.getElementById('cv'); if (!cvE) return;
    let D = null;
    const tile = e => { const w = toWorld(e.clientX, e.clientY), i = fldHit(w.x, w.y); return i >= 0 && unlocked(i) ? i : -1; };
    addEventListener('pointerdown', e => {
      D = null; XF._drag = 0;
      if (!XF.fm || e.target !== cvE || modal || TITLE || DLG || ptrs.size > 0) return;
      const i = tile(e); if (i < 0) return;
      D = { id: e.pointerId, x: e.clientX, y: e.clientY, last: i, start: i, did: 0 };
    }, true);
    addEventListener('pointermove', e => {
      if (!D || e.pointerId !== D.id) return;
      if (ptrs.size > 1) { D = null; return; }
      if (!D.did && Math.abs(e.clientX - D.x) + Math.abs(e.clientY - D.y) < 8) return;
      e.stopPropagation();
      if (!D.did) { D.did = 1; XF._drag = 1; fldPick(fldOf(D.start)); fertApply(XF.fm, D.start, true); }
      const i = tile(e); if (i < 0 || i === D.last) return; D.last = i;
      if (fldOf(i) === fldOf(D.start)) fertApply(XF.fm, i, true);
    }, true);
    const end = e => { if (D && e.pointerId === D.id) D = null; };
    addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  })();

  /* ===================================================================
     그리기: 마른 밭 금 · 비료 · 익음 반짝 · 품질 별 · 스킬 폭죽
     =================================================================== */
  const _soil = pxSoil;
  pxSoil = function (x, y, wet, locked) {
    const r = _soil.apply(this, arguments);
    if (locked || !PXON) return r;
    const i = fldHit(x + .5, y + .5); if (i < 0) return r;
    const g = G.tiles[i]; if (!g) return r;
    const dry = g.c && g.c.g < 1 && !(g.c.w > 0);
    if (dry) { ctx.save(); ctx.translate(x * TS, y * TS); pxAt(ctx, 'xf:crack'); ctx.restore(); }
    return r;
  };
  /* 밭 맨 아래 줄은 앞 울타리가 아래쪽을 덮으니 표시를 조금 위로 */
  function lastRow(i) { const f = fldOf(i); if (f === 0) return Math.floor(i / 6) === G.N - 1; const F = fldGeo()[f]; return i - F.base >= (F.h - 1) * F.w; }
  const _fd = fldDraw;
  fldDraw = function (add, fence, t) {
    const r = _fd.apply(this, arguments);
    try {
      for (let i = 0; i < G.tiles.length; i++) {
        const g = G.tiles[i]; if (!g || !unlocked(i)) continue;
        const ripe = g.c && g.c.g >= 1, dry = g.c && !ripe && !(g.c.w > 0), fm = !ripe && g.f;
        if (!ripe && !dry && !fm) continue;
        const p = tileC(i), key = p.y * TS + 10.5, lr = lastRow(i);
        if (!ripe) {
          add(key, () => { ctx.save(); ctx.translate(p.x * TS, p.y * TS); if (dry) pxAt(ctx, 'xf:dry', 1, 5, lr ? 1 : 7); if (fm) pxAt(ctx, 'xf:fm' + (g.f === 2 ? 2 : 1), 1, -6, lr ? 1 : 7); ctx.restore(); });
          continue;
        }
        const q = qRoll(i), fr = ((t * 1.6 + i * .37) | 0) % 2;
        add(key, () => {
          ctx.save(); ctx.translate(p.x * TS, p.y * TS);
          pxAt(ctx, 'xf:ripe:' + fr, 1, 5, -10);
          if (q) pxAt(ctx, 'xf:qs' + q, 1, -5, lr ? -3 : 4);
          ctx.restore();
        });
      }
      const now = performance.now();
      for (let k = XF.bursts.length - 1; k >= 0; k--) {
        const b = XF.bursts[k], a = (now - b.t0) / 1000;
        if (a > .5) { XF.bursts.splice(k, 1); continue; }
        add((b.y + 1.2) * TS, () => { ctx.save(); ctx.translate(b.x * TS, b.y * TS); pxAt(ctx, 'xf:burst:' + Math.min(2, (a / .16) | 0)); ctx.restore(); });
      }
    } catch (e) { }
    return r;
  };

  /* ===================================================================
     로봇 작업 규칙
     =================================================================== */
  /* 1) 수확 규칙(금 품질만) · 2) 밭 순서 */
  const _nt = nearestTile;
  nearestTile = function (W, pred) {
    const r = W && W.k && G.xf && G.xf.rules && G.xf.rules[W.k];
    if (!r) return _nt.apply(this, arguments);
    let p = pred;
    if (r.h === 1) p = (g, i) => pred(g, i) && !(g.c && g.c.g >= 1 && qRoll(i) < 2);
    if (Array.isArray(r.pr) && r.pr.length) {
      const mine = fldBotFields(W.k);
      for (const f of r.pr) { if (!mine.includes(f)) continue; const j = _nt.call(this, W, (g, i) => fldOf(i) === f && p(g, i)); if (j >= 0) return j; }
      return _nt.call(this, W, (g, i) => !r.pr.includes(fldOf(i)) && p(g, i));
    }
    return _nt.call(this, W, p);
  };
  const marketReady = () => Object.keys(G.bots).some(k => G.bots[k].job === 'market' && R[k]);
  /* 창고가 가득: 배달 로봇이 없으면 수확 로봇이 출하 상자로 몇 개 팜 (낮은 값부터) */
  function autoShip(W) {
    W.status = '창고 가득 · 출하 상자로 정리하러 가요'; W.hold = 'crate';
    goTo(W, { x: P.SHIP.x - .1, y: P.SHIP.y + .62 }, () => {
      W.hold = 'crate';
      work(W, .9, () => {
        W.hold = null;
        let left = 8, v = 0;
        const ids = Object.keys(G.store).filter(id => G.store[id] > 0).sort((a, b) => price(a) - price(b));
        XF._low = 1;
        try { for (const id of ids) { if (left <= 0) break; const q = Math.min(left, G.store[id]); v += shipSell(id, q); left -= q; } } finally { XF._low = 0; }
        if (v) { floatAt(P.SHIP.x, P.SHIP.y - 1.3, `자동 출하 +${v}💰`, '#8A5A12', 1.6); sayW(W, '창고 정리 끝!', 1.6); G.cnt.xfAuto = (G.cnt.xfAuto || 0) + 1; }
        drain(W, 2);
      });
    });
  }
  const _think = think;
  think = function (W) {
    const b = W && G.bots[W.k];
    if (!b || b.bat < 18 || !FJ.includes(b.job) || !fldBotFields(W.k).length) return _think.apply(this, arguments);
    const r = ruleOf(W.k);
    if (b.job === 'water' && r.w > 0 && W.can <= 0) {
      const pct = G.tank.w / Math.max(1, tankCap()) * 100;
      if (W._wsave ? pct < r.w + 10 : pct < r.w) {
        W._wsave = 1; W.hold = null; W.status = `물탱크 아끼는 중 · ${r.w}% 미만이면 쉬어요`;
        idleNear(W); return;
      }
      W._wsave = 0;
    }
    if (b.job === 'harvest' && full() && S().autoSell && !marketReady()) { autoShip(W); return; }
    const out = _think.apply(this, arguments);
    if (r.h === 1 && W.status === '익은 작물을 찾는 중') W.status = '금 품질만 수확해요 · 기다리는 중';
    return out;
  };

  /* 3) 배달 로봇: 보관할 작물은 시장에 안 가져감 · 실은 작물 품질 값 */
  const _upd = updRobot;
  updRobot = function (W, dt) {
    const b = W && G.bots[W.k];
    if (!b) return _upd.apply(this, arguments);
    let r;
    if (b.job === 'market') {
      const rl = S().rules[W.k], keep = rl && rl.keep && rl.keep.length && !(S().autoSell && full()) ? rl.keep : null;
      let hid = null;
      if (keep) { hid = {}; for (const id of keep) if (G.store[id] > 0) { hid[id] = G.store[id]; delete G.store[id]; } }
      const pre = W.carry;
      try { r = _upd.apply(this, arguments); }
      finally { if (hid) for (const id in hid) G.store[id] = (G.store[id] || 0) + hid[id]; }
      if (W.carry !== pre && W.carry && typeof W.carry === 'object') {
        let x = 0; for (const id in W.carry) x += price(id) * qTakeTop(id, W.carry[id]);
        W._qb = (W._qb || 0) + x;
      }
      if (W.coins > 0 && W._qb) { W.coins += Math.round(W._qb * (W.k === 'r' ? 1.15 : W.k === 'f' ? 1.25 : 1)); W._qb = 0; }
    } else r = _upd.apply(this, arguments);
    try { post(W, dt, b); } catch (e) { }
    return r;
  };

  /* ===================================================================
     로봇의 매력: 쉬는 동작 · 스킬 발동 연출
     =================================================================== */
  const IA = ['stretch', 'look', 'hop', 'sit'];
  function post(W, dt, b) {
    if (!(dt > 0)) return;
    /* 스킬 발동 감지 (bots.js 가 b.sn 을 올림) */
    const sn = b.sn || 0;
    if (W._xsn == null) W._xsn = sn;
    else if (sn > W._xsn) { W._xsn = sn; skillShow(W); }
    /* 쉬는 동작 */
    const rest = W.st === 'idle' && !W.moving && W.vis !== false && b.bat >= 18;
    if (!rest) { if (W._ia) W._ia = null; W._it = Math.max(W._it || 0, 2.5); return; }
    if (W._ia) {
      const a = W._ia; a.t -= dt;
      if (a.k === 'look') { a.c -= dt; if (a.c <= 0) { a.c = .45; W.flip = -W.flip; } }
      if (a.k === 'hop') { a.c -= dt; if (a.c <= 0 && a.n > 0) { a.c = .42; a.n--; W.hop = 1; } }
      if (a.t <= 0) W._ia = null;
      return;
    }
    W._it = (W._it == null ? 3 + Math.random() * 6 : W._it) - dt;
    if (W._it <= 0 && !W.say) {
      W._it = 7 + Math.random() * 9;
      const k = IA[(Math.random() * IA.length) | 0];
      W._ia = k === 'stretch' ? { k, t: 1.3 } : k === 'sit' ? { k, t: 2.8 + Math.random() * 1.5 } : k === 'look' ? { k, t: 1.9, c: .3 } : { k, t: 1, c: 0, n: 2 };
    }
  }
  /* 쉬는 동작 프레임: robotPose 에 표시 → drawRobot 이 해당 프레임으로 */
  const _pose = robotPose;
  robotPose = function (W) {
    const o = _pose.apply(this, arguments);
    if (W && W._ia && W.st === 'idle' && !W.moving) { if (W._ia.k === 'stretch') o.xfFr = 's0'; else if (W._ia.k === 'sit') o.xfFr = 's1'; }
    return o;
  };
  const _dr = drawRobot;
  drawRobot = function (g, k, o) {
    if (!o || !o.xfFr || typeof PXCTX === 'undefined' || g !== PXCTX || !pxHas('bot:' + k + ':' + o.xfFr)) return _dr.apply(this, arguments);
    let n = 'bot:' + k + ':' + o.xfFr;
    if (o.eq && typeof ac_botEqName === 'function') { const en = ac_botEqName(k, o.xfFr, o.eq, !!o.hold); if (en) n = en; }
    const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, m.e, m.f);
    pxAt(g, n, o.flip === -1 ? -1 : 1, 0, -Math.round((o.bob || 0) / 3));
    g.restore();
  };
  function skillShow(W) {
    const s = typeof BX !== 'undefined' && BX.SK && BX.SK[W.k]; if (!s) return;
    W.say = null; W.sayT = 0; W._ia = null;
    floatAt(W.x, W.y - 1.75, `★ ${s.n}!`, '#B0601A', 1.7);
    XF.bursts.push({ x: W.x, y: W.y - .85, t0: performance.now() });
    fx(W.x, W.y - .9, 'spark', 8);
  }

  /* ---------- 로봇끼리 짧은 수다 ---------- */
  const TALK = [
    ['오늘 날씨 좋다!', '산책하기 딱이야~'], ['배터리 몇 %야?', '아직 든든해!'], ['당근 냄새 나지 않아?', '킁킁… 맛있겠다'],
    ['우리 잠깐 쉬자', '5초만 쉬자!'], ['너 오늘 반짝반짝하다', '방금 닦았어 헤헤'], ['밭이 예뻐졌어', '우리가 열심히 했잖아'],
    ['삐빅?', '삐빅! 삐-빅!'], ['방금 나비 봤어', '어디 어디?'], ['우편부님 최고야', '맞아 맞아!'], ['물 주는 거 재밌어', '난 수확이 좋아'],
    ['구름이 솜사탕 같아', '먹고 싶다…'], ['저녁엔 뭐 하지?', '별 보러 가자!'], ['기름칠 했어?', '어제 했어 반들반들'],
    ['노래 불러 줄까?', '랄라~ 좋아!'], ['하이파이브!', '짝!'], ['졸려…', '충전하고 와~'], ['저기 새가 앉았어', '쉿, 날아가겠다'],
    ['내 모자 어때?', '완전 멋져!'], ['다음엔 뭘 심을까?', '수박이면 좋겠다'], ['바람이 시원하다', '귀가 펄럭펄럭~'],
    ['우리 친구지?', '당연하지!'], ['오늘도 수고했어', '너도 수고했어!'], ['흙 냄새 좋다', '비 온 뒤가 최고야'], ['나 좀 빨라졌지?', '번개 같았어!'],
  ];
  XF.TALK = TALK;
  let tT = 0, tCd = 8, tLast = -1;
  function chatTick(dt) {
    tT -= dt; if (tT > 0) return; tT = 1;
    tCd -= 1; if (tCd > 0) return;
    if ((typeof TITLE !== 'undefined' && TITLE) || (typeof DLG !== 'undefined' && DLG)) return;
    const L = Object.values(R).filter(W => G.bots[W.k] && W.vis !== false && W.st === 'idle' && !W.moving && !W.say && G.bots[W.k].bat >= 18);
    if (L.length < 2 || Math.random() > .35) return;
    for (let a = 0; a < L.length; a++) for (let c = a + 1; c < L.length; c++) {
      const A = L[a], B = L[c];
      if (Math.hypot(A.x - B.x, A.y - B.y) > 2) continue;
      let k = (Math.random() * TALK.length) | 0; if (k === tLast) k = (k + 1) % TALK.length; tLast = k;
      const [s1, s2] = TALK[k];
      A._ia = B._ia = null; turnTo(A, B.x); turnTo(B, A.x);
      sayW(A, s1, 1.9); A.hop = .6;
      setTimeout(() => { if (B.st === 'idle' && !B.say && !A.say) { turnTo(B, A.x); sayW(B, s2, 2.1); B.hop = 1; } }, 2000);
      tCd = 25 + Math.random() * 20; XF.chats = (XF.chats || 0) + 1;
      return;
    }
  }

  /* ===================================================================
     로봇 정보 · 업무 탭: 작업 규칙 카드
     =================================================================== */
  const seg = (key, cur, opts) => `<div class="xf-seg">${opts.map(([v, n]) => `<button class="${cur === v ? 'on' : ''}" data-xr="${key}" data-v="${v}">${n}</button>`).join('')}</div>`;
  function rulesCard(k) {
    const b = G.bots[k]; if (!b) return '';
    const r = ruleOf(k), job = b.job, rows = [];
    if (job === 'harvest' || job === 'plant') {
      rows.push(`<div class="xf-rr"><div class="xf-rl">${I('wheat')}<b>수확</b><small>${r.h ? '은 · 일반 품질은 직접 수확해요' : job === 'plant' ? '씨앗이 없을 때 돕는 수확' : '보이는 대로 모두'}</small></div>${seg('h', r.h, [[0, '익은 것 모두'], [1, '★금 품질만']])}</div>`);
    }
    if (job === 'water') {
      rows.push(`<div class="xf-rr"><div class="xf-rl">${I('droplet')}<b>물탱크 아끼기</b><small>${r.w ? `물탱크가 ${r.w}% 밑이면 쉬다가 ${r.w + 10}%부터 다시` : '물이 있으면 계속 줘요'}</small></div>${seg('w', r.w, [[0, '끔'], [20, '20% 미만 쉬기'], [40, '40% 미만 쉬기']])}</div>`);
    }
    if (job === 'market') {
      const own = CROPS.filter(c => fldOwn(c.id) || G.store[c.id]);
      rows.push(`<div class="xf-rr"><div class="xf-rl">${I('warehouse')}<b>창고에 보관</b><small>고른 작물은 시장에 안 가져가요${S().autoSell ? ' · 창고가 가득 차면 팔아요' : ''}</small></div><div class="xf-keep">${own.map(c => { const on = r.keep.includes(c.id); return `<button class="${on ? 'on' : ''}" data-xk="${c.id}" title="${c.n}"><img src="${TH.crop[c.id]}" alt=""><span>${on ? '보관' : '판매'}</span></button>`; }).join('')}</div></div>`);
    }
    if (FJ.includes(job)) {
      const fs = fldBotFields(k);
      if (fs.length >= 2) {
        const ord = Array.isArray(r.pr) ? r.pr.filter(f => fs.includes(f)).concat(fs.filter(f => !r.pr.includes(f))) : null;
        rows.push(`<div class="xf-rr"><div class="xf-rl">${I('list-ordered')}<b>작업 순서</b><small>${ord ? '위 밭의 일을 먼저 끝내요' : '가장 가까운 밭부터'}</small></div>${seg('p', ord ? 1 : 0, [[0, '가까운 밭부터'], [1, '정한 순서대로']])}`
          + (ord ? `<div class="xf-ord">${ord.map((f, n) => { const c = CB[fldSel(f)]; return `<div class="xf-or"><span class="xf-on">${n + 1}</span><b>${f + 1}번 밭</b><small>${c ? c.n : ''}</small><span class="sp"></span><button class="btn gray sm" data-xo="${f}" data-d="-1" ${n ? '' : 'disabled'} aria-label="위로">${I('chevron-up')}</button><button class="btn gray sm" data-xo="${f}" data-d="1" ${n < ord.length - 1 ? '' : 'disabled'} aria-label="아래로">${I('chevron-down')}</button></div>`; }).join('')}</div>` : '') + `</div>`);
      }
    }
    if (!rows.length) return '';
    return `<div class="card2 xf-rules"><h4>${I('sliders-horizontal')}작업 규칙<span class="sp"></span><small>${CH[k].name}만 따라요</small></h4>${rows.join('')}</div>`;
  }
  function bindRules(B, k) {
    const r = ruleOf(k), redraw = () => { const st = B.scrollTop; bump(); renderModal(); B.scrollTop = st; };
    B.querySelectorAll('[data-xr]').forEach(el => el.onclick = () => {
      const key = el.dataset.xr, v = +el.dataset.v;
      if (key === 'h') r.h = v; else if (key === 'w') { r.w = v; if (R[k]) R[k]._wsave = 0; }
      else if (key === 'p') r.pr = v ? fldBotFields(k).slice() : null;
      if (R[k] && R[k].st === 'idle') R[k].cd = 0;
      try { sfx('open'); } catch (e) { } redraw();
    });
    B.querySelectorAll('[data-xk]').forEach(el => el.onclick = () => {
      const id = el.dataset.xk; r.keep = r.keep.includes(id) ? r.keep.filter(x => x !== id) : r.keep.concat(id);
      try { sfx('open'); } catch (e) { } redraw();
    });
    B.querySelectorAll('[data-xo]').forEach(el => el.onclick = () => {
      const fs = fldBotFields(k); let ord = (Array.isArray(r.pr) ? r.pr.filter(f => fs.includes(f)) : []); ord = ord.concat(fs.filter(f => !ord.includes(f)));
      const f = +el.dataset.xo, i = ord.indexOf(f), j = i + (+el.dataset.d); if (i < 0 || j < 0 || j >= ord.length) return;
      [ord[i], ord[j]] = [ord[j], ord[i]]; r.pr = ord;
      if (R[k]) { try { freeRes(R[k]); } catch (e) { } if (R[k].st === 'idle') R[k].cd = 0; }
      try { sfx('open'); } catch (e) { } redraw();
    });
  }

  /* ===================================================================
     창(모달) 덧붙이기: 로봇 업무 탭 · 시장/창고
     =================================================================== */
  const _rm = renderModal;
  renderModal = function () {
    const r = _rm.apply(this, arguments);
    try {
      const B = document.getElementById('wbody');
      if (B && modal === 'bot' && botTab === 'job' && G.bots[marg] && !B.querySelector('.xf-rules')) {
        const h = rulesCard(marg);
        if (h) {
          const after = B.querySelector('.fl-bcard') || (B.querySelector('.pbody .jobs') && B.querySelector('.pbody .jobs').closest('.card2'));
          if (after) { after.insertAdjacentHTML('afterend', h); bindRules(B, marg); }
        }
      }
      if (B && modal === 'market') marketExtra(B);
    } catch (e) { console.error(e); }
    return r;
  };
  function marketExtra(B) {
    qFixAll();
    B.querySelectorAll('[data-s]').forEach(bt => {
      const id = bt.dataset.s, a = S().q[id], it = bt.closest('.item'), sub = it && it.querySelector('.bd .sub');
      if (!sub || sub.querySelector('.xf-qn')) return;
      const kept = Object.keys(G.bots).some(k => G.bots[k].job === 'market' && S().rules[k] && (S().rules[k].keep || []).includes(id));
      let h = '';
      if (a && (a[0] || a[1])) h += `<span class="xf-qn">${a[0] ? `<i class="s">★은 ${a[0]}</i>` : ''}${a[1] ? `<i class="g">★금 ${a[1]}</i>` : ''}</span>`;
      if (kept) h += `<span class="xf-qn"><i class="k">보관</i></span>`;
      if (h) sub.insertAdjacentHTML('beforeend', h);
    });
    if (!B.querySelector('#xfas')) {
      const first = B.querySelector('.item');
      const on = !!S().autoSell, isFull = full();
      const html = `<div class="xf-mk${isFull ? ' full' : ''}">${isFull ? `<div class="xf-mfull">${I('triangle-alert')}<span><b>창고가 가득 찼어요</b> · ${on ? '로봇이 조금씩 팔아 자리를 만들어요' : '수확 로봇이 멈춰요. 팔거나 창고를 넓혀요'}</span></div>` : ''}<label class="bx-aa xf-as"><input type="checkbox" id="xfas"${on ? ' checked' : ''}><i></i><span>창고가 가득 차면 로봇이 자동 판매<small>배달 로봇이 없으면 수확 로봇이 출하 상자로 8개씩 팔아요 (70%)</small></span></label><div class="xf-ql"><img src="${XF.qth(1)}" alt="">은 ×1.25<img src="${XF.qth(2)}" alt="">금 ×1.6<small>팔 때 좋은 것부터 · 주문 · 공방에는 낮은 품질부터 써요</small></div></div>`;
      if (first) first.insertAdjacentHTML('afterend', html); else B.insertAdjacentHTML('afterbegin', html);
      const cb = B.querySelector('#xfas');
      if (cb) cb.onchange = e => { S().autoSell = e.target.checked ? 1 : 0; bump(); const st = B.scrollTop; renderModal(); B.scrollTop = st; };
    }
  }
  XF.qth = q => THC['q' + q] || (THC['q' + q] = (typeof pxThumb === 'function' && pxHas('xf:qs' + q)) ? pxThumb('xf:qs' + q, 40, .9) : '');

  /* ===================================================================
     HUD: 창고 가득 경고 · 초반 안내 문구
     =================================================================== */
  const GUIDE2 = [
    '빈 밭을 눌러 심어요 · 물은 모비가 줘요',
    '모비가 물을 줘요 · 직접 줘도 돼요',
    '다 익으면 ✦ 반짝 · 눌러서 수확해요',
    '창고를 눌러 출하 상자로 팔아요',
  ];
  let wasFull = false, fullToastT = 0;
  if (typeof updHUD === 'function') {
    const _uh = updHUD;
    updHUD = function () {
      const r = _uh.apply(this, arguments);
      try {
        const f = full(), chip = document.getElementById('storechip');
        if (chip) chip.classList.toggle('xf-full', f);
        if (f && !wasFull && !TITLE && performance.now() > fullToastT) {
          fullToastT = performance.now() + 60000;
          toast('package', '창고가 가득 찼어요', S().autoSell ? (marketReady() ? '배달 로봇이 보관 작물까지 팔아요' : '수확 로봇이 출하 상자로 조금씩 팔아요') : '시장에서 팔거나 창고를 넓혀요');
        }
        wasFull = f;
        if (G.tut < 4) { const el = document.getElementById('guide'); if (el && GUIDE2[G.tut] && el.textContent !== GUIDE2[G.tut]) el.textContent = GUIDE2[G.tut]; }
      } catch (e) { }
      return r;
    };
  }
  (function () { const chip = document.getElementById('storechip'); if (chip && !chip.onclick) { chip.style.cursor = 'pointer'; chip.addEventListener('click', () => { if (!TITLE) openModal('market'); }); } })();

  /* ===================================================================
     주기 점검: 품질 정리 · 튜토리얼 진행 · 새 결정 안내(1회) · 수다
     =================================================================== */
  const HINTS = [
    { id: 'fert1', ok: () => t1On(), ic: 'sparkles', t: '새 결정: 거름', d: '핫바 <b>비료</b>나 밭 관리에서 뿌리면 ★은 · ★금 작물이 잘 나와요' },
    { id: 'rules', ok: () => Object.keys(G.bots).length >= 2, ic: 'sliders-horizontal', t: '로봇 작업 규칙', d: '로봇 정보 → 업무 탭에서 수확 · 물 · 밭 순서 규칙을 정해요' },
    { id: 'seed', ok: () => t2On(), ic: 'wand-sparkles', t: '황금 비료 해금!', d: '파종기 밭은 로봇이 심어요 · 대신 황금 비료로 품질을 챙겨요' },
    { id: 'mkt', ok: () => Object.keys(G.bots).some(k => G.bots[k].job === 'market'), ic: 'warehouse', t: '배달 규칙', d: '배달 로봇 업무 탭에서 시장에 안 팔고 보관할 작물을 골라요' },
  ];
  let hT = 6, cT = 0;
  const _sep = sepRobots;
  sepRobots = function (dt) {
    const r = _sep.apply(this, arguments);
    if (!(dt > 0)) return r;
    try {
      cT -= dt;
      if (cT <= 0) {
        cT = .5; qFixAll();
        const o = S();
        if (!o.t2 && (G.fields || []).some(f => f && f.seed) || G.lv >= 12) { if (!o.t2) { o.t2 = 1; renderHotbar(); } }
        if (G.tut === 1 && G.tiles.some(g => g && g.c && g.c.w > 0)) G.tut = 2;
        for (let i = 0; i < G.tiles.length; i++) { const g = G.tiles[i]; if (g && g.c && g.c.g >= 1 && g.c.q == null && unlocked(i)) qRoll(i); }
        if (o._lv !== G.lv) { const was = o._lv; o._lv = G.lv; if (was != null && was < 3 && G.lv >= 3) renderHotbar(); }
      }
      hT -= dt;
      if (hT <= 0) {
        hT = 3;
        if (!TITLE && !(typeof DLG !== 'undefined' && DLG)) {
          const o = S(), h = HINTS.find(x => !o.hint[x.id] && x.ok());
          if (h) { o.hint[h.id] = 1; toast(h.ic, h.t, h.d); hT = 12; bump(); }
        }
      }
      chatTick(dt);
    } catch (e) { }
    return r;
  };
})();
