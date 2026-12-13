/* ===================================================================
   v9 놀이: 우편 분류 미니게임 · 곤충 채집 + 곤충 도감 · 주간 보드 · 모두 받기 · 사진 모드
   상태: G.fun = { ms:{d,n,best,tix,tot}, bug:{id:{c,h,d}}, bgr:{그룹:1}, wk:{w,t,ts,rw,tr}, hint:{} }
   카운터(G.cnt): mailsort(판) · mailsorted(넣은 편지) · mailS(S등급) · bugs(잡은 곤충)
=================================================================== */
(function () {
  const $$ = id => document.getElementById(id);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const fmt = n => Math.round(n).toLocaleString();
  const cntAdd = (k, n) => { G.cnt[k] = (G.cnt[k] || 0) + (n == null ? 1 : n); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const HX = c => (typeof PAL !== 'undefined' && PAL[c]) || c;
  const spr = (g, n, x, y, flip, sc) => {
    const s = typeof n === 'string' ? pxS(n) : n; if (!s) return; sc = sc || 1;
    const X = Math.round(x), Y = Math.round(y);
    if (flip === -1) { g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(s.c, -s.pax * sc, -s.pay * sc, s.pw * sc, s.ph * sc); g.restore(); }
    else g.drawImage(s.c, X - s.pax * sc, Y - s.pay * sc, s.pw * sc, s.ph * sc);
  };
  const R = (g, x, y, w, h, c) => { if (w <= 0 || h <= 0) return; g.fillStyle = HX(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /* 픽셀 원 (테두리만) */
  const ring = (g, cx, cy, r, c, th) => {
    g.fillStyle = HX(c); const n = Math.max(12, Math.round(r * 7)); let lx = null, ly = null;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r); if (x === lx && y === ly) continue; lx = x; ly = y; g.fillRect(x, y, th || 1, th || 1); }
  };
  const pline = (g, x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = HX(c);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 900; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  const FONT = "'Galmuri11','Galmuri9',sans-serif";
  const otext = (g, t, x, y, sz, fill, al, ol) => {
    g.font = `${Math.round(sz)}px ${FONT}`; g.textAlign = al || 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = Math.max(2, sz * .28); g.strokeStyle = ol || '#2B1D24'; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y);
  };
  const thumbCache = {};
  const thumbOfPx = (n, size, fill) => thumbCache[n + size] || (thumbCache[n + size] = pxThumb(n, size, fill));

  /* ---------- 상태 ---------- */
  function fSt() {
    if (!G.fun || typeof G.fun !== 'object') G.fun = {};
    const F = G.fun;
    if (!F.ms || typeof F.ms !== 'object') F.ms = { d: '', n: 0, best: 0, tix: '', tot: 0 };
    if (!F.bug || typeof F.bug !== 'object') F.bug = {};
    if (!F.bgr || typeof F.bgr !== 'object') F.bgr = {};
    if (!F.hint || typeof F.hint !== 'object') F.hint = {};
    if (F.ms.d !== today()) { F.ms.d = today(); F.ms.n = 0; }
    if (!G.dexR) G.dexR = {}; G.dexR.bug50 = G.dexR.bug100 = 1; /* 곤충은 그룹 보상(꾸미기)만 — 일반 도감 뽑기권 보상 없음 */
    return F;
  }
  const MS_FREE = 3;
  const DIF = k => (window.ASSIST && ASSIST.dif(k)) || { t: 1, fall: 1, gap: 1, nb: 3, nb4: 12, pts: 1, tol: 1, per: 1, xp: 1 };
  const msLeft = () => Math.max(0, MS_FREE - fSt().ms.n);

  /* ===================================================================
     1. 우편 분류
     =================================================================== */
  const MS_T = 40;
  const MS_CN = ['빨강 하트', '파랑 물방울', '노랑 별', '초록 잎'];
  const MS_HEX = ['#D9533F', '#4268C9', '#D9862C', '#2E8A7C'];
  let MS = null, msLoopOn = false;

  function msWho() {
    const res = typeof residents === 'function' ? residents().slice() : [];
    const all = Object.keys(RES).filter(k => !res.includes(k));
    res.sort(() => Math.random() - .5); all.sort(() => Math.random() - .5);
    return res.concat(all).slice(0, 4);
  }
  function msNew() {
    const F = fSt();
    MS = { ph: 'intro', t: 0, cd: 0, L: [], fly: [], drops: [], pops: [], parts: [], nb: 3, nbx: [], score: 0, combo: 0, maxc: 0, ok: 0, bad: 0, miss: 0, spawn: .2, shake: 0, flash: 0, who: msWho(), got: [0, 0, 0, 0], tLeft: MS_T, last5: 6, multPop: 0, rewarded: false, first: !(F.ms.tot > 0), assist: 0, gold: 0, boxFx: [0, 0, 0, 0].map(() => ({ b: 0, s: 0, f: 0 })) };
  }
  function msStart() {
    if (!MS) msNew();
    if (MS.ph === 'end') msNew();
    const F = fSt();
    MS.rewarded = F.ms.n < MS_FREE;
    MS.dif = DIF('ms'); MS.T0 = MS_T * MS.dif.t; MS.tLeft = MS.T0; MS.nb = MS.dif.nb;
    MS.ph = 'count'; MS.cd = 2.6; msOv('');
    beep(523, .09, 'square', .03);
  }
  const msMult = c => Math.min(5, 1 + Math.floor(c / 5));
  function msSpawn() {
    const goldOK = MS.t > 6 && MS.gold < 3 && Math.random() < .06;
    const nb = MS.nb; let c = Math.floor(Math.random() * nb);
    /* 같은 색 세 번 연속은 피함 */
    const L = MS.L.filter(l => !l.sent); if (L.length >= 2 && L[L.length - 1].c === c && L[L.length - 2].c === c) c = (c + 1) % nb;
    const e = MS.t, dur = Math.max(2.3, 4.4 - e * .06) * (MS.dif ? MS.dif.fall : 1);
    MS.L.push({ c: goldOK ? 4 : c, y: 0, dur, sw: Math.random() * 6, sent: false });
    if (goldOK) MS.gold++;
  }
  function msActive() { let a = null; for (const l of MS.L) if (!l.sent && (!a || l.y > a.y)) a = l; return a; }
  function msSend(b) {
    if (!MS || MS.ph !== 'play') return;
    if (b < 0 || b >= MS.nb) return;
    const l = msActive(); if (!l) { beep(300, .04, 'triangle', .02); return; }
    l.sent = true;
    const G0 = MS.geo; const sx = G0 ? G0.cx : 0, sy = G0 ? G0.ly(l) : 0;
    const good = l.c === 4 || l.c === b;
    MS.fly.push({ c: l.c, x0: sx, y0: sy, b, t: 0, good });
    const bf = MS.boxFx[b];
    if (good) {
      MS.combo++; MS.ok++; MS.got[b]++; MS.maxc = Math.max(MS.maxc, MS.combo);
      const m = msMult(MS.combo - 1), base = l.c === 4 ? 30 : 10, pts = Math.round(base * m * (MS.dif ? MS.dif.pts : 1));
      MS.score += pts; cntAdd('mailsorted');
      if (l.c === 4) { MS.tLeft += 2; MS.pops.push({ txt: '+2초', x: .5, y: .32, t: 0, c: '#FFE070', big: 1 }); }
      MS.pops.push({ txt: '+' + pts, b, t: 0, c: m >= 4 ? '#FFE070' : '#FFFFFF' });
      bf.b = .35; bf.f = .5;
      const nm = msMult(MS.combo);
      if (nm > m) { MS.multPop = 1.1; MS.pops.push({ txt: `×${nm} 콤보!`, x: .5, y: .42, t: 0, c: ['#FFFFFF', '#FFFFFF', '#9FE8FF', '#B6F28A', '#FFE070', '#FF9FD0'][nm], big: 2 });[660, 880, 1175].forEach((f, i) => setTimeout(() => beep(f, .09, 'square', .03), i * 60)); }
      else beep(560 + Math.min(MS.combo, 25) * 26, .07, 'square', .028);
      if (l.c === 4) [988, 1319, 1568].forEach((f, i) => setTimeout(() => beep(f, .1, 'triangle', .04), i * 70));
    } else {
      MS.combo = 0; MS.bad++; MS.shake = .3; bf.s = .4; MS.flash = .18;
      MS.pops.push({ txt: '앗!', b, t: 0, c: '#FF8A7A' });
      beep(200, .16, 'sawtooth', .035, 120);
    }
  }
  function msTick(dt) {
    if (!MS) return;
    for (const p of MS.pops) p.t += dt; MS.pops = MS.pops.filter(p => p.t < (p.big ? 1.1 : .8));
    for (const p of MS.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; } MS.parts = MS.parts.filter(p => p.t < p.l);
    for (const d of MS.drops) d.t += dt; MS.drops = MS.drops.filter(d => d.t < .9);
    for (const f of MS.boxFx) { f.b = Math.max(0, f.b - dt); f.s = Math.max(0, f.s - dt); f.f = Math.max(0, f.f - dt); }
    MS.shake = Math.max(0, MS.shake - dt); MS.flash = Math.max(0, MS.flash - dt); MS.multPop = Math.max(0, MS.multPop - dt);
    for (const f of MS.fly) {
      f.t += dt;
      if (f.t >= .2 && !f.done) {
        f.done = 1; const G0 = MS.geo;
        if (G0) { const bx = G0.bx[f.b], by = G0.by - 18; for (let i = 0; i < (f.good ? 9 : 4); i++) MS.parts.push({ x: bx + rnd(-4, 4), y: by, vx: rnd(-40, 40), vy: rnd(-70, -25), t: 0, l: rnd(.35, .6), c: f.good ? (f.c === 4 ? 'y5' : ['r4', 'c4', 'y4', 't4'][f.b]) : 's4' }); }
      }
    }
    MS.fly = MS.fly.filter(f => f.t < .24);
    if (MS.ph === 'count') {
      const was = Math.ceil(MS.cd - .6); MS.cd -= dt; const now = Math.ceil(MS.cd - .6);
      if (now !== was && now >= 1) beep(523, .09, 'square', .03);
      if (MS.cd <= .6 && was >= 1) beep(1047, .16, 'square', .035);
      if (MS.cd <= 0) { MS.ph = 'play'; MS.t = 0; }
      return;
    }
    if (MS.ph !== 'play') return;
    MS.t += dt; MS.tLeft -= dt;
    if (MS.nb === 3 && MS.t >= (MS.dif ? MS.dif.nb4 : 12)) { MS.nb = 4; MS.pops.push({ txt: '우편함이 하나 더!', x: .5, y: .38, t: 0, c: '#9FE8FF', big: 1 }); beep(784, .12, 'triangle', .04); setTimeout(() => beep(1047, .14, 'triangle', .04), 90); }
    const sec = Math.ceil(MS.tLeft); if (sec <= 5 && sec < MS.last5 && sec > 0) { MS.last5 = sec; beep(1400, .05, 'square', .025); }
    MS.spawn -= dt;
    if (MS.spawn <= 0) { msSpawn(); MS.spawn = Math.max(.56, 1.2 - MS.t * .02) * (MS.L.filter(l => !l.sent).length >= 5 ? 1.4 : 1) * (MS.dif ? MS.dif.gap : 1); }
    for (const l of MS.L) {
      if (l.sent) continue; l.y += dt / l.dur;
      if (l.y >= 1) {
        l.sent = true; MS.miss++; if (MS.combo >= 3) MS.pops.push({ txt: '콤보 끊김', x: .5, y: .62, t: 0, c: '#FFB0A0' }); MS.combo = 0;
        MS.drops.push({ c: l.c, t: 0, sw: l.sw }); beep(150, .12, 'triangle', .04, 90);
      }
    }
    MS.L = MS.L.filter(l => !l.sent);
    if (MS.tLeft <= 0) msEnd();
  }
  function msGrade(s) { return s >= 1200 ? 'S' : s >= 800 ? 'A' : s >= 450 ? 'B' : 'C'; }
  function msEnd() {
    const F = fSt(); MS.ph = 'end'; MS.L = [];
    const tot = MS.ok + MS.bad + MS.miss, acc = tot ? MS.ok / tot : 0, gr = msGrade(MS.score), best = MS.score > (F.ms.best || 0);
    cntAdd('mailsort'); if (gr === 'S') cntAdd('mailS');
    F.ms.tot = (F.ms.tot || 0) + 1; if (best) F.ms.best = MS.score;
    const rw = { c: 0, g: 0, h: null, t: 0, x: 0 };
    if (MS.rewarded) {
      F.ms.n++;
      rw.c = Math.round(MS.score * (.4 + G.lv * .08) / 10) * 10;
      rw.g = Math.floor(MS.score / 110);
      rw.x = Math.max(1, Math.round(need(G.lv) * Math.min(1, MS.score / 1500) * .06));
      if (gr === 'S' || gr === 'A') {
        const res = typeof residents === 'function' ? residents() : [];
        let k = null, bi = -1; MS.who.forEach((w, i) => { if (res.includes(w) && (bi < 0 || MS.got[i] > MS.got[bi])) { bi = i; k = w; } });
        if (!k && res.length) k = res[Math.floor(Math.random() * res.length)];
        if (k) { G.hearts[k] = (G.hearts[k] || 0) + 1; rw.h = k; }
      }
      if (gr === 'S' && F.ms.tix !== today()) { F.ms.tix = today(); G.tix += 1; rw.t = 1; }
      G.coins += rw.c; G.gear += rw.g; if (rw.x) addXP(rw.x);
    }
    MS.res = { tot, acc, gr, best, rw };
    gr === 'S' ? sfx('ssr') : gr === 'A' ? sfx('ach') : sfx('up');
    bump(); save(); msOv('res'); msPills();
  }
  function msPills() { const e = $$('mspills'); if (e) e.innerHTML = msPillHTML(); }
  function msPillHTML() { const F = fSt(), left = msLeft(); return `<span class="pill">${I('mailbox')}말랑 우체국</span><span class="pill">${I('gift')}오늘 보상 ${left}/${MS_FREE}</span><span class="sp"></span><span class="pill">${I('trophy')}최고 ${fmt(F.ms.best || 0)}</span>`; }

  /* ---- 그리기 ---- */
  const MSB = { bg: null, key: '', out: null };
  function msBg(u, v, night) {
    const c = document.createElement('canvas'); c.width = u; c.height = v; const g = c.getContext('2d');
    const fy = v - 15;
    /* 벽: 나무 판자 */
    R(g, 0, 0, u, fy, 'w2');
    for (let x = 0; x < u; x += 7) { R(g, x, 0, 1, fy, 'w1'); if ((x / 7) % 3 === 1) R(g, x + 3, 6 + (x * 7 % 23), 1, 2, 'w1'); }
    R(g, 0, 0, u, 1, 'w3');
    /* 징두리 */
    R(g, 0, fy - 12, u, 12, 'w3'); R(g, 0, fy - 12, u, 1, 'w4'); R(g, 0, fy - 1, u, 1, 'w1');
    for (let x = 3; x < u; x += 10) R(g, x, fy - 10, 6, 7, 'w2');
    /* 바닥 */
    R(g, 0, fy, u, v - fy, 'd3'); R(g, 0, fy, u, 1, 'd1');
    for (let y = fy + 4; y < v; y += 4) R(g, 0, y, u, 1, 'd2');
    for (let i = 0; i < u / 9; i++) R(g, (i * 37) % u, fy + 1 + ((i * 3) % 3) * 4, 1, 3, 'd2');
    /* 가운데 분류 레일 */
    const cx = Math.round(u / 2);
    R(g, cx - 13, 12, 26, fy - 40, 'w0'); R(g, cx - 12, 12, 24, fy - 40, 'w1');
    R(g, cx - 14, 12, 1, fy - 40, 'w4'); R(g, cx + 13, 12, 1, fy - 40, 'w0');
    /* 창문 · 게시판 (넓을 때) */
    if (u > 110 && v > 90) {
      const wy = Math.max(30, Math.round(v * .3)), wx = Math.round(u * .17) - 10;
      R(g, wx - 1, wy - 1, 22, 18, 'o'); R(g, wx, wy, 20, 16, night ? 'c1' : 'b4'); R(g, wx, wy, 20, 5, night ? 'c0' : 'b5'); R(g, wx + 9, wy, 2, 16, 'w3'); R(g, wx, wy + 7, 20, 2, 'w3');
      if (!night) { R(g, wx + 2, wy + 2, 2, 1, 'W'); R(g, wx + 13, wy + 10, 3, 1, 'b6'); } else { R(g, wx + 4, wy + 2, 1, 1, 'y5'); R(g, wx + 15, wy + 3, 1, 1, 'c4'); }
      R(g, wx - 2, wy + 17, 24, 2, 'w4'); R(g, wx - 2, wy + 19, 24, 1, 'w1');
      const bx = Math.round(u * .83) - 11;
      R(g, bx - 1, wy - 1, 24, 17, 'o'); R(g, bx, wy, 22, 15, 'd4'); R(g, bx, wy, 22, 1, 'd5');
      R(g, bx + 2, wy + 2, 7, 5, 'y6'); R(g, bx + 11, wy + 3, 8, 6, 'p5'); R(g, bx + 4, wy + 8, 8, 5, 'c5'); R(g, bx + 5, wy + 1, 1, 1, 'r3'); R(g, bx + 14, wy + 2, 1, 1, 'r3'); R(g, bx + 8, wy + 7, 1, 1, 'r3');
    }
    return c;
  }
  function msDraw() {
    const c = $$('mscv'); if (!c || !MS) return;
    const dpr = devicePixelRatio || 1, cw = c.clientWidth, ch = c.clientHeight; if (!cw || !ch) return;
    const Wd = Math.round(cw * dpr), Hd = Math.round(ch * dpr);
    if (c.width !== Wd || c.height !== Hd) { c.width = Wd; c.height = Hd; }
    const k = Math.max(2, Math.round(Math.min(Hd / 120, Wd / 128))), u = Math.ceil(Wd / k), v = Math.ceil(Hd / k);
    let night = false; try { night = dayInfo().night > .5; } catch (e) { }
    const key = u + 'x' + v + night;
    if (MSB.key !== key) { MSB.bg = msBg(u, v, night); MSB.key = key; MSB.out = document.createElement('canvas'); MSB.out.width = u; MSB.out.height = v; }
    const g = MSB.out.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    const t = performance.now() / 1000, fy = v - 15, cx = Math.round(u / 2), boxY = v - 3;
    g.drawImage(MSB.bg, 0, 0);
    /* 줄 전구 (피버 때 반짝반짝) */
    const mult = msMult(MS.combo), fever = MS.ph === 'play' && mult >= 4;
    for (let x = 4, i = 0; x < u; x += 8, i++) {
      const yy = 3 + Math.round(Math.sin(x * .25) * 1.2 + 1.5);
      const on = fever ? ((i + Math.floor(t * 8)) % 3 === 0) : true;
      R(g, x, yy, 2, 2, fever ? (on ? ['r4', 'y4', 't4', 'c4', 'p4'][(i + Math.floor(t * 4)) % 5] : 'w1') : (night ? 'y5' : 'y4'));
      if (x + 8 < u) pline(g, x + 2, yy, x + 7, 3 + Math.round(Math.sin((x + 8) * .25) * 1.2 + 1.5), 'o2');
    }
    /* 투입구 */
    spr(g, 'mg:chute', cx, 0);
    /* 우편함 위치 (부드럽게 늘어남) */
    const nb = MS.nb; if (MS.nbx.length !== 4) MS.nbx = [0, 1, 2, 3].map(i => (i + .5) * u / 3);
    const bx = [];
    for (let i = 0; i < 4; i++) { const tx = (i + .5) * u / nb; MS.nbx[i] += (tx - MS.nbx[i]) * Math.min(1, .2); bx.push(Math.round(MS.nbx[i])); }
    const ly = l => 15 + Math.round(l.y * (boxY - 30 - 7 - 15 - 6));
    MS.geo = { k, u, v, cx, bx, by: boxY, ly, boxTop: boxY - 30 };
    /* 우편함 + 주민 */
    for (let i = 0; i < nb; i++) {
      const f = MS.boxFx[i], x = bx[i] + (f.s > 0 ? Math.round(Math.sin(t * 60) * 1.5) : 0), hop = f.b > 0 ? -Math.round(Math.sin(f.b / .35 * Math.PI) * 3) : 0;
      const w = MS.who[i], pn = w && pxHas('ppl:' + w + ':icon') ? 'ppl:' + w + ':icon' : null;
      if (pn) spr(g, pn, x + 9, boxY - 30 + hop);
      { const n4 = MS.dif ? MS.dif.nb4 : 12; if (MS.ph === 'play' && i === 3 && MS.t < n4 + 1.5) g.globalAlpha = Math.min(1, Math.max(0, (MS.t - n4) / 1.2)); }
      spr(g, 'mg:box:' + i + ':' + (f.f > 0 ? 1 : 0), x, boxY - (f.b > 0 ? Math.round(Math.sin(f.b / .35 * Math.PI) * 1) : 0));
      g.globalAlpha = 1;
    }
    /* 첫 판 도우미: 정답 우편함 화살표 */
    const act = MS.ph === 'play' ? msActive() : null;
    if (act && MS.first && MS.ok < 4 && act.c < 4) { const ax = bx[act.c], ay = boxY - 36 + Math.round(Math.abs(Math.sin(t * 6)) * -3); R(g, ax - 2, ay, 5, 2, 'y5'); R(g, ax - 1, ay + 2, 3, 1, 'y5'); R(g, ax, ay + 3, 1, 1, 'y5'); }
    /* 떨어지는 편지 */
    for (const l of MS.L) {
      const x = cx + Math.round(Math.sin(t * 2 + l.sw) * 1.5), y = ly(l);
      spr(g, 'mg:let:' + (l.c === 4 ? 'gold' : l.c), x, y);
      if (l.c === 4 && Math.sin(t * 10 + l.sw) > .3) { R(g, x - 11, y - 6, 1, 1, 'W'); R(g, x + 10, y + 4, 1, 1, 'y6'); }
    }
    if (act) { /* 지금 넣을 편지: 테두리 깜빡임 */
      const x = cx + Math.round(Math.sin(t * 2 + act.sw) * 1.5), y = ly(act), on = Math.sin(t * 12) > -.3;
      if (on) { g.fillStyle = HX('y5'); g.fillRect(x - 11, y - 9, 22, 1); g.fillRect(x - 11, y + 8, 22, 1); g.fillRect(x - 11, y - 9, 1, 18); g.fillRect(x + 10, y - 9, 1, 18); }
      if (act.y > .72) { const a = Math.sin(t * 20) > 0; if (a) { R(g, x - 13, y - 2, 1, 4, 'r3'); R(g, x + 12, y - 2, 1, 4, 'r3'); } }
    }
    /* 날아가는 편지 */
    for (const f of MS.fly) {
      const q = Math.min(1, f.t / .2), x = f.x0 + (bx[f.b] - f.x0) * q, y = f.y0 + ((boxY - 20) - f.y0) * q - Math.sin(q * Math.PI) * 10;
      spr(g, 'mg:let:' + (f.c === 4 ? 'gold' : f.c), x, y);
    }
    /* 떨어진 편지 */
    for (const d of MS.drops) { const q = Math.min(1, d.t / .35); g.globalAlpha = d.t > .5 ? Math.max(0, 1 - (d.t - .5) / .4) : 1; spr(g, 'mg:let:' + (d.c === 4 ? 'gold' : d.c), cx + Math.round(d.sw - 3), boxY - 34 + q * 22); g.globalAlpha = 1; }
    for (const p of MS.parts) R(g, p.x, p.y, 1, 1, p.c);
    /* 시간 막대 */
    if (MS.ph !== 'intro') {
      const fr = Math.max(0, Math.min(1, MS.tLeft / (MS.T0 || MS_T))), bw = u - 4;
      R(g, 1, v - 4 + 0, u - 2, 4, 'o'); R(g, 2, v - 3, bw, 2, 'w0');
      const col = fr > .5 ? 'g4' : fr > .2 ? 'y3' : (Math.sin(t * 14) > 0 ? 'r3' : 'r4');
      R(g, 2, v - 3, Math.round(bw * Math.min(1, fr)), 2, col); R(g, 2, v - 3, Math.round(bw * Math.min(1, fr)), 1, fr > .5 ? 'g5' : fr > .2 ? 'y4' : 'r4');
    }
    if (MS.flash > 0) { g.fillStyle = 'rgba(217,83,63,.25)'; g.fillRect(0, 0, u, v); }
    if (night) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#C8C4E8'; g.fillRect(0, 0, u, v); g.globalCompositeOperation = 'source-over'; }
    /* 화면으로 */
    const o = c.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false; o.clearRect(0, 0, Wd, Hd);
    const sh = MS.shake > 0 ? Math.round(Math.sin(t * 70) * 2) * k : 0;
    const ox = Math.floor((Wd - u * k) / 2) + sh, oy = Math.floor((Hd - v * k) / 2);
    o.drawImage(MSB.out, ox, oy, u * k, v * k);
    MS.geo.ox = ox; MS.geo.oy = oy;
    /* 글자 층 (화면 해상도) */
    const fs = Math.max(13 * dpr, Math.min(24 * dpr, k * 7.5));
    if (MS.ph !== 'intro') {
      otext(o, `${fmt(MS.score)}점`, 10 * dpr, 30 * dpr * Math.max(1, fs / (16 * dpr)) * .62, fs, '#FFFFFF', 'left');
      const tl = Math.max(0, Math.ceil(MS.tLeft));
      otext(o, `${tl}초`, Wd - 10 * dpr, 30 * dpr * Math.max(1, fs / (16 * dpr)) * .62, fs, tl <= 5 ? '#FF9A8A' : '#FFFFFF', 'right');
      if (MS.combo >= 2) {
        const m = msMult(MS.combo), pop = MS.multPop > 0 ? 1 + MS.multPop * .3 : 1;
        otext(o, `콤보 ${MS.combo}`, 10 * dpr, 30 * dpr * Math.max(1, fs / (16 * dpr)) * .62 + fs * 1.15, fs * .8 * pop, m >= 4 ? '#FFE070' : m >= 3 ? '#B6F28A' : '#9FE8FF', 'left');
        otext(o, `×${m}`, 10 * dpr, 30 * dpr * Math.max(1, fs / (16 * dpr)) * .62 + fs * 2.2, fs * 1.05 * pop, m >= 4 ? '#FFE070' : m >= 3 ? '#B6F28A' : '#9FE8FF', 'left');
      }
    }
    for (const p of MS.pops) {
      const a = Math.min(1, (p.big ? 1.1 : .8) - p.t) * 2.5; o.globalAlpha = Math.max(0, Math.min(1, a));
      if (p.b != null) { const x = ox + bx[p.b] * k, y = oy + (boxY - 38 - p.t * 16) * k; otext(o, p.txt, x, y, fs * .9, p.c); }
      else { const s = p.big === 2 ? 1.5 : 1.15; otext(o, p.txt, Wd * p.x, Hd * p.y - p.t * 14 * dpr, fs * s * (1 + Math.max(0, .2 - p.t) * 2), p.c); }
      o.globalAlpha = 1;
    }
    if (MS.ph === 'count') { const n = Math.ceil(MS.cd - .6); otext(o, n >= 1 ? String(n) : '시작!', Wd / 2, Hd * .42, fs * (n >= 1 ? 3 : 2.2) * (1 + ((MS.cd - .6) % 1) * .25), '#FFE070'); }
    if (fever && Math.sin(t * 6) > 0) otext(o, '피버 타임!', Wd / 2, Hd * .5, fs * .95, '#FF9FD0');
  }
  function msLoop() {
    if (modal !== 'mailsort') { msLoopOn = false; if (MS && (MS.ph === 'play' || MS.ph === 'count')) { MS = null; } return; }
    const now = performance.now(), dt = Math.min(.05, (now - (msLoop.last || now)) / 1000); msLoop.last = now;
    try { msTick(dt); msDraw(); } catch (e) { console.error(e); }
    requestAnimationFrame(msLoop);
  }
  /* 입력: 우편함 누르기 · 편지 밀기 */
  function msPt(e) { const c = $$('mscv'), r = c.getBoundingClientRect(), d = devicePixelRatio || 1, G0 = MS && MS.geo; if (!G0) return null; return { x: ((e.clientX - r.left) * d - G0.ox) / G0.k, y: ((e.clientY - r.top) * d - G0.oy) / G0.k }; }
  function msNear(x) { const G0 = MS.geo; let b = 0, bd = 1e9; for (let i = 0; i < MS.nb; i++) { const d = Math.abs(G0.bx[i] - x); if (d < bd) { bd = d; b = i; } } return b; }
  let msDown = null;
  function msBind() {
    const c = $$('mscv'); if (!c) return;
    c.onpointerdown = e => { e.preventDefault(); if (!MS) return; if (MS.ph !== 'play') return; msDown = msPt(e); if (msDown) msDown.tm = performance.now(); };
    c.onpointerup = e => {
      if (!MS || MS.ph !== 'play' || !msDown) return; const p = msPt(e), s = msDown; msDown = null; if (!p) return;
      const dx = p.x - s.x, dy = p.y - s.y, G0 = MS.geo;
      if (Math.hypot(dx, dy) > 7) { /* 밀기: 우편함 줄까지 연장 */
        let tx; if (dy > 4) tx = s.x + dx * (G0.by - 14 - s.y) / dy; else tx = G0.cx + dx * 3.2;
        msSend(msNear(tx)); return;
      }
      if (p.y >= G0.boxTop - 18) msSend(Math.max(0, Math.min(MS.nb - 1, Math.floor(p.x / (G0.u / MS.nb)))));
    };
    c.onpointercancel = () => msDown = null;
  }
  addEventListener('keydown', e => {
    if (modal !== 'mailsort' || !MS) return;
    const k = e.key.toLowerCase();
    if ((MS.ph === 'intro' || MS.ph === 'end') && (e.code === 'Space' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); msStart(); return; }
    if (MS.ph !== 'play') { if (/^[1-4asdfjkl;]$/.test(k) || k.startsWith('arrow')) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, s: 1, d: 2, f: 3, j: 0, k: 1, l: 2, ';': 3, arrowleft: 0, arrowdown: 1, arrowup: 2, arrowright: MS.nb - 1 };
    if (k in map) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) msSend(map[k]); }
  }, true);

  /* ---- 창 (겹친 카드: 시작 · 결과) ---- */
  function msOv(kind) {
    const o = $$('msov'); if (!o) return; const F = fSt();
    if (!kind) { o.className = ''; o.innerHTML = ''; return; }
    if (kind === 'intro') {
      const left = msLeft();
      o.innerHTML = `<div class="mscard"><div class="msic"><img src="${thumbOfPx('mg:let:0', 72, .9)}" alt=""><img src="${thumbOfPx('mg:let:2', 72, .9)}" alt=""><img src="${thumbOfPx('mg:let:gold', 72, .9)}" alt=""></div>
        <h3>우편 분류</h3><p>편지가 내려와요! <b>같은 색·그림</b>의 우편함을 눌러 넣어요.<br>연속으로 맞히면 콤보 · <b class="gd">금빛 편지</b>는 아무 우편함이나 OK, 시간 +2초</p>
        <div class="msrw">${left ? `${I('gift')}오늘 보상 남은 판 ${left}/${MS_FREE}` : `${I('heart')}오늘 보상은 다 받았어요 · 재미로 한 판!`}${F.ms.best ? ` · 최고 <b>${fmt(F.ms.best)}</b>점` : ''}</div>
        <button class="btn gold big" id="msgo">${I('play')}시작</button><small class="mskey">우편함 누르기 · 편지를 우편함 쪽으로 밀기<span class="mskb"> · 키보드 1~4</span></small></div>`;
    } else {
      const r = MS.res, w = r.rw, gr = r.gr;
      const chips = [];
      if (MS.rewarded) {
        if (w.c) chips.push(`<span class="mschip">${ICON.coin}${fmt(w.c)}</span>`);
        if (w.g) chips.push(`<span class="mschip">${ICON.gear}${w.g}</span>`);
        if (w.h) chips.push(`<span class="mschip hrt"><img src="${TH.res[w.h]}" alt="">♥+1</span>`);
        if (w.t) chips.push(`<span class="mschip tk">${ICON.ticket}1</span>`);
        if (w.x) chips.push(`<span class="mschip mxp">EXP +${w.x}</span>`);
      }
      o.innerHTML = `<div class="mscard res"><div class="msgr g${gr}"><span>${gr}</span></div>
        <div class="mssc"><b>${fmt(MS.score)}</b>점${r.best ? '<i class="msbest">최고 기록!</i>' : ''}</div>
        <div class="msst"><span>${I('mail')}${MS.ok}통</span><span>${I('check')}정확도 ${Math.round(r.acc * 100)}%</span><span>${I('zap')}최고 콤보 ${MS.maxc}</span></div>
        <div class="msrw">${MS.rewarded ? (chips.join('') || '보상 없음') : `${I('heart')}오늘 보상은 끝 · 내일 또 ${MS_FREE}판 보상`}</div>
        ${MS.rewarded && gr !== 'S' && F.ms.tix !== today() ? `<small class="mstip">S등급(1,200점)이면 하루 한 번 뽑기권 🎫1</small>` : ''}
        <div class="row"><button class="btn gray" id="msx">${I('x')}닫기</button><button class="btn gold" id="msgo">${I('rotate-ccw')}다시 하기</button></div></div>`;
    }
    o.className = 'on';
    if (window.ASSIST) ASSIST.ov('ms', o, kind);
    const go = $$('msgo'); if (go) go.onclick = () => msStart();
    const x = $$('msx'); if (x) x.onclick = () => closeModal();
  }
  function msHTML() {
    return `<div class="msw"><div class="fhead" id="mspills">${msPillHTML()}</div>
      <div class="fstage msstage"><canvas id="mscv"></canvas><div id="msov"></div></div></div>`;
  }
  function msOpen() { msNew(); openModal('mailsort'); }

  /* ===================================================================
     2. 곤충 채집
     =================================================================== */
  /* r: 희귀도 · se: 계절 · tm: day/night/null · fly: 날아다님 · grp: 도감 묶음 */
  const BUGS = [
    { id: 'whitebf', n: '배추흰나비', r: 1, se: [0], tm: 'day', fly: 1, grp: 'g1', d: '봄 들판의 첫 손님. 양배추 밭을 제일 좋아해요.' },
    { id: 'ladybug', n: '칠성무당벌레', r: 1, se: [0, 1], tm: 'day', fly: 0, grp: 'g1', d: '등에 점이 일곱 개. 진딧물을 먹어 주는 농장 지킴이.' },
    { id: 'swallow', n: '호랑나비', r: 2, se: [0, 1], tm: 'day', fly: 1, grp: 'g1', d: '꽃밭 위를 여유롭게 나는 큰 나비. 줄무늬가 멋져요.' },
    { id: 'cicada', n: '참매미', r: 1, se: [1], tm: 'day', fly: 1, grp: 'g2', d: '맴맴! 여름 낮의 배경 음악 담당.' },
    { id: 'firefly', n: '반딧불이', r: 2, se: [0, 1], tm: 'night', fly: 1, grp: 'g2', d: '깨끗한 물가에만 사는 작은 등불. 꼬리가 반짝여요.' },
    { id: 'rhino', n: '장수풍뎅이', r: 3, se: [1, 2], tm: 'night', fly: 0, grp: 'g2', d: '숲의 힘센 장수. 뿔로 나뭇가지도 들어 올려요.' },
    { id: 'dragonfly', n: '고추잠자리', r: 1, se: [2], tm: 'day', fly: 1, grp: 'g3', d: '가을 하늘을 빨갛게 물들여요. 손가락 끝에 앉기도 해요.' },
    { id: 'cricket', n: '귀뚜라미', r: 1, se: [2], tm: 'night', fly: 0, grp: 'g3', d: '귀뚤귀뚤, 가을밤의 바이올린 연주자.' },
    { id: 'mantis', n: '사마귀', r: 2, se: [2], tm: 'day', fly: 0, grp: 'g3', d: '앞발을 모으고 조용히 기다리는 풀숲의 무술가.' },
    { id: 'moth', n: '겨울자나방', r: 1, se: [2, 3], tm: 'night', fly: 1, grp: 'g4', d: '추운 밤에도 가로등 불빛을 찾아오는 부지런한 나방.' },
    { id: 'snowbf', n: '눈꽃나비', r: 2, se: [3], tm: 'day', fly: 1, grp: 'g4', d: '날개에 눈송이 무늬가 있는 신비한 나비. 겨울에만 보여요.' },
    { id: 'rainbow', n: '무지개나비', r: 3, se: [0, 1, 2, 3], tm: null, fly: 1, grp: 'g4', d: '아주 가끔 나타나는 전설의 나비. 보면 행운이 온대요.' }];
  const BB2 = Object.fromEntries(BUGS.map(b => [b.id, b]));
  const BGRP = [
    { id: 'g1', n: '봄의 들판', ic: 'flower', deco: 'bfgarden' },
    { id: 'g2', n: '여름 밤', ic: 'moon', deco: 'firejar' },
    { id: 'g3', n: '가을 풀숲', ic: 'leaf', deco: 'bughotel' },
    { id: 'g4', n: '겨울과 전설', ic: 'sparkles', deco: 'bugframe' }];
  const BUG_DECO = [
    { id: 'bfgarden', n: '나비 정원', b: 10 }, { id: 'firejar', n: '반딧불 유리병', b: 10 }, { id: 'bughotel', n: '곤충 호텔', b: 12 },
    { id: 'bugframe', n: '곤충 표본 액자', b: 14 }, { id: 'goldnet', n: '황금 잠자리채', b: 24 }];
  BUG_DECO.forEach(d => { if (!DECO_B[d.id]) { const o = { id: d.id, n: d.n, lv: 1, c: 0, b: d.b, src: 'bug' }; DECO.push(o); DECO_B[d.id] = o; } });
  try { if (TH.deco) BUG_DECO.forEach(d => { if (pxHas('deco:' + d.id)) TH.deco[d.id] = pxThumb('deco:' + d.id, 100, .86); }); } catch (e) { }
  const bugPrice = b => Math.round([0, 70, 180, 480][b.r] * (1 + G.lv * .07) / 5) * 5;
  const bugTime = b => b.tm === 'day' ? '낮' : b.tm === 'night' ? '밤' : '언제나';
  const bugWhen = b => `${b.se.length === 4 ? '사계절' : b.se.map(s => SEASONS[s].n).join('·')} · ${bugTime(b)}`;
  const bugSt = id => { const F = fSt(); if (!F.bug[id]) F.bug[id] = { c: 0, h: 0, d: 0 }; return F.bug[id]; };
  const bugThumb = (id, sil) => {
    const key = 'bug:' + id + (sil ? ':sil' : ''); if (thumbCache[key]) return thumbCache[key];
    const s = pxS('bug:' + id + ':0'); if (!s) return '';
    const sz = 64, sc = 3, c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(s.c, (sz - 16 * sc) / 2, (sz - 16 * sc) / 2, 16 * sc, 16 * sc);
    if (sil) { g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(94,58,30,.32)'; g.fillRect(0, 0, sz, sz); }
    return (thumbCache[key] = c.toDataURL());
  };

  /* ---- 월드에 나타나는 반짝 곤충 ---- */
  let WB = null, wbT = 22, wbLast = 0;
  function bugPick() {
    const s = season(), night = dayInfo().night > .5;
    const ok = BUGS.filter(b => b.se.includes(s) && (!b.tm || (b.tm === 'night') === night));
    if (!ok.length) return null;
    const w = ok.map(b => b.id === 'rainbow' ? 3 : [0, 60, 28, 9][b.r]); let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ok.length; i++) { r -= w[i]; if (r <= 0) return ok[i]; } return ok[0];
  }
  function bugCan() { return !TITLE && !modal && !DLG && !(typeof DECO_M !== 'undefined' && DECO_M.on) && G.lv >= 3 && !PHOTO.on; }
  function bugSpawn() {
    const b = bugPick(); if (!b) return false;
    for (let tries = 0; tries < 12; tries++) {
      const sx = VW * rnd(.2, .8), sy = VH * rnd(.34, .66), w = toWorld(sx, sy);
      if (w.x < 1 || w.y < 1 || w.x > camW() - 1 || w.y > camH() - 1) continue;
      try { if (typeof inLocked === 'function' && inLocked(w.x, w.y)) continue; } catch (e) { }
      WB = { id: b.id, ax: w.x, ay: w.y, t: 0, life: 38, seed: Math.random() * 9 };
      const F = fSt();
      if ((F.hint.bug || 0) < 2) { F.hint.bug = (F.hint.bug || 0) + 1; toast('sparkles', '반짝이는 곤충이 나타났어요!', '가까이서 눌러 잡아 봐요 · 잡은 곤충은 도감에 모여요'); }
      [1568, 2093].forEach((f, i) => setTimeout(() => beep(f, .07, 'triangle', .02), i * 90));
      return true;
    }
    return false;
  }
  function bugPos(t) {
    const b = BB2[WB.id], s = WB.seed;
    if (b.fly) return { x: WB.ax + Math.sin(t * .55 + s) * 1.4 + Math.sin(t * 1.7 + s * 2) * .3, y: WB.ay + Math.sin(t * .8 + s) * .6, z: .55 + Math.sin(t * 2.6 + s) * .12 };
    const step = Math.floor(t / 2.2), ph = (t % 2.2) / 2.2, mv = ph < .45 ? ph / .45 : 1;
    const a0 = Math.sin(step * 2.3 + s) * .6, a1 = Math.sin((step + 1) * 2.3 + s) * .6, b0 = Math.cos(step * 1.7 + s) * .3, b1 = Math.cos((step + 1) * 1.7 + s) * .3;
    return { x: WB.ax + a0 + (a1 - a0) * mv, y: WB.ay + b0 + (b1 - b0) * mv, z: 0, walk: ph < .45 };
  }
  function bugWorldTick() {
    const now = performance.now(), dt = Math.min(.2, (now - (wbLast || now)) / 1000); wbLast = now;
    if (WB) { WB.t += PAUSED ? 0 : dt; if (WB.t > WB.life) { WB = null; wbT = rnd(55, 110); } return; }
    if (!bugCan() || PAUSED) return;
    wbT -= dt; if (wbT <= 0) { if (!bugSpawn()) wbT = 8; }
  }
  function bugWorldDraw(t) {
    if (!WB || TITLE) return;
    const p = bugPos(WB.t), b = BB2[WB.id], s = toScreen(p.x, p.y - p.z), g = ctx, D = DPR;
    if (s.x < -40 || s.x > VW + 40 || s.y < -40 || s.y > VH + 40) return;
    const fade = WB.life - WB.t < 4 ? (Math.sin(WB.t * 20) > 0 ? 1 : .35) : 1;
    const q = Math.max(2, Math.round(PXK * .8)), sp = pxS('bug:' + b.id + ':' + (b.fly ? ((WB.t * 9 | 0) % 2) : (p.walk ? ((WB.t * 6 | 0) % 2) : 0)));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = fade;
    const cx = Math.round(s.x * D), cy = Math.round(s.y * D);
    /* 그림자 */
    if (b.fly) { const gs = toScreen(p.x, p.y); g.fillStyle = 'rgba(26,20,32,.22)'; g.fillRect(Math.round(gs.x * D) - 3 * q, Math.round(gs.y * D) - q, 6 * q, 2 * q); g.fillRect(Math.round(gs.x * D) - 2 * q, Math.round(gs.y * D) - 2 * q, 4 * q, 4 * q); }
    /* 은은한 빛무리 */
    { const pr = 13 * q * (1 + .08 * Math.sin(t * 3)), gr = g.createRadialGradient(cx, cy, 0, cx, cy, pr); gr.addColorStop(0, 'rgba(255,246,200,.55)'); gr.addColorStop(.55, 'rgba(255,232,150,.22)'); gr.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, pr, 0, 6.29); g.fill(); }
    /* 반짝이 */
    const tw = [[-9, -6], [9, -8], [-7, 8], [10, 6], [0, -11]];
    tw.forEach(([dx, dy], i) => {
      const a = Math.sin(t * 4 + i * 1.7 + WB.seed); if (a < -.2) return; const x = Math.round(cx + dx * q - q / 2), y = Math.round(cy + dy * q - q / 2), r = a > .55 ? 1 : 0;
      g.fillStyle = 'rgba(43,29,36,.75)'; g.fillRect(x - (r + 1) * q, y - q, (2 * r + 3) * q, 3 * q); g.fillRect(x - q, y - (r + 1) * q, 3 * q, (2 * r + 3) * q);
      g.fillStyle = a > .55 ? '#FFFBE0' : '#FAD867'; g.fillRect(x - r * q, y, (2 * r + 1) * q, q); g.fillRect(x, y - r * q, q, (2 * r + 1) * q);
    });
    if (sp) { const flip = Math.cos(WB.t * .55 + WB.seed) < 0 ? -1 : 1; g.translate(cx, cy); if (flip < 0) g.scale(-1, 1); g.drawImage(sp.c, -8 * q, -8 * q, 16 * q, 16 * q); }
    g.restore();
  }
  function bugTapAt(sx, sy) {
    if (!WB) return false; const p = bugPos(WB.t), s = toScreen(p.x, p.y - p.z);
    const r = Math.max(30, PXK * .55 * 10 / DPR);
    if (Math.hypot(sx - s.x, sy - s.y) > r) return false;
    const id = WB.id; WB = null; wbT = rnd(55, 110);
    bcOpen(id); return true;
  }

  /* ---- 잡기 화면: 줄어드는 고리가 목표 고리에 겹칠 때 ---- */
  let BC = null, bcLoopOn = false;
  const BC_P = [0, 1.45, 1.12, .9], BC_TOL = [0, 3.4, 2.6, 2];
  function bcOpen(id) { BC = { id, ph: 'aim', t: 0, rt: 0, tries: 2, sw: 0, res: null, dx: 0, dy: 0, flee: 0, msg: '', dif: DIF('bug') }; openModal('bugcatch'); }
  const BC_TR = 21;
  const bcTol = b => BC_TOL[b.r] * (BC.dif ? BC.dif.tol : 1);
  function bcRadius() { const b = BB2[BC.id], P = BC_P[b.r] * (BC.dif ? BC.dif.per : 1), q = (BC.rt % P) / P; return 54 - q * 46; }
  function bcAct() {
    if (!BC) return;
    if (BC.ph === 'got' || BC.ph === 'flee') { closeModal(); return; }
    if (BC.ph !== 'aim') return;
    const b = BB2[BC.id], r = bcRadius(), d = Math.abs(r - BC_TR), ok = d <= bcTol(b);
    BC.ph = 'swing'; BC.sw = 0; BC.hit = ok; BC.perfect = d <= 1; BC.rFrozen = r;
    beep(420, .08, 'triangle', .03, 900);
  }
  function bcResolve() {
    const b = BB2[BC.id];
    if (BC.hit) {
      BC.ph = 'got'; const st = bugSt(b.id), isNew = !st.c; st.c++; st.h++; cntAdd('bugs');
      const xp = Math.max(1, Math.round(need(G.lv) * .015 * b.r * (BC.dif ? BC.dif.xp : 1))); addXP(xp);
      BC.res = { isNew, xp }; b.r >= 3 ? sfx('ssr') : sfx('ach'); bump(); save(); bcUI();
    } else {
      BC.tries--; beep(240, .14, 'sawtooth', .03, 140);
      if (BC.tries <= 0) { BC.ph = 'flee'; BC.flee = 0; BC.msg = '휘리릭… 날아가 버렸어요'; sfx('fail'); bcUI(); }
      else { BC.ph = 'dodge'; BC.flee = 0; BC.msg = BC.rFrozen > BC_TR ? '조금 일렀어요! 고리가 더 작아질 때' : '조금 늦었어요! 고리가 겹치는 순간에'; bcUI(); }
    }
  }
  function bcTick(dt) {
    if (!BC) return; const b = BB2[BC.id];
    BC.t += dt;
    if (BC.ph === 'aim') BC.rt += dt;
    if (BC.ph === 'swing') { BC.sw += dt; if (BC.sw >= .26) bcResolve(); }
    if (BC.ph === 'dodge') { BC.flee += dt; if (BC.flee > .9) { BC.ph = 'aim'; BC.rt = 0; bcUI(); } }
    if (BC.ph === 'flee') BC.flee += dt;
    const amp = [0, 3, 7, 11][b.r], sp = [0, 1, 1.5, 2.1][b.r];
    if (BC.ph === 'aim' || BC.ph === 'swing') { BC.dx = Math.sin(BC.t * 1.3 * sp) * amp; BC.dy = Math.sin(BC.t * 2.1 * sp + 1) * amp * .45; }
  }
  const BCB = { bg: null, key: '', out: null };
  function bcBg(u, v, sk, night) {
    const c = document.createElement('canvas'); c.width = u; c.height = v; const g = c.getContext('2d');
    const GR = (typeof GRASS !== 'undefined' && GRASS[sk]) || ['#2F6B3C', '#4C8C42', '#6CAA4A', '#93C85A'];
    const sky = sk === 'wi' ? ['#C9DDF0', '#E4F0FA'] : ['#9ED8F5', '#D4F0FF'];
    R(g, 0, 0, u, Math.round(v * .34), sky[0]); R(g, 0, Math.round(v * .2), u, Math.round(v * .14), sky[1]);
    /* 먼 숲 */
    for (let x = 0; x < u; x += 1) { const h = Math.round(v * .3 + Math.sin(x * .19) * 2 + Math.sin(x * .07) * 3); R(g, x, h, 1, v, GR[0]); }
    for (let x = 0; x < u; x += 1) { const h = Math.round(v * .4 + Math.sin(x * .13 + 2) * 2); R(g, x, h, 1, v, GR[1]); }
    R(g, 0, Math.round(v * .48), u, v, GR[2]);
    let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < u * v / 40; i++) { const x = rr() * u | 0, y = v * .5 + rr() * v * .5 | 0; R(g, x, y, 1, 1, rr() < .5 ? GR[1] : GR[3]); }
    for (let i = 0; i < u / 10; i++) { const x = rr() * u | 0, y = v * .52 + rr() * v * .45 | 0; if (sk !== 'wi' && pxHas('flower:' + (i % 6))) spr(g, 'flower:' + (i % 6), x, y); else if (pxHas('tuft:' + (i % 4))) spr(g, 'tuft:' + (i % 4), x, y); }
    if (sk === 'wi') for (let i = 0; i < u / 3; i++) R(g, rr() * u, v * .48 + rr() * v * .52, 2, 1, '#F2F6FA');
    if (night) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5E68AE'; g.fillRect(0, 0, u, v); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 18; i++) R(g, rr() * u, rr() * v * .3, 1, 1, rr() < .5 ? 'y6' : 'c4'); }
    return c;
  }
  function bcDraw() {
    const c = $$('bccv'); if (!c || !BC) return;
    const dpr = devicePixelRatio || 1, cw = c.clientWidth, ch = c.clientHeight; if (!cw || !ch) return;
    const Wd = Math.round(cw * dpr), Hd = Math.round(ch * dpr); if (c.width !== Wd || c.height !== Hd) { c.width = Wd; c.height = Hd; }
    const k = Math.max(2, Math.round(Math.min(Hd / 96, Wd / 150))), u = Math.ceil(Wd / k), v = Math.ceil(Hd / k);
    let night = false; try { night = dayInfo().night > .5; } catch (e) { }
    const sk = typeof seasK === 'function' ? seasK() : 'su', key = u + 'x' + v + sk + night;
    if (BCB.key !== key) { BCB.bg = bcBg(u, v, sk, night); BCB.key = key; BCB.out = document.createElement('canvas'); BCB.out.width = u; BCB.out.height = v; }
    const g = BCB.out.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    const t = performance.now() / 1000, b = BB2[BC.id];
    g.drawImage(BCB.bg, 0, 0);
    let bx = Math.round(u / 2 + BC.dx), by = Math.round(v * .5 + BC.dy);
    if (BC.ph === 'dodge') { const q = Math.min(1, BC.flee / .25), back = BC.flee > .45 ? Math.min(1, (BC.flee - .45) / .4) : 0; bx += Math.round((q - back) * 22 * (BC.tries % 2 ? 1 : -1)); by -= Math.round((q - back) * 14); }
    if (BC.ph === 'flee') { bx += Math.round(BC.flee * 90); by -= Math.round(BC.flee * 60); }
    /* 그림자 */
    if (BC.ph !== 'flee') { g.fillStyle = 'rgba(26,20,32,.2)'; g.fillRect(bx - 9, Math.round(v * .5) + 26, 18, 3); g.fillRect(bx - 6, Math.round(v * .5) + 25, 12, 5); }
    const fr = BC.ph === 'got' ? 0 : (b.fly ? ((t * 10 | 0) % 2) : ((t * 4 | 0) % 2));
    spr(g, 'bug:' + b.id + ':' + fr, bx, by, 1, 2);
    /* 고리 */
    if (BC.ph === 'aim' || BC.ph === 'swing') {
      const tr = BC_TR, tol = bcTol(b);
      ring(g, bx, by, tr + tol, 'W'); ring(g, bx, by, tr - tol, 'W');
      ring(g, bx, by, tr, Math.sin(t * 6) > 0 ? 'y5' : 'y4');
      const r = BC.ph === 'swing' ? BC.rFrozen : bcRadius(), near = Math.abs(r - tr) <= tol;
      ring(g, bx, by, r, near ? 'g5' : 'r4', 1); ring(g, bx, by, r + 1, near ? 'g3' : 'r2', 1);
    }
    /* 잠자리채 */
    if (BC.ph === 'swing' || BC.ph === 'got') {
      const q = BC.ph === 'got' ? 1 : Math.min(1, BC.sw / .2), ease = 1 - Math.pow(1 - q, 3);
      const hx = Math.round(u + 6 - (u + 6 - (bx + 2)) * ease), hy = Math.round(v * .12 + (by - v * .12) * ease);
      const handX = u - 4, handY = v + 4;
      pline(g, handX, handY, hx + 9, hy + 6, 'w1'); pline(g, handX - 1, handY, hx + 8, hy + 6, 'w3');
      g.fillStyle = 'rgba(255,255,255,.4)'; for (let y = -18; y <= 18; y += 2) for (let x = -18; x <= 18; x += 2) if (x * x + y * y < 300 && ((x + y) / 2) % 2 === 0) g.fillRect(hx + x, hy + y, 1, 1);
      ring(g, hx, hy, 18, 'y3', 1); ring(g, hx, hy, 19, 'y1', 1); ring(g, hx, hy, 17, 'y5', 1);
    }
    if (BC.ph === 'got') for (let j = 0; j < 6; j++) { const a = Math.sin(t * 3 + j * 1.3); if (a > .2) { const ang = j * 1.05 + t * .5, x = bx + Math.cos(ang) * 26, y = by + Math.sin(ang) * 21; spr(g, 'sparkle:' + (a > .7 ? 2 : 1), x, y); } }
    const o = c.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false; o.clearRect(0, 0, Wd, Hd);
    const ox = Math.floor((Wd - u * k) / 2), oy = Math.floor((Hd - v * k) / 2); o.drawImage(BCB.out, ox, oy, u * k, v * k);
    const fs = Math.max(13 * dpr, Math.min(22 * dpr, k * 7));
    for (let i = 0; i < 2; i++) otext(o, '●', Wd - (14 + i * 22) * dpr, 18 * dpr, fs * .8, i < BC.tries ? '#FFE070' : 'rgba(255,255,255,.3)');
    if (BC.ph === 'swing' && BC.perfect && BC.hit) otext(o, '완벽!', Wd / 2, Hd * .18, fs * 1.3, '#FFE070');
  }
  function bcUI() {
    const p = $$('bcp'), btn = $$('bcbtn'), R0 = $$('bcres'); if (!p || !btn || !BC) return;
    const b = BB2[BC.id], st = bugSt(b.id);
    R0.className = ''; R0.innerHTML = '';
    if (BC.ph === 'aim' || BC.ph === 'swing') { p.innerHTML = BC.msg ? `<b>${BC.msg}</b>` : '움직이는 고리가 <b>노란 고리</b>에 겹칠 때 잡아요'; btn.innerHTML = I('hand') + '잡기!'; btn.className = 'btn big gold'; }
    else if (BC.ph === 'dodge') { p.innerHTML = `<b>${BC.msg}</b> · 한 번 더!`; btn.innerHTML = I('hand') + '잡기!'; btn.className = 'btn big gray'; }
    else if (BC.ph === 'flee') { p.innerHTML = BC.msg + ' · 또 나타날 거예요'; btn.innerHTML = I('check') + '확인'; btn.className = 'btn big'; }
    else if (BC.ph === 'got') {
      p.innerHTML = '잡았다!'; btn.innerHTML = I('check') + '확인'; btn.className = 'btn big';
      R0.innerHTML = `<div class="fcard r${b.r + 1} bcard2"><div class="fimg"><img src="${bugThumb(b.id)}" alt="">${BC.res.isNew ? '<span class="fnew">NEW</span>' : ''}</div><div class="finfo"><div class="fn">${b.n}</div><div class="fst">${'★'.repeat(b.r)}<i>${'★'.repeat(3 - b.r)}</i> · ${bugWhen(b)}</div><div class="fd">${b.d}</div><div class="fr">보유 ${st.h}마리 · 경험치 +${BC.res.xp}</div><div class="bcact"><button class="btn sm blue" id="bcdex">${I('book-marked')}곤충 도감</button></div></div></div>`;
      R0.className = 'on';
      const dx = $$('bcdex'); if (dx) dx.onclick = e => { e.stopPropagation(); dexTab = 'bug'; openModal('dex'); };
    }
  }
  function bcHTML() {
    const b = BB2[BC.id], st = bugSt(b.id);
    return `<div class="fishw bcw"><div class="fhead"><span class="pill">${I('sparkles')}${st.c ? b.n : '처음 보는 곤충'}</span><span class="pill bcst">${'★'.repeat(b.r)}</span><span class="sp"></span><span class="pill">${I(SEASONS[season()].ic)}${bugWhen(b)}</span></div>
      <div class="fstage bcstage"><canvas id="bccv"></canvas><div id="bcres"></div></div>
      <div class="fctl"><div id="bcp" class="fprompt"></div><button id="bcbtn" class="btn big gold">잡기!</button></div></div>`;
  }
  function bcLoop() {
    if (modal !== 'bugcatch') { bcLoopOn = false; BC = null; return; }
    const now = performance.now(), dt = Math.min(.05, (now - (bcLoop.last || now)) / 1000); bcLoop.last = now;
    try { bcTick(dt); bcDraw(); } catch (e) { console.error(e); }
    requestAnimationFrame(bcLoop);
  }
  addEventListener('keydown', e => { if (modal === 'bugcatch' && BC && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) bcAct(); } }, true);

  /* ---- 곤충 도감 (도감 창의 「곤충」 탭) ---- */
  DEX.bug = { n: '곤충', ic: 'bug', L: () => BUGS, f: x => !!(G.fun && G.fun.bug && G.fun.bug[x.id] && G.fun.bug[x.id].c), th: x => bugThumb(x.id) };
  const grpDone = g => BUGS.filter(b => b.grp === g.id).every(b => bugSt(b.id).d);
  const grpReady = () => BGRP.filter(g => !fSt().bgr[g.id] && grpDone(g)).length + (bugAllReady() ? 1 : 0);
  const bugAllReady = () => !fSt().bgr.all && BUGS.every(b => bugSt(b.id).d);
  function bugGrpClaim(gid) {
    const F = fSt();
    if (gid === 'all') { if (!bugAllReady()) return false; F.bgr.all = 1; G.decoInv.goldnet = (G.decoInv.goldnet || 0) + 1; G.decoSeen.goldnet = 1; G.tix += 1; sfx('ssr'); toast('trophy', '곤충 도감 완성!', '황금 잠자리채 · 🎫+1 · 꾸미기 창에서 놓을 수 있어요'); bump(); save(); return true; }
    const g = BGRP.find(x => x.id === gid); if (!g || F.bgr[gid] || !grpDone(g)) return false;
    F.bgr[gid] = 1; G.decoInv[g.deco] = (G.decoInv[g.deco] || 0) + 1; G.decoSeen[g.deco] = 1; sfx('ach');
    toast('flower-2', `${g.n} 기증 완료!`, `꾸미기 「${DECO_B[g.deco].n}」 · 꾸미기 창에서 놓을 수 있어요`); bump(); save(); return true;
  }
  function bugSell(id) { const st = bugSt(id), b = BB2[id]; if (!st.h) return; st.h--; const p = bugPrice(b); G.coins += p; cntAdd('earn', p); sfx('coin'); toast('coins', `${b.n} 판매`, `💰+${p}`); bump(); save(); }
  function bugDonate(id) {
    const st = bugSt(id), b = BB2[id]; if (!st.h || st.d) return; st.h--; st.d = 1;
    const xp = Math.max(1, Math.round(need(G.lv) * .03 * b.r)); addXP(xp); sfx('equip');
    const g = BGRP.find(x => x.id === b.grp);
    toast('book-marked', `${b.n} 기증!`, grpDone(g) ? `「${g.n}」 묶음 완성 · 보상을 받아요` : `표본실에 전시했어요 · 경험치 +${xp}`); bump(); save();
  }
  function bugDexHTML() {
    const F = fSt(), seen = BUGS.filter(b => bugSt(b.id).c).length, don = BUGS.filter(b => bugSt(b.id).d).length;
    let h = `<div class="dxhead"><div class="dxbar"><i style="width:${don / BUGS.length * 100}%"></i><span>기증 ${don} / ${BUGS.length} · 발견 ${seen}</span></div></div>
      <div class="bnote">${I('sparkles')}<span>농장에 <b>반짝이는 곤충</b>이 가끔 나타나요. 계절과 낮·밤에 따라 달라요 · 기증해서 묶음을 채우면 꾸미기 선물!</span></div>`;
    for (const g of BGRP) {
      const L = BUGS.filter(b => b.grp === g.id), dn = L.filter(b => bugSt(b.id).d).length, got = F.bgr[g.id], rd = !got && dn === L.length;
      h += `<div class="card2 bgrp${rd ? ' rd' : ''}"><h4>${I(g.ic)}${g.n}<span class="sp"></span><small>기증 ${dn}/${L.length}</small></h4>`;
      h += L.map(b => {
        const st = bugSt(b.id), k = st.c > 0;
        return `<div class="brow${k ? '' : ' unk'}"><div class="bth"><img src="${bugThumb(b.id, !k)}" alt="">${st.d ? `<i class="bdn">${I('check')}</i>` : ''}</div><div class="bbd"><b>${k ? b.n : '???'}</b><small><span class="bstar">${'★'.repeat(b.r)}</span> ${bugWhen(b)}</small></div>
          <span class="bhv">${k ? `보유 <b>${st.h}</b>` : ''}</span>
          <div class="bbt">${st.h ? `<button class="btn sm gold" data-bs="${b.id}">${ICON.coin}${bugPrice(b)}</button>` : ''}${st.d ? `<span class="bst ok">${I('check')}기증</span>` : st.h ? `<button class="btn sm blue" data-bd="${b.id}">기증</button>` : `<span class="bst">${k ? '다시 잡아요' : '미발견'}</span>`}</div></div>`;
      }).join('');
      h += `<div class="brw"><img src="${TH.deco[g.deco] || ''}" alt=""><span>묶음 보상 · <b>${DECO_B[g.deco].n}</b></span><span class="sp"></span>${got ? `<span class="bst ok">${I('check')}받음</span>` : `<button class="btn sm ${rd ? 'gold' : 'gray'}" data-bg="${g.id}" ${rd ? '' : 'disabled'}>${I('gift')}받기</button>`}</div></div>`;
    }
    const all = F.bgr.all, ar = bugAllReady();
    h += `<div class="card2 bgrp${ar ? ' rd' : ''}"><div class="brw"><img src="${TH.deco.goldnet || ''}" alt=""><span>12종 모두 기증 · <b>황금 잠자리채</b> + ${ICON.ticket}1</span><span class="sp"></span>${all ? `<span class="bst ok">${I('check')}받음</span>` : `<button class="btn sm ${ar ? 'gold' : 'gray'}" data-bg="all" ${ar ? '' : 'disabled'}>${I('gift')}받기</button>`}</div></div>`;
    return h;
  }
  {
    const _dh = dexHTML;
    dexHTML = function () {
      let h = _dh.apply(this, arguments);
      h = h.replace(/(<button data-dt="bug"[^>]*>[\s\S]*?)(<\/button>)/, (m, a, b) => a.replace('<i class="tdot"></i>', '') + (grpReady() ? '<i class="tdot"></i>' : '') + b);
      if (dexTab !== 'bug') return h;
      const i = h.indexOf('<div class="dxhead">'); return (i >= 0 ? h.slice(0, i) : h) + bugDexHTML();
    };
    const _bd = bindDex;
    bindDex = function (B) {
      _bd.apply(this, arguments); if (dexTab !== 'bug') return;
      B.querySelectorAll('[data-bs]').forEach(b => b.onclick = () => { bugSell(b.dataset.bs); renderModal(); });
      B.querySelectorAll('[data-bd]').forEach(b => b.onclick = () => { bugDonate(b.dataset.bd); renderModal(); });
      B.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { bugGrpClaim(b.dataset.bg); renderModal(); });
    };
  }

  /* ===================================================================
     3. 주간 보드 (혼자 하는 더비 · 경쟁 없음)
     =================================================================== */
  const wkNow = () => Math.floor((Math.max(1, G.day || 1) - 1) / 7);
  const wkLeft = () => 7 - ((Math.max(1, G.day || 1) - 1) % 7);
  const r5 = x => Math.max(5, Math.round(x / 5) * 5);
  function wkPool() {
    const lv = G.lv, P = [];
    const own = CROPS.filter(c => (typeof fldOwn === 'function' ? fldOwn(c.id) : c.lv <= lv));
    if (own.length) {
      const ins = own.filter(c => typeof inSeason === 'function' && inSeason(c.id)), pool = ins.length ? ins : own.slice(-4);
      const c = pool[Math.floor(Math.random() * pool.length)], n = r5(Math.max(8, Math.min(120, 2200 / Math.max(10, c.t))));
      P.push({ k: 'h_' + c.id, n, t: `${c.n} ${n}개 수확하기`, ic: 'sprout', pts: 20, must: 1 });
    }
    P.push({ k: 'harv', n: r5(50 + lv * 8), t: `작물 아무거나 ${r5(50 + lv * 8)}개 수확하기`, ic: 'shopping-basket', pts: 15 });
    { const n = Math.round((300 + lv * lv * 45) / 100) * 100; P.push({ k: 'earn', n, t: `작물 팔아 ${fmt(n)} 코인 벌기`, ic: 'coins', pts: 15 }); }
    P.push({ k: 'mailsort', n: 2, t: '우편 분류 2판 하기', ic: 'mailbox', pts: 15, go: 'mail', must: 1 });
    P.push({ k: 'mailsorted', n: 40 + Math.min(40, lv * 2), t: `우편 분류로 편지 ${40 + Math.min(40, lv * 2)}통 넣기`, ic: 'mail', pts: 20, go: 'mail' });
    if (lv >= 3) P.push({ k: 'bugs', n: 2, t: '반짝이는 곤충 2마리 잡기', ic: 'bug', pts: 20, must: 1 });
    if (G.built.workshop) { const n = 4 + Math.floor(lv / 5); P.push({ k: 'craft', n, t: `공방에서 물건 ${n}개 만들기`, ic: 'cooking-pot', pts: 20 }); P.push({ k: 'order', n: 2, t: '공방 주문 2건 납품하기', ic: 'clipboard-list', pts: 20 }); }
    if (G.built.house4) { const n = 3 + Math.floor(lv / 8); P.push({ k: 'fish', n, t: `물고기 ${n}마리 낚기`, ic: 'fish', pts: 15 }); }
    if (lv >= 2) { const n = 3 + Math.floor(lv / 10); P.push({ k: 'quest', n, t: `마을 사연 ${n}개 해결하기`, ic: 'hand-heart', pts: 15 }); }
    P.push({ k: 'qplant', n: 15, t: '씨앗 직접 15번 심기', ic: 'sprout', pts: 10 });
    P.push({ k: 'goals', n: 2, t: '목표 2번 달성하기', ic: 'flag', pts: 15 });
    { const n = r5(40 + lv * 4); P.push({ k: 'water', n, t: `밭에 물 ${n}번 주기`, ic: 'droplet', pts: 10 }); }
    return P;
  }
  function wkGen() {
    const lv = G.lv, P = wkPool(), must = P.filter(p => p.must), rest = P.filter(p => !p.must).sort(() => Math.random() - .5);
    const T = must.concat(rest).slice(0, 8).map(p => ({ k: p.k, n: p.n, t: p.t, ic: p.ic, pts: p.pts, go: p.go || '', base: gval(p.k), cl: 0 }));
    const tot = T.reduce((a, t) => a + t.pts, 0), ts = [r5(tot * .3), r5(tot * .6), r5(tot * .85)];
    const cb = 200 + lv * 60;
    const dpool = DECO.filter(d => !d.src && d.lv <= lv), unowned = dpool.filter(d => !(G.decoInv[d.id] > 0) && !G.deco.some(x => x.id === d.id));
    const dl = (unowned.length ? unowned : dpool).sort((a, b) => b.b - a.b).slice(0, 4), deco = dl.length ? dl[Math.floor(Math.random() * dl.length)].id : null;
    const rw = [[{ c: cb }, { g: 10 + lv }], [deco ? { d: deco } : { c: cb * 2 }, { c: Math.round(cb * 2.5 / 10) * 10 }], [{ t: 1 }, { g: 30 + lv * 2, c: cb }]];
    return { w: wkNow(), t: T, ts, rw, tr: [null, null, null] };
  }
  const wkP = t => Math.max(0, Math.min(t.n, gval(t.k) - t.base));
  const wkPts = W => W.t.reduce((a, t) => a + (t.cl ? t.pts : 0), 0);
  function wkRwT(r, html) {
    const a = []; if (r.c) a.push(html ? `${ICON.coin}${fmt(r.c)}` : `💰${fmt(r.c)}`); if (r.g) a.push(html ? `${ICON.gear}${r.g}` : `🔩${r.g}`);
    if (r.t) a.push(html ? `${ICON.ticket}${r.t}` : `🎫${r.t}`); if (r.d && DECO_B[r.d]) a.push(html ? `<span class="wdc">${I('flower-2')}${DECO_B[r.d].n}</span>` : `🌷${DECO_B[r.d].n}`); return a.join(' ');
  }
  function wkGive(r) { G.coins += r.c || 0; G.gear += r.g || 0; G.tix += r.t || 0; if (r.d && DECO_B[r.d]) { G.decoInv[r.d] = (G.decoInv[r.d] || 0) + 1; G.decoSeen[r.d] = 1; } }
  function wkSt() {
    const F = fSt();
    if (F.wk && F.wk.w !== wkNow()) { /* 지난 주 마무리: 남은 보상 대신 챙기기 */
      const W = F.wk; let n = 0; W.t.forEach(t => { if (!t.cl && wkP(t) >= t.n) { t.cl = 1; n++; } });
      const pts = wkPts(W); W.ts.forEach((s, i) => { if (pts >= s && W.tr[i] == null) { W.tr[i] = 0; wkGive(W.rw[i][0]); n++; } });
      if (n) setTimeout(() => toast('calendar-check', '지난주 보드 보상을 챙겨 뒀어요', '못 받은 점수와 구간 보상을 넣어 드렸어요'), 800);
      F.wk = null;
    }
    if (!F.wk) F.wk = wkGen();
    return F.wk;
  }
  function wkClaim(i) { const W = wkSt(), t = W.t[i]; if (!t || t.cl || wkP(t) < t.n) return false; const before = wkPts(W); t.cl = 1; const after = wkPts(W); sfx('coin'); toast(t.ic, `주간 보드 +${t.pts}점`, t.t); W.ts.forEach((s, j) => { if (before < s && after >= s) setTimeout(() => { sfx('ach'); toast('gift', `주간 보드 ${j + 1}구간 달성!`, '보상 두 개 중 하나를 골라요'); }, 400); }); bump(); save(); return true; }
  function wkPick(i, o) { const W = wkSt(); if (W.tr[i] != null || wkPts(W) < W.ts[i]) return; W.tr[i] = o; const r = W.rw[i][o]; wkGive(r); sfx('ach'); toast('gift', `주간 보드 ${i + 1}구간 보상`, wkRwT(r)); bump(); save(); }
  const wkReady = () => { const W = wkSt(); return W.t.filter(t => !t.cl && wkP(t) >= t.n).length; };
  const wkPickable = () => { const W = wkSt(), p = wkPts(W); return W.ts.filter((s, i) => p >= s && W.tr[i] == null).length; };
  let misTab = 'goal';
  function wkHTML() {
    const W = wkSt(), pts = wkPts(W), max = W.ts[2], left = wkLeft(), s = season();
    let h = `<div class="card2 wkhd"><div class="wktop"><span class="wkic">${I('calendar-check')}</span><div class="wkt"><b>${SEASONS[s].n} 주간 보드</b><small><span class="wkyr">${year()}년차 · 혼자 천천히, 경쟁 없음 · </span>${left === 1 ? '오늘이 마지막 날' : `${left}일 남음`}</small></div><div class="wkpt"><b>${pts}</b><small>점</small></div></div>
      <div class="wktrack"><div class="wkbar"><i style="width:${Math.min(100, pts / max * 100)}%"></i></div>${W.ts.map((v, i) => `<span class="wkms${pts >= v ? ' on' : ''}" style="left:${v / max * 100}%"><em>${i + 1}</em><small>${v}</small></span>`).join('')}</div></div>`;
    h += `<div class="wktiers">` + W.ts.map((v, i) => {
      const reach = pts >= v, ch = W.tr[i];
      return `<div class="wktier${reach && ch == null ? ' rd' : ''}${ch != null ? ' cl' : ''}"><div class="wkth">${I(ch != null ? 'check' : reach ? 'gift' : 'lock')}${i + 1}구간 · ${v}점</div><div class="wkopts">` + W.rw[i].map((r, o) =>
        `<button class="wkopt${ch === o ? ' on' : ''}${ch != null && ch !== o ? ' off' : ''}" data-wp="${i}:${o}" ${reach && ch == null ? '' : 'disabled'}>${wkRwT(r, 1)}</button>`).join(`<span class="wkor">또는</span>`) + `</div></div>`;
    }).join('') + `</div>`;
    h += `<div class="wkgrid">` + W.t.map((t, i) => {
      const p = wkP(t), ok = p >= t.n;
      return `<div class="wktask${t.cl ? ' cl' : ok ? ' rd' : ''}"><div class="wtic">${I(t.cl ? 'check' : t.ic)}</div><div class="wtb"><div class="wtt">${t.t}</div><div class="gbar"><i style="width:${p / t.n * 100}%"></i></div><small>${fmt(p)} / ${fmt(t.n)}</small></div>
        <div class="wtr"><span class="wtpt">+${t.pts}</span>${t.cl ? '' : ok ? `<button class="btn gold sm" data-wc="${i}">받기</button>` : t.go === 'mail' ? `<button class="btn blue sm" data-wg="mail">${I('play')}하기</button>` : ''}</div></div>`;
    }).join('') + `</div>`;
    return h;
  }
  function misSw() {
    const d = wkReady() + wkPickable();
    return `<div class="swtab"><button data-mt="goal" class="${misTab === 'goal' ? 'on' : ''}">${I('flag')}목표 · 이야기</button><button data-mt="week" class="${misTab === 'week' ? 'on' : ''}">${I('calendar-check')}주간 보드${d ? '<i class="tdot"></i>' : ''}</button></div>`;
  }
  function misBindSw(B) { B.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { misTab = b.dataset.mt; renderModal(); $$('wbody').scrollTop = 0; }); }

  /* ===================================================================
     4. 모두 받기
     =================================================================== */
  function claimables() {
    const L = [];
    try {
      if (G.daily) { G.daily.m.forEach((m, i) => { if (!m.cl && dP(m) >= m.n) L.push({ n: '일일 미션', go: () => claimDaily(i) }); }); }
      if (G.daily && !G.daily.chest && G.daily.m.every(m => m.cl || dP(m) >= m.n)) L.push({ n: '오늘의 상자', go: () => claimChest() });
      if (G.goal && goalP(G.goal) >= G.goal.n) L.push({ n: '목표', go: () => claimGoal() });
      const W = wkSt(); W.t.forEach((t, i) => { if (!t.cl && wkP(t) >= t.n) L.push({ n: '주간 과제', go: () => wkClaim(i) }); });
      for (const k in DEX) { if (k === 'bug') continue; const [a, b] = dexP(k); for (const x of [50, 100]) if (!G.dexR[k + x] && a / b >= x / 100) L.push({ n: '도감 보상', go: () => dexClaim(k, x) }); }
      BGRP.forEach(g => { if (!fSt().bgr[g.id] && grpDone(g)) L.push({ n: '곤충 묶음', go: () => bugGrpClaim(g.id) }); });
      if (bugAllReady()) L.push({ n: '곤충 도감', go: () => bugGrpClaim('all') });
      if (typeof readyCount === 'function' && readyCount() > 0) { const n = readyCount(); L.push({ n: `공방 물건 ${n}개`, go: () => collectAll() }); }
      if (G.built.bee && Math.floor(G.honey || 0) * 3 >= 3) L.push({ n: '꿀', go: () => { const v = Math.floor(G.honey) * 3; G.coins += v; cntAdd('earn', v); G.honey = 0; } });
      if (G.built.balloon && G.skyDay !== G.day && typeof skyGift === 'function') L.push({ n: '하늘 배달 선물', go: () => skyGift() });
      if (typeof QUEST !== 'undefined') { const Q = QUEST.st(); const id = Object.keys(Q.a).find(id => QUEST.ready(id)); if (id) L.push({ n: '퀘스트 보고', q: id }); }
    } catch (e) { console.error(e); }
    return L;
  }
  function collectEverything() {
    const L = claimables(); if (!L.length) { toast('check', '받을 보상이 없어요', '미션·목표·주간 보드를 채우면 여기서 한 번에!'); return; }
    const b = { c: G.coins, t: G.tix, g: G.gear, d: Object.values(G.decoInv).reduce((a, v) => a + v, 0) };
    const _t = toast, _b = banner, _s = sfx; let n = 0, q = null; const names = [];
    toast = function () { }; banner = function () { }; sfx = function () { };
    try { for (const x of L) { if (x.q) { q = x.q; continue; } try { x.go(); n++; names.push(x.n); } catch (e) { console.error(e); } } }
    finally { toast = _t; banner = _b; sfx = _s; }
    const dc = G.coins - b.c, dt = G.tix - b.t, dg = G.gear - b.g, dd = Object.values(G.decoInv).reduce((a, v) => a + v, 0) - b.d;
    const parts = []; if (dc > 0) parts.push(`💰+${fmt(dc)}`); if (dg > 0) parts.push(`🔩+${dg}`); if (dt > 0) parts.push(`🎫+${dt}`); if (dd > 0) parts.push(`🌷꾸미기 ${dd}`);
    const uniq = [...new Set(names)];
    if (n) { sfx('ach'); toast('gift', `모두 받았어요 · ${n}개`, (parts.join(' · ') || uniq.join(' · ')) + (q ? ' · 퀘스트 보고는 이어서' : '')); }
    bump(); save();
    if (modal === 'missions') renderModal();
    if (q) setTimeout(() => { try { if (modal) closeModal(); QUEST.claim(q); } catch (e) { console.error(e); } }, n ? 500 : 0);
  }
  let caN = -1;
  setInterval(() => { try { if (TITLE || !G) return; const n = claimables().length; if (n !== caN) { caN = n; bump(); } } catch (e) { } }, 1200);

  /* ===================================================================
     5. 사진 모드: UI 숨김 · 화면만
     =================================================================== */
  const PHOTO = { on: false, tm: 0 };
  function photoBar() {
    let el = $$('photobar'); if (!el) { el = document.createElement('div'); el.id = 'photobar'; document.body.appendChild(el); }
    el.innerHTML = `<span class="pbh">${I('image')}사진 모드 · 화면을 움직여 구도를 잡아요</span>${(typeof NATIVE === 'undefined' || !NATIVE) && !/Android/i.test(navigator.userAgent) ? `<button class="btn gold sm" id="pbsave">${I('download')}저장</button>` : ''}<button class="btn gray sm" id="pbx">${I('x')}나가기</button>`;
    const s = $$('pbsave'); if (s) s.onclick = e => { e.stopPropagation(); photoSave(); };
    $$('pbx').onclick = e => { e.stopPropagation(); photoMode(false); };
    return el;
  }
  function photoShowBar() { const el = $$('photobar'); if (!el) return; el.classList.add('on'); clearTimeout(PHOTO.tm); PHOTO.tm = setTimeout(() => el.classList.remove('on'), 2600); }
  function photoMode(on) {
    PHOTO.on = on; document.body.classList.toggle('photo', on);
    if (on) { if (modal) closeModal(); photoBar(); photoShowBar(); }
    else { const el = $$('photobar'); if (el) el.classList.remove('on'); }
  }
  function photoSave() {
    try {
      const el = $$('photobar'); if (el) el.classList.remove('on');
      const url = cv.toDataURL('image/png'), a = document.createElement('a'); a.href = url; a.download = `mallang-farm-${G.day}일차.png`; document.body.appendChild(a); a.click(); a.remove();
      $$('flash') && ($$('flash').style.opacity = '.7', setTimeout(() => $$('flash').style.opacity = '', 120)); beep(1200, .05, 'square', .03);
    } catch (e) { console.error(e); }
  }
  addEventListener('keydown', e => {
    if (TITLE || DLG || e.repeat || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
    if (e.key === 'h' || e.key === 'H') { if (PHOTO.on) photoMode(false); else if (!modal) photoMode(true); }
    else if (e.key === 'Escape' && PHOTO.on) { e.stopImmediatePropagation(); photoMode(false); }
  }, true);

  /* ===================================================================
     연결: 창 · HUD · 월드 탭 · 그리기
     =================================================================== */
  {
    const _om = openModal;
    openModal = function (m, arg) {
      if (m === 'missions' && arg === 'week') { misTab = 'week'; arg = null; }
      else if (m === 'missions' && modal !== 'missions') misTab = misTab === 'week' && wkReady() + wkPickable() ? 'week' : 'goal';
      if (m === 'mailsort' && (!MS || MS.ph === 'end' || MS.ph === 'play' || MS.ph === 'count')) msNew();
      const r = _om.apply(this, arguments.length ? [m, arg] : arguments);
      if (m === 'mailsort' || m === 'missions' && misTab === 'week') $$('modal').classList.add('wide');
      return r;
    };
  }
  {
    const _rm = renderModal;
    renderModal = function () {
      if (modal === 'mailsort') {
        mver = VER; if ($$('mscv') && MS) return;
        $$('wtitle').innerHTML = I('mailbox') + '우편 분류'; $$('wbody').innerHTML = msHTML(); if (!MS) msNew(); msBind(); msOv(MS.ph === 'end' ? 'res' : MS.ph === 'intro' ? 'intro' : '');
        if (!msLoopOn) { msLoopOn = true; msLoop.last = 0; requestAnimationFrame(msLoop); } return;
      }
      if (modal === 'bugcatch') {
        mver = VER; if (!BC) { closeModal(); return; } if ($$('bccv')) return;
        $$('wtitle').innerHTML = I('bug') + '곤충 채집'; $$('wbody').innerHTML = bcHTML(); bcUI();
        const act = e => { e.preventDefault(); bcAct(); bcUI(); }; $$('bcbtn').onclick = act; $$('bccv').onpointerdown = act;
        if (!bcLoopOn) { bcLoopOn = true; bcLoop.last = 0; requestAnimationFrame(bcLoop); } return;
      }
      if (modal === 'missions' && misTab === 'week') {
        mver = VER; const B = $$('wbody'); $$('wtitle').innerHTML = I('calendar-check') + '주간 보드';
        const n = claimables().length;
        B.innerHTML = misSw() + (n ? `<div class="bnote caline">${I('gift')}<span>받을 보상 <b>${n}</b>개가 기다려요</span><span class="sp"></span><button class="btn gold sm" id="caall">${I('gift')}모두 받기</button></div>` : '') + wkHTML();
        misBindSw(B);
        B.querySelectorAll('[data-wc]').forEach(b => b.onclick = () => { wkClaim(+b.dataset.wc); renderModal(); });
        B.querySelectorAll('[data-wp]').forEach(b => b.onclick = () => { const [i, o] = b.dataset.wp.split(':').map(Number); wkPick(i, o); renderModal(); });
        B.querySelectorAll('[data-wg]').forEach(b => b.onclick = () => msOpen());
        const ca = $$('caall'); if (ca) ca.onclick = () => collectEverything();
        return;
      }
      const r = _rm.apply(this, arguments);
      try {
        const B = $$('wbody');
        if (modal === 'missions') {
          const n = claimables().length;
          B.insertAdjacentHTML('afterbegin', misSw() + (n ? `<div class="bnote caline">${I('gift')}<span>받을 보상 <b>${n}</b>개가 기다려요</span><span class="sp"></span><button class="btn gold sm" id="caall">${I('gift')}모두 받기</button></div>` : ''));
          misBindSw(B); const ca = $$('caall'); if (ca) ca.onclick = () => collectEverything();
          $$('modal').classList.add('wide');
        }
        if (modal === 'story' && G.lv >= 2) {
          const F = fSt(), left = msLeft();
          B.insertAdjacentHTML('afterbegin', `<div class="msent"><div class="msei"><img src="${thumbOfPx('mg:box:0:1', 96, .95)}" alt=""></div><div class="mseb"><b>우편 분류 놀이</b><small>${left ? `오늘 보상 ${left}/${MS_FREE}판 남음` : '오늘 보상 끝 · 재미로 한 판'}${F.ms.best ? ` · 최고 ${fmt(F.ms.best)}점` : ''}</small></div><button class="btn gold sm" id="msopen">${I('play')}하기</button></div>`);
          $$('msopen').onclick = () => msOpen();
        }
      } catch (e) { console.error(e); }
      return r;
    };
  }
  /* HUD: 목표 카드에 주간 칩 · 받을 게 둘 이상이면 「모두 받기」 */
  {
    const _rq = renderQuests;
    renderQuests = function () {
      const r = _rq.apply(this, arguments);
      try {
        if (TITLE) return r;
        const gc = $$('goalc');
        if (gc) {
          const gh = gc.querySelector('.gh'), W = wkSt(), d = wkReady() + wkPickable();
          if (gh && !gh.querySelector('.gwk')) {
            gh.insertAdjacentHTML('beforeend', `<span class="gd gwk${d ? ' on' : ''}" title="주간 보드">${I('calendar-check')}주간 ${wkPts(W)}</span>`);
            gh.querySelector('.gwk').onclick = e => { e.stopPropagation(); openModal('missions', 'week'); };
          }
        }
        const n = claimables().length, box = $$('quests');
        let el = $$('funall');
        if (n >= 2 && box) {
          if (!el) { el = document.createElement('div'); el.id = 'funall'; el.className = 'qh wood'; }
          el.innerHTML = `${I('gift')}<span>모두 받기</span><b>${n}</b>`; el.onclick = e => { e.stopPropagation(); collectEverything(); };
          const after = gc || null; if (after && after.nextSibling !== el) after.insertAdjacentElement('afterend', el); else if (!after && el.parentNode !== box) box.insertAdjacentElement('afterbegin', el);
        } else if (el) el.remove();
      } catch (e) { console.error(e); }
      return r;
    };
  }
  /* 월드 탭: 반짝 곤충 → 잡기 · 사진 모드에선 바만 다시 보이기 · 게시판/별관은 사연(우편 분류 입구) */
  {
    const _ot = onTap;
    onTap = function (sx, sy) {
      if (PHOTO.on) { photoShowBar(); return; }
      if (!(typeof DECO_M !== 'undefined' && DECO_M.on) && !DLG && bugTapAt(sx, sy)) return;
      return _ot.apply(this, arguments);
    };
  }
  {
    const _dr = draw;
    draw = function (t) { const r = _dr.apply(this, arguments); try { bugWorldTick(); bugWorldDraw(t); } catch (e) { console.error(e); } return r; };
  }
  /* 설정 창: 사진 모드 버튼 */
  {
    const _rm2 = renderModal;
    renderModal = function () {
      const r = _rm2.apply(this, arguments);
      if (modal === 'settings' && !TITLE) try {
        const fs = $$('fs'), row = fs && fs.closest('.lrow');
        if (row && !$$('photo')) { row.insertAdjacentHTML('afterend', `<div class="lrow"><span>${I('image')}사진 모드</span><button class="btn gray sm" id="photo">UI 숨기기 <kbd style="margin:0 0 0 4px">H</kbd></button></div>`); $$('photo').onclick = () => { closeModal(); PAUSED = false; photoMode(true); }; }
      } catch (e) { console.error(e); }
      return r;
    };
  }
  fSt();

  /* 테스트 · 디버그용 */
  window.FUN = {
    st: fSt, BUGS, BGRP, ms: () => MS, msOpen, msStart, msSend, msEnd, msTick, msActive, bc: () => BC, bcOpen, bcAct, bugSpawn, wb: () => WB, setWB: v => { WB = v; },
    bugSell, bugDonate, bugGrpClaim, wkSt, wkClaim, wkPick, wkP, wkPts, claimables, collectEverything, photoMode, misTab: v => { misTab = v; }
  };
})();
