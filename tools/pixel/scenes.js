/* ===================================================================
   v6 장면: 타이틀 화면 · 낚시 미니게임을 픽셀 아트로
   - 저해상도 버퍼에 그린 뒤 정수배로 확대 (imageSmoothing 끔)
   - drawTitle / fishDraw 만 교체. 게임 상태(FS)는 읽기만 함
   =================================================================== */
(function () {
  const HX = c => PAL[c] || c;
  const rgb = h => { h = HX(h); return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  const mix = (a, b, f) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join(''); };
  const R = (g, x, y, w, h, c) => { if (w <= 0 || h <= 0) return; g.fillStyle = HX(c); g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const spr = (g, n, x, y, flip) => {
    const s = typeof n === 'string' ? pxS(n) : n; if (!s) return;
    const X = Math.round(x), Y = Math.round(y);
    if (flip === -1) { g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(s.c, -s.pax, -s.pay); g.restore(); }
    else g.drawImage(s.c, X - s.pax, Y - s.pay);
  };
  const pline = (g, x0, y0, x1, y1, c) => {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = HX(c);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 2000; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  /* 띠 모양 그러데이션 (그러데이션 없이 색 띠 + 경계 1줄 디더) */
  const bands = (g, x, y, w, h, cols, pw) => {
    const n = cols.length; let prev = y;
    for (let i = 0; i < n; i++) {
      const e = y + Math.round(h * Math.pow((i + 1) / n, pw || 1));
      R(g, x, prev, w, e - prev, cols[i]);
      if (i > 0) { g.fillStyle = HX(cols[i - 1]); for (let xx = x + (prev & 1); xx < x + w; xx += 2) g.fillRect(xx, prev, 1, 1); }
      prev = e;
    }
  };
  const sKey = () => { try { const s = seasK(); return ['sp', 'su', 'au', 'wi'].includes(s) ? s : 'su'; } catch (e) { return 'su'; } };
  const grassR = sk => (typeof GRASS !== 'undefined' && GRASS[sk]) || ['#2F6B3C', '#4C8C42', '#6CAA4A', '#93C85A'];
  const mkBuf = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d') }; };
  const fit = (b, w, h) => { if (b.c.width !== w || b.c.height !== h) { b.c.width = w; b.c.height = h; } b.g.imageSmoothingEnabled = false; b.g.setTransform(1, 0, 0, 1, 0, 0); b.g.globalAlpha = 1; b.g.globalCompositeOperation = 'source-over'; return b.g; };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  /* 스프라이트 전체를 안개색 쪽으로 (먼 풍경) */
  const hazeP = (p, hex, f) => {
    if (!f) return; const [hr, hg, hb] = rgb(hex);
    for (let i = 0; i < p.B.length; i++) {
      const v = p.B[i]; if (!v) continue;
      const a = v >>> 24, r = v & 255, gg = (v >>> 8) & 255, b = (v >>> 16) & 255;
      const R2 = Math.round(r + (hr - r) * f), G2 = Math.round(gg + (hg - gg) * f), B2 = Math.round(b + (hb - b) * f);
      p.B[i] = ((a << 24) | (B2 << 16) | (G2 << 8) | R2) >>> 0;
    }
  };

  /* ================= 스프라이트 ================= */
  /* 구름 */
  const CLD = [
    [48, 17, [[11, 11, 6], [21, 8, 7.5], [32, 9, 6.5], [40, 12, 4.5], [5, 13, 4]]],
    [34, 13, [[8, 9, 5], [16, 6, 6], [25, 8, 5]]],
    [66, 19, [[10, 14, 6], [22, 10, 8.5], [36, 9, 8], [48, 12, 6.5], [58, 15, 4.5]]],
    [24, 11, [[7, 8, 4], [13, 6, 4.5], [18, 8, 3.5]]],
  ];
  CLD.forEach(([w, h, bl], i) => pxDef('scn:cloud:' + i, w, h, 0, h - 1, p => {
    const fy = h - 3;
    for (const [x, y, r] of bl) p.oval(x, y, r, r * .85, 'W');
    for (let y = fy + 1; y < h; y++) for (let x = 0; x < w; x++) p.clear(x, y);
    const sh = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!p.get(x, y)) continue; if (y >= fy - 1 || !p.get(x + 1, y + 2) || !p.get(x, y + 3)) sh.push([x, y]); }
    for (const [x, y] of sh) p.px(x, y, 'c5');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.get(x, y) && y >= fy) p.px(x, y, '#C4D8F4');
    p.outline('#A9C8EE');
  }));
  /* 해 */
  pxDef('scn:sun', 37, 37, 18, 18, p => {
    for (let y = 0; y < 37; y++) for (let x = 0; x < 37; x++) { const d = Math.hypot(x + .5 - 18.5, y + .5 - 18.5); if (d < 17.5 && d > 15.5 && ((x + y) & 1) === 0) p.px(x, y, '#FFF3C4'); else if (d <= 15.5 && d > 12) p.px(x, y, d > 14 ? '#E9F4D8' : '#FFF3C4'); }
    p.disc(18.5, 18.5, 11.5, 'y3'); p.disc(18, 18, 10.8, 'y4'); p.disc(16.5, 16.5, 7, 'y5'); p.disc(14.5, 14.5, 2.6, 'y6');
  });
  /* 달 */
  pxDef('scn:moon', 13, 13, 6, 6, p => { p.disc(6.5, 6.5, 5.5, 'y5'); p.disc(6, 6, 4.5, 'y6'); p.px(8, 5, 'y4'); p.px(4, 8, 'y4'); p.px(5, 8, 'y4'); p.px(8, 9, 'y4'); });
  /* 새 (2프레임) */
  pxDef('scn:bird:0', 7, 4, 3, 2, p => p.map(['o.....o', '.o...o.', '..o.o..', '...o...'], { o: 's1' }));
  pxDef('scn:bird:1', 7, 4, 3, 2, p => p.map(['.......', '.......', 'ooo.ooo', '...o...'], { o: 's1' }));
  /* 찌 */
  pxDef('scn:bob', 7, 8, 3, 6, p => p.map([
    '...Y...',
    '..oYo..',
    '.oRrro.',
    'oRrrr1o',
    'oWWWWso',
    '.oWWso.',
    '..ooo..',
    '.......'], { Y: 'y4', o: 'o', R: 'r4', r: 'r3', 1: 'r1', W: 'W', s: 's4' }));
  /* 느낌표 */
  pxDef('scn:bang', 5, 11, 2, 10, p => p.map([
    '.ooo.',
    'o5y3o',
    'o5y3o',
    'o5y3o',
    'o5y3o',
    '.oy3o',
    '.o3o.',
    '..o..',
    '.ooo.',
    'o5y3o',
    '.ooo.'], { o: 'o', 5: 'y6', y: 'y4', 3: 'y2' }));
  /* 게이지 화살표 */
  pxDef('scn:arw', 9, 6, 4, 5, p => p.map([
    'ooooooooo',
    'o44rrrr1o',
    '.o4rrr1o.',
    '..o4r1o..',
    '...o1o...',
    '....o....'], { o: 'o', 4: 'r4', r: 'r3', 1: 'r1' }));
  /* 성공 구슬 · 실수 X */
  const DOT = ['..ooo..', '.o6yyo.', 'o6yyy3o', 'oyyyy3o', 'oyyy33o', '.o333o.', '..ooo..'];
  pxDef('scn:dot:1', 7, 7, 3, 3, p => p.map(DOT, { o: 'o', 6: 'y6', y: 'y4', 3: 'y2' }));
  pxDef('scn:dot:0', 7, 7, 3, 3, p => p.map(DOT, { o: 'o', 6: 'd3', y: 'd5', 3: 'd6' }));
  const XM = ['oo...oo', 'o4o.o3o', '.o4o3o.', '..o3o..', '.o3o1o.', 'o3o.o1o', 'oo...oo'];
  pxDef('scn:x:1', 7, 7, 3, 3, p => p.map(XM, { o: 'o', 4: 'r4', 3: 'r3', 1: 'r1' }));
  pxDef('scn:x:0', 7, 7, 3, 3, p => p.map(XM, { o: '#2B1D2466', 4: '#FFFFFF55', 3: '#FFFFFF55', 1: '#FFFFFF55' }));
  /* 반짝 (4방향 별) */
  pxDef('scn:tw:0', 5, 5, 2, 2, p => p.map(['..W..', '..W..', 'WWWWW', '..W..', '..W..'], { W: 'y6' }));
  pxDef('scn:tw:1', 3, 3, 1, 1, p => p.map(['.W.', 'WWW', '.W.'], { W: 'y6' }));

  /* 먼 마을 미니어처 */
  const HAZE = '#CFE7F4';
  const roof = (p, cx, y0, rh, hi, lo, eave) => { for (let j = 0; j < rh; j++) for (let x = cx - j - 1; x <= cx + j + 1; x++) p.px(x, y0 + j, x <= cx ? hi : lo); for (let x = cx - rh - 1; x <= cx + rh + 1; x++) p.px(x, y0 + rh, eave); };
  const MINI = {
    0: [15, 13, 7, 12, p => { roof(p, 7, 1, 5, 'r3', 'r2', 'r1'); p.rect(2, 7, 11, 5, 'd6'); p.vl(12, 7, 5, 'd5'); p.rect(6, 9, 2, 3, 'w1'); p.px(3, 8, 'c2'); p.px(4, 8, 'c2'); p.px(10, 8, 'c2'); p.px(9, 8, 'c2'); p.rect(10, 1, 2, 3, 's2'); p.outline('o2'); }],
    1: [15, 13, 7, 12, p => { roof(p, 7, 1, 5, 'c3', 'c2', 'c1'); p.rect(2, 7, 11, 5, 'd5'); p.vl(12, 7, 5, 'd4'); p.rect(7, 9, 2, 3, 'w1'); p.px(3, 8, 'y4'); p.px(4, 8, 'y4'); p.outline('o2'); }],
    2: [11, 20, 5, 19, p => { roof(p, 5, 1, 4, 'r3', 'r2', 'r1'); p.vl(5, 0, 2, 'w1'); p.px(6, 0, 'r3'); p.rect(2, 6, 7, 13, 's5'); p.vl(8, 6, 13, 's4'); p.disc(5.5, 9.5, 1.6, 'y5'); p.px(5, 9, 'w1'); p.rect(4, 15, 3, 4, 'w2'); p.outline('o2'); }],
    3: [17, 13, 8, 12, p => { for (let j = 0; j < 4; j++) p.hl(4 - j, 1 + j, 9 + j * 2, j < 2 ? 's3' : 's2'); p.hl(0, 5, 17, 's1'); p.rect(1, 6, 15, 6, 'r2'); p.vl(15, 6, 6, 'r1'); p.rect(6, 7, 5, 5, 'W'); p.line(6, 7, 10, 11, 'r2'); p.line(10, 7, 6, 11, 'r2'); p.outline('o2'); }],
    4: [17, 20, 8, 19, p => { for (let j = 0; j < 12; j++) { const hw = 2 + (j >> 2); p.hl(8 - hw, 7 + j, hw * 2 + 1, j > 9 ? 'd5' : 'd6'); p.px(8 + hw, 7 + j, 'd5'); } p.rect(6, 5, 5, 2, 'w2'); p.rect(7, 15, 3, 4, 'w1'); p.line(2, 0, 14, 10, 'w3'); p.line(14, 0, 2, 10, 'w3'); p.px(8, 5, 'w0'); p.outline('o2'); }],
  };
  for (const k in MINI) { const [w, h, ax, ay, fn] = MINI[k]; for (const hz of [0, 3]) pxDef(`scn:mh:${k}:${hz}`, w, h, ax, ay, p => { fn(p); hazeP(p, HAZE, hz / 10); }); }
  /* 작은 나무 (계절 · 안개) */
  const MTC = { sp: [['g1', 'g3', 'g4', 'g5'], ['p1', 'p2', 'p3', 'p4']], su: [['g0', 'g2', 'g3', 'g4'], ['g1', 'g2', 'g4', 'g5']], au: [['y0', 'y1', 'y2', 'y3'], ['r0', 'r1', 'r2', 'r3']], wi: [['s1', 's3', 's4', 's6'], ['s1', 's2', 's5', 's6']] };
  const mtree = (sk, v, hz) => {
    const n = `scn:mt:${sk}:${v}:${hz}`;
    if (!pxHas(n)) {
      if (v < 2) pxDef(n, 11, 13, 5, 12, p => { const C = MTC[sk][v]; p.rect(5, 8, 1, 4, 'w1'); p.oval(5.5, 5.5, 4.3, 4.2, C[1]); p.oval(5, 4.8, 3.4, 3.2, C[2]); p.oval(4.2, 3.6, 1.8, 1.4, C[3]); p.outline(C[0]); hazeP(p, HAZE, hz / 10); });
      else pxDef(n, 9, 15, 4, 14, p => { const C = sk === 'wi' ? ['g0', 'g1', 's4', 's6'] : ['g0', 'g1', 'g2', 'g3']; p.rect(4, 11, 1, 3, 'w1'); for (let j = 0; j < 3; j++) { const y = 2 + j * 3; p.oval(4.5, y + 2, 1.6 + j * .9, 2.2, C[1]); p.px(3 - j, y + 2, C[2]); p.px(3, y + 1, C[3]); } p.px(4, 1, C[1]); p.outline(C[0]); hazeP(p, HAZE, hz / 10); });
    }
    return n;
  };

  /* ================= 타이틀 ================= */
  const TB = { out: mkBuf(), sky: mkBuf(), mtn: mkBuf(), hA: mkBuf(), hB: mkBuf(), near: mkBuf(), fore: mkBuf() };
  let TKEY = '', TL = null;
  const M = 16; /* 시차 흔들림 여유 */

  /* 언덕 한 겹: 열마다 높이, 윗면 밝게 · 왼쪽 경사 밝게 · 오른쪽 경사 어둡게 · 아래쪽 어둡게 */
  function hillLayer(g, cw, bh, top, C, td) {
    const T = x => Math.round(top(x - M));
    for (let x = 0; x < cw; x++) {
      const y = T(x), yl = T(x - 1), yr = T(x + 1);
      R(g, x, y, 1, bh - y, C.body);
      if (C.tex && td) { const y2 = y + td; if (((x + y2) & 1) === 0) R(g, x, y2, 1, 1, C.tex); R(g, x, y2 + 1, 1, bh, C.tex); }
      R(g, x, y, 1, 1, C.hi);
      if (yl > y + 1) R(g, x, y, 1, yl - y, C.hi);
      if (yr > y + 1) R(g, x, y + 1, 1, yr - y - 1, C.dk);
    }
    return T;
  }

  function titleBuild(bw, bh, sk) {
    const GR = grassR(sk), cw = bw + 2 * M, rnd = seeded(4242), win = sk === 'wi';
    const L = { bw, bh, sk };
    /* 하늘 · 해 */
    let g = fit(TB.sky, bw, bh);
    const hz = Math.round(bh * .62);
    bands(g, 0, 0, bw, hz, ['#4F9BE2', '#5FA9E9', '#71B7EE', '#86C5F2', '#9DD2F5', '#B5DEF7', '#CBE8F8', '#DDF1F9'], .72);
    R(g, 0, hz, bw, bh - hz, '#DDF1F9');
    L.sun = [Math.round(bw * (bw < 260 ? .76 : .82)), Math.round(Math.min(bh * .15, 40))];
    spr(g, 'scn:sun', L.sun[0], L.sun[1]);
    /* 먼 산 */
    g = fit(TB.mtn, bw, bh);
    const pk = []; for (let x = -40; x < bw + 60; x += 26 + rnd() * 34) pk.push([x, bh * (.455 + rnd() * .07), .45 + rnd() * .35]);
    const mtop = x => { let y = bh * .64; for (const [px, py, sl] of pk) y = Math.min(y, py + Math.abs(x - px) * sl + Math.sin(x * .3) * .6); return y; };
    const MC = { body: '#A3C8E6', hi: '#BBD8EE', dk: '#91B7D8', tex: '#B2D3EC' };
    for (let x = 0; x < bw; x++) {
      const y = Math.round(mtop(x)), yl = Math.round(mtop(x - 1)), yr = Math.round(mtop(x + 1));
      R(g, x, y, 1, bh - y, MC.body);
      if (yl > y) R(g, x, y, 1, yl - y + 1, MC.hi); if (yr > y + 1) R(g, x, y + 1, 1, yr - y - 1, MC.dk);
      if (y < bh * .505) { R(g, x, y, 1, Math.round(bh * .505 - y), yl > y || x === 0 ? '#F2F7FB' : '#D7E6F2'); }
      const yb = Math.round(bh * .585); if (((x + yb) & 1) === 0) R(g, x, yb, 1, 1, MC.tex); R(g, x, yb + 1, 1, bh, MC.tex);
    }
    /* 언덕 A (먼 마을) */
    g = fit(TB.hA, cw, bh);
    const topA = x => bh * .595 - Math.sin(x * .021 + .6) * bh * .022 - Math.sin(x * .057 + 2) * bh * .008;
    const CA = { body: mix(GR[2], HAZE, .5), hi: mix(GR[3], HAZE, .42), dk: mix(GR[1], HAZE, .5), tex: mix(GR[1], HAZE, .45) };
    const TA = hillLayer(g, cw, bh, topA, CA, 9);
    const mini = (n, x) => spr(g, n, x + M, TA(x + M) + 2);
    const narrow = bw < 260, cl = narrow ? [[bw * .16, 0], [bw * .84, 1]] : [[bw * .2, 0], [bw * .79, 1]];
    for (const [cx, v] of cl) {
      const set = v ? [[-13, 'mh:2'], [-2, 'mt:0'], [6, 'mh:1'], [19, 'mh:4'], [-22, 'mt:2'], [28, 'mt:1']] : [[-18, 'mh:0'], [-7, 'mt:2'], [2, 'mh:3'], [14, 'mt:0'], [21, 'mh:1'], [-27, 'mt:1']];
      for (const [dx, k] of set) { const [a, b] = k.split(':'); mini(a === 'mh' ? `scn:mh:${b}:3` : mtree(sk, +b, 3), Math.round(cx + dx)); }
    }
    for (let x = -M + 4; x < bw + M; x += 7 + Math.round(rnd() * 12)) { if (cl.some(([cx]) => Math.abs(x - cx) < 36)) continue; if (rnd() < .45) mini(mtree(sk, (rnd() * 3) | 0, 3), x); }
    /* 언덕 B (밭 · 나무) */
    g = fit(TB.hB, cw, bh);
    const topB = x => bh * .675 - Math.sin(x * .016 + 2.2) * bh * .03 - Math.sin(x * .049) * bh * .01;
    const CB = { body: mix(GR[2], HAZE, .2), hi: mix(GR[3], HAZE, .14), dk: mix(GR[1], HAZE, .22), tex: mix(GR[1], HAZE, .2) };
    const TBf = hillLayer(g, cw, bh, topB, CB, 12);
    for (let x = 6; x < cw - 20; x += 30 + Math.round(rnd() * 26)) {
      const w = 14 + Math.round(rnd() * 12), y = TBf(x + (w >> 1)) + 3, h = 5 + Math.round(rnd() * 2), plow = rnd() < .4;
      const A = win ? ['#E6ECF3', '#C9D3DF'] : plow ? ['d4', 'd3'] : [mix(GR[3], '#F4F0A0', .25), GR[1]];
      for (let j = 0; j < h; j++) { const sk2 = j - Math.round(j * .4); R(g, x + sk2, y + j, w, 1, A[j & 1]); }
      R(g, x - 1, y - 1, w + 2, 1, CB.dk);
    }
    for (let x = 4; x < cw; x += 9 + Math.round(rnd() * 16)) if (rnd() < .55) spr(g, mtree(sk, (rnd() * 3) | 0, 0), x, TBf(x) + 3);
    /* 가까운 들판 */
    g = fit(TB.near, cw, bh);
    const Yg = Math.round(bh * .785);
    const topN = x => Yg + Math.sin(x * .031) * 1.4 + Math.sin(x * .011 + 1) * 2;
    hillLayer(g, cw, bh, topN, { body: GR[2], hi: GR[3], dk: GR[1] }, 0);
    for (let i = 0; i < cw * bh / 160; i++) { const x = (rnd() * cw) | 0, y = Math.round(topN(x - M) + 3 + rnd() * (bh - Yg)); R(g, x, y, 1, 1, rnd() < .6 ? GR[1] : GR[3]); }
    if (!win) for (let i = 0; i < cw * (L.p0w = Math.max(1, (bh * .885 - Yg - 6) / 14)) / 14; i++) { const x = rnd() * cw, y = Yg + 5 + rnd() * (bh * .885 - Yg - 8); if (rnd() < .55) spr(g, 'tuft:' + ((rnd() * 4) | 0), x, y); else for (let k = 0, c = (rnd() * 8) | 0; k < 3; k++) spr(g, 'flower:' + c, x + (rnd() - .5) * 8, y + (rnd() - .5) * 3); }
    /* 앞길 · 앞 풀밭 */
    g = fit(TB.fore, cw, bh);
    const p0 = Math.round(bh * .885), p1 = Math.round(bh * .968);
    const DT = win ? ['#8E8A88', '#A9A39E', '#C2BBB4', '#D8D2CA'] : ['d3', 'd4', 'd5', 'd6'];
    for (let x = 0; x < cw; x++) {
      const a = p0 + Math.round(Math.sin(x * .05) * .8), b = p1 + Math.round(Math.sin(x * .04 + 1) * .8);
      R(g, x, a - 1, 1, 1, GR[1]); R(g, x, a, 1, 1, DT[1]); R(g, x, a + 1, 1, b - a - 1, DT[2]); R(g, x, b, 1, 1, DT[1]); R(g, x, b + 1, 1, bh, GR[2]); R(g, x, b + 1, 1, 1, GR[3]);
    }
    for (let i = 0; i < cw / 5; i++) { const x = (rnd() * cw) | 0, y = p0 + 2 + ((rnd() * (p1 - p0 - 3)) | 0); R(g, x, y, rnd() < .5 ? 2 : 1, 1, rnd() < .5 ? DT[3] : DT[0]); }
    if (!win) for (let i = 0; i < cw / 12; i++) { const x = rnd() * cw, y = p1 + 4 + rnd() * (bh - p1); spr(g, rnd() < .6 ? 'tuft:' + ((rnd() * 4) | 0) : 'flower:' + ((rnd() * 8) | 0), x, y); }
    /* 가까운 물체 */
    const O = [];
    if (narrow) {
      O.push(['b:home', 22, Yg + 9], ['MILL', bw - 15, Yg + 9], ['bush:0:' + sk, 50, Yg + 15], ['tree:pine:0:' + sk, -6, Yg + 6]);
      if (bw > 150) O.push(['tree:oak:1:' + sk, Math.round(bw * .52), Yg + 4], ['bush:1:' + sk, Math.round(bw * .66), Yg + 14]);
    } else {
      O.push(['tree:pine:0:' + sk, 8, Yg + 5], ['b:home', 52, Yg + 9], ['tree:oak:1:' + sk, 112, Yg + 7], ['bush:0:' + sk, 24, Yg + 16]);
      O.push(['MILL', bw - 62, Yg + 9], ['tree:fruit:' + sk, bw - 112, Yg + 6], ['tree:pine:1:' + sk, bw - 12, Yg + 6], ['bush:1:' + sk, bw - 92, Yg + 16], ['deco:hay', bw - 26, Yg + 16]);
      if (bw > 460) O.push(['tree:oak:0:' + sk, 152, Yg + 4], ['tree:oak:2:' + sk, bw - 150, Yg + 4], ['bush:2:' + sk, 140, Yg + 15]);
    }
    O.sort((a, b) => a[2] - b[2]);
    Object.assign(L, { O, Yg, p0, p1, py: Math.round((p0 + p1) / 2 + 3) });
    /* 구름 · 새 · 반짝 */
    const cr = seeded(77);
    L.clouds = []; for (let i = 0; i < Math.max(4, Math.round(bw * bh / 15000)); i++) L.clouds.push({ k: (cr() * 4) | 0, x: cr() * (bw + 80), y: Math.round(bh * (.07 + cr() * .3)), sp: 1.2 + cr() * 2.6 });
    L.clouds.sort((a, b) => a.sp - b.sp);
    L.tw = []; for (let i = 0; i < 10; i++) L.tw.push([Math.round(cr() * bw), Math.round(cr() * bh * .42), cr() * 6]);
    return L;
  }

  const TPREV = drawTitle;
  drawTitle = function (t) {
    try {
      const c = document.getElementById('tcv'); if (!c) return;
      const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
      if (c.style.imageRendering !== 'pixelated') c.style.imageRendering = 'pixelated';
      const k = Math.max(2, Math.round(Math.min(c.height / 225, c.width / 200))), bw = Math.ceil(c.width / k), bh = Math.ceil(c.height / k), sk = sKey();
      const key = bw + 'x' + bh + sk;
      if (key !== TKEY) { TL = titleBuild(bw, bh, sk); TKEY = key; }
      const L = TL, g = fit(TB.out, bw, bh);
      /* 하늘 */
      g.drawImage(TB.sky.c, 0, 0);
      const [sx, sy] = L.sun;
      for (let i = 0; i < 12; i++) { const a = t * .12 + i * Math.PI / 6, r0 = 21 + (i & 1) * 2, r1 = r0 + 3 + (i & 1) * 2; pline(g, sx + Math.cos(a) * r0, sy + Math.sin(a) * r0, sx + Math.cos(a) * r1, sy + Math.sin(a) * r1, '#FFF3C4'); }
      for (const [x, y, ph] of L.tw) { const v = Math.sin(t * 1.7 + ph * 3); if (v > .6) spr(g, v > .9 ? 'scn:tw:0' : 'scn:tw:1', x, y); }
      const cloud = cl => { const s = pxS('scn:cloud:' + cl.k), span = bw + s.pw + 20; spr(g, s, ((cl.x + t * cl.sp) % span) - s.pw - 10 + 10, cl.y); };
      const nc = L.clouds.length;
      L.clouds.slice(0, nc >> 1).forEach(cloud);
      /* 하늘 우편 기구 */
      { const span = bw + 80, x = ((t * 2.2 + bw * .12) % span) - 40, y = Math.round(bh * .33 + Math.sin(t * .9) * 2.2); spr(g, 'b:balloon:bal', x, y); }
      L.clouds.slice(nc >> 1).forEach(cloud);
      /* 새 */
      for (let i = 0; i < 3; i++) { const span = bw + 40, x = ((t * (6 + i) + i * 37 + bw * .4) % span) - 20, y = Math.round(bh * (.2 + i * .04) + Math.sin(t * 1.3 + i) * 3); spr(g, 'scn:bird:' + (((t * 5 + i * .4) | 0) % 2), x, y + (i === 1 ? 4 : 0)); }
      /* 산 · 언덕 (시차) */
      const s = Math.sin(t * .11) * 11;
      g.drawImage(TB.mtn.c, 0, 0);
      g.drawImage(TB.hA.c, -M + Math.round(s * .25), 0);
      g.drawImage(TB.hB.c, -M + Math.round(s * .5), 0);
      const oN = Math.round(s * .8), oF = Math.round(s);
      g.drawImage(TB.near.c, -M + oN, 0);
      for (const [n, x, y] of L.O) spr(g, n === 'MILL' ? 'b:mill:' + (((t * 3) | 0) % 4) : n, x + oN, y);
      /* 나비 */
      for (let i = 0; i < 2; i++) { const bx = (i ? bw * .74 : bw * .27) + Math.sin(t * .6 + i * 2) * 22 + oN, by = L.Yg + 6 + Math.sin(t * 1.7 + i) * 5 - Math.abs(Math.sin(t * 3 + i)) * 4; spr(g, 'butterfly:' + (((t * 9) | 0) % 2), bx, by); }
      g.drawImage(TB.fore.c, -M + oF, 0);
      /* 로봇 행진 (기존 타이밍: t*38 화면px ≈ 아트 9.5px/s, 깡충 sin(t*6)) */
      const n = ORDER.length, gap = 27, loopW = Math.max(n * gap, bw + 2 * gap);
      for (let i = 0; i < n; i++) {
        const key2 = ORDER[i], ph = i * 1.3, x = ((t * 9.5 + i * gap) % loopW) - gap + 10;
        if (x < -20 || x > bw + 20) continue;
        const hop = i % 3 === 0 ? Math.round(Math.abs(Math.sin(t * 6 + ph)) * 3) : 0, fl = key2 === 'd' ? 3 + Math.round(Math.sin(t * 3) * 1.4) : 0;
        let fr = hop ? (Math.abs(Math.sin(t * 6 + ph)) > .5 ? 'i1' : 'i0') : 'w' + (((t * 8 + i) | 0) % 4);
        let nm = 'bot:' + key2 + ':' + fr; if (!pxHas(nm)) nm = 'bot:' + key2 + ':i0';
        if (!pxHas(nm)) continue;
        if (hop || fl) { g.fillStyle = 'rgba(26,20,32,.22)'; g.fillRect(Math.round(x) - 6, L.py, 12, 1); g.fillRect(Math.round(x) - 4, L.py + 1, 8, 1); }
        spr(g, nm, x, L.py - hop - fl);
      }
      /* 화면으로 */
      const o = c.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false;
      o.drawImage(TB.out.c, 0, 0, bw * k, bh * k);
    } catch (e) { console.warn('drawTitle px', e); drawTitle = TPREV; }
  };

  /* ================= 낚시 ================= */
  const FB = { out: mkBuf(), bg: mkBuf() };
  let FKEY = '', FL = null;
  const WATER = {
    pond: ['#7DD4C9', '#6CC7BD', '#5BB8AF', '#4CA8A1', '#409993', '#368A86'],
    river: ['#6DBEEB', '#5BACE0', '#4D9BD3', '#428BC4', '#3A7DB6', '#3370A8'],
    sea: ['#8EE0D4', '#6FD0CB', '#4DB3CC', '#3893C4', '#2D77B2', '#285FA0'],
  };
  function fishBuild(u, v, river, sk, sea) {
    const GR = sea ? (sk === 'wi' ? ['#A0988D', '#C2BBB0', '#DDD8CE', '#EBE7DF'] : ['#B8925E', '#D6B67C', '#ECD39E', '#F5E2B6']) : grassR(sk), win = sk === 'wi', rnd = seeded(river ? 911 : 313), g = fit(FB.bg, u, v);
    const hz = Math.round(v * .27), W = WATER[sea ? 'sea' : river ? 'river' : 'pond'];
    const L = { u, v, hz, river, sea, sk, W };
    /* 하늘 */
    bands(g, 0, 0, u, hz, ['#83C3EF', '#97CEF3', '#ADDAF6', '#C4E5F8', '#D9F0F9'], .8);
    spr(g, 'scn:cloud:1', Math.round(u * .08), Math.round(hz * .55));
    spr(g, 'scn:cloud:3', Math.round(u * .62), Math.round(hz * .38));
    if (sea) { /* 수평선: 먼 섬과 등대 */
      const ix = Math.round(u * .7); for (let x = -16; x <= 16; x++) { const h = Math.round(4 * Math.sqrt(Math.max(0, 1 - (x / 16) ** 2))); R(g, ix + x, hz - h, 1, h + 1, mix('#5E9E48', HAZE, .55)); if (h) R(g, ix + x, hz - h, 1, 1, mix('#86BF52', HAZE, .5)); }
      R(g, ix + 6, hz - 10, 2, 6, mix('#D9533F', HAZE, .4)); R(g, ix + 6, hz - 8, 2, 1, mix('#FFFFFF', HAZE, .3)); R(g, ix + 6, hz - 11, 2, 1, mix('#FAD867', HAZE, .2));
    } else {
    /* 건너편 둑 */
      const ft = x => hz - 3 - Math.sin(x * .06 + (river ? 1 : 0)) * 1.6 - Math.sin(x * .021 + 2) * 1.5;
      const CF = { body: mix(GR[2], HAZE, .3), hi: mix(GR[3], HAZE, .25), dk: mix(GR[1], HAZE, .3) };
      for (let x = 0; x < u; x++) { const y = Math.round(ft(x)), yl = Math.round(ft(x - 1)); R(g, x, y, 1, hz - y + 1, CF.body); R(g, x, y, 1, 1, CF.hi); if (yl > y + 1) R(g, x, y, 1, yl - y, CF.hi); }
      const far = [];
      for (let x = 3; x < u; x += 6 + Math.round(rnd() * 8)) far.push([x, rnd()]);
      for (const [x, r] of far) { if (r < .55) spr(g, mtree(sk, r < .3 ? 2 : (r * 6 | 0) % 2, 3), x, Math.round(ft(x)) + 2); }
      if (river) { spr(g, 'scn:mh:2:3', Math.round(u * .3), Math.round(ft(u * .3)) + 2); spr(g, 'scn:mh:0:3', Math.round(u * .37), Math.round(ft(u * .37)) + 2); spr(g, 'scn:mh:1:3', Math.round(u * .72), Math.round(ft(u * .72)) + 2); }
      else { spr(g, 'scn:mh:4:3', Math.round(u * .76), Math.round(ft(u * .76)) + 2); spr(g, 'scn:mh:3:3', Math.round(u * .25), Math.round(ft(u * .25)) + 2); }
    }
    /* 물가 + 물 */
    bands(g, 0, hz + 1, u, v - hz - 1, W, 1.35);
    for (let x = 0; x < u; x++) {
      if (sea) { R(g, x, hz, 1, 1, mix(W[0], '#FFFFFF', .45)); continue; }
      const e = river ? (win ? '#B7B4B0' : PAL.d3) : ((x >> 1) + (x >> 3)) & 1 ? PAL.s4 : PAL.s3;
      R(g, x, hz, 1, 1, e); R(g, x, hz + 1, 1, 1, river ? (win ? '#8E8A88' : PAL.d2) : PAL.s2);
      if (((x * 7) % 5) < 3) R(g, x, hz + 2, 1, 1, mix(GR[1], W[0], .55));
      if (((x * 3) % 7) < 2) R(g, x, hz + 3, 1, 1, mix(GR[1], W[0], .7));
    }
    /* 앞쪽 둑 (왼쪽 아래) */
    const wl = Math.round(u * .3), bt = x => v - Math.round(15 * (1 - Math.pow(x / wl, 1.7)));
    for (let x = 0; x < wl; x++) { const y = bt(x), yr = bt(x + 1); R(g, x, y, 1, v - y, GR[2]); R(g, x, y, 1, 1, GR[3]); if (yr > y + 1) R(g, x, y + 1, 1, yr - y - 1, GR[1]); R(g, x, y - 1, 1, 1, mix(GR[0], W[4], .4)); }
    for (let i = 0; i < 30; i++) { const x = (rnd() * wl) | 0, y = bt(x) + 2 + ((rnd() * 10) | 0); if (y < v) R(g, x, y, 1, 1, rnd() < .5 ? GR[1] : GR[3]); }
    if (sea) { spr(g, 'w:shell:0', 6, bt(6) + 6); spr(g, 'w:shell:2', 14, bt(14) + 7); spr(g, 'w:star', 21, bt(21) + 8); }
    else if (!win) { for (const x of [5, 12]) spr(g, 'flower:' + ((x * 3) % 8), x, bt(x) + 6); spr(g, 'tuft:1', 20, bt(20) + 6); }
    /* 나무 부두 (오른쪽 아래) */
    const dx0 = u - Math.round(u * .2), dy0 = v - 10;
    R(g, dx0 + 2, dy0 + 2, u - dx0, 10, mix(W[5], '#0B2433', .35));
    for (const px2 of [dx0 + 2, dx0 + 12]) { R(g, px2, dy0 - 2, 3, 14, 'w1'); R(g, px2, dy0 - 2, 1, 14, 'w2'); R(g, px2, dy0 - 3, 3, 1, 'w3'); }
    R(g, dx0, dy0, u - dx0, v - dy0, 'w3');
    for (let y = dy0; y < v; y += 3) { R(g, dx0, y, u - dx0, 1, 'w4'); R(g, dx0, y + 2, u - dx0, 1, 'w2'); }
    for (let y = dy0, r = 0; y < v; y += 3, r++) for (let x = dx0 + (r & 1) * 5 + 3; x < u; x += 11) R(g, x, y, 1, 3, 'w1');
    R(g, dx0 - 1, dy0 - 1, u - dx0 + 1, 1, 'w0'); R(g, dx0 - 1, dy0, 1, v - dy0, 'w0');
    for (const px2 of [dx0 + 2, dx0 + 12]) { R(g, px2, dy0 - 3, 3, 3, 'w2'); R(g, px2, dy0 - 3, 3, 1, 'w4'); R(g, px2 - 1, dy0 - 3, 1, 3, 'w0'); R(g, px2 + 3, dy0 - 3, 1, 3, 'w0'); }
    L.dock = [dx0, dy0];
    L.bank = bt; L.wl = wl;
    /* 수면 물결 */
    L.rip = []; for (let i = 0; i < Math.round(u / 6); i++) { const y = hz + 4 + Math.round(Math.pow(rnd(), .8) * (v - hz - 6)), dpt = (y - hz) / (v - hz); const bi = Math.min(W.length - 1, Math.floor(Math.pow((y - hz) / (v - hz), 1 / 1.35) * W.length)); L.rip.push({ x: rnd() * u, y, len: 2 + Math.round(dpt * 5), ph: rnd() * 7, sp: 3 + dpt * 14, c: mix(W[bi], '#FFFFFF', .32), c2: mix(W[bi], '#FFFFFF', .6) }); }
    L.wAt = y => W[Math.max(0, Math.min(W.length - 1, Math.floor(Math.pow(Math.max(0, y - hz) / (v - hz), 1 / 1.35) * W.length)))];
    /* 소품: 수련 · 바위 · 갈대 */
    L.props = sea ? [['w:buoy', .21, .34], ['rock:2', .76, .24], ['rock:1', .63, .8]] : river ? [['rock:1', .17, .42], ['rock:0', .7, .22], ['rock:2', .64, .8]] : [['lily:0', .19, .38], ['lily:1', .82, .48], ['lily:0', .68, .2], ['lily:1', .36, .74]];
    L.reeds = [[2, 0], [9, 1], [15, 0], [wl - 4, 1]].map(([x, k]) => [x, bt(Math.max(0, x)) + 3, k]);
    L.stars = []; for (let i = 0; i < 26; i++) L.stars.push([Math.round(rnd() * u), Math.round(rnd() * (hz - 4)), rnd() * 6]);
    L.ff = []; for (let i = 0; i < 6; i++) L.ff.push([rnd() * u, hz + 2 + rnd() * (v - hz) * .8, rnd() * 6]);
    return L;
  }

  function fishSil(g, cx, cy, len, th, dir, col) {
    const h = len / 2;
    for (let dx = -Math.floor(h); dx <= Math.floor(h); dx++) { const q = dx / h, tt = Math.max(1, Math.round(th * Math.sqrt(Math.max(0, 1 - q * q)))); R(g, Math.round(cx + dx * dir), Math.round(cy - tt / 2), 1, tt, col); }
    const tx = Math.round(cx - dir * (h + 1));
    R(g, tx, Math.round(cy - 1), 1, 2, col); R(g, tx - dir, Math.round(cy - 2), 1, 1, col); R(g, tx - dir, Math.round(cy + 1), 1, 1, col);
    R(g, tx - 2 * dir, Math.round(cy - 3), 1, 2, col); R(g, tx - 2 * dir, Math.round(cy + 2), 1, 2, col);
  }
  function ring(g, cx, cy, rx, ry, c, gap) {
    g.fillStyle = HX(c); const n = Math.max(12, Math.round((rx + ry) * 3));
    let lx = 1e9, ly = 1e9;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry); if (x === lx && y === ly) continue; lx = x; ly = y; if (gap && (i % 3) === 0) continue; g.fillRect(x, y, 1, 1); }
  }

  const FPREV = fishDraw;
  fishDraw = function () {
    const c = typeof $ === 'function' ? $('fishcv') : document.getElementById('fishcv'); if (!c) return;
    try {
      const dpr = devicePixelRatio || 1, cw = c.clientWidth, ch = c.clientHeight; if (!cw || !ch) return;
      /* CSS(aspect-ratio · max-height)가 크기를 정하므로 버퍼를 요소 크기에 그대로 맞춤 → 여백 없이 꽉 채움 */
      const Wd = Math.max(160, Math.round(cw * dpr)), Hd = Math.max(75, Math.round(ch * dpr));
      if (c.width !== Wd || c.height !== Hd) { c.width = Wd; c.height = Hd; }
      if (c.style.imageRendering !== 'pixelated') c.style.imageRendering = 'pixelated';
      const k = Math.max(2, Math.round(Hd / 78)), u = Math.ceil(Wd / k), v = Math.ceil(Hd / k);
      const kind = (FS && FS.spot || marg), river = kind === 'river', sea = kind === 'sea', sk = sKey();
      let night = false; try { night = dayInfo().night > .5; } catch (e) { }
      const key = u + 'x' + v + kind + sk;
      if (key !== FKEY) { FL = fishBuild(u, v, river, sk, sea); FKEY = key; }
      const L = FL, g = fit(FB.out, u, v), t = performance.now() / 1000, hz = L.hz;
      g.drawImage(FB.bg.c, 0, 0);
      /* 물결 */
      for (const r of L.rip) {
        let x;
        if (river) x = ((r.x + t * r.sp) % (u + 12)) - 6;
        else { const a = Math.sin(t * 1.1 + r.ph); if (a < -.3) continue; x = r.x + Math.sin(t * .45 + r.ph) * 2.5; }
        R(g, Math.round(x), r.y, r.len, 1, r.c);
        if (Math.sin(t * 2.3 + r.ph * 2) > .75) R(g, Math.round(x) + 1, r.y, 1, 1, r.c2);
      }
      /* 소품 */
      for (const [n, fx, fy] of L.props) {
        const x = Math.round(u * fx), y = Math.round(hz + 3 + (v - hz - 6) * fy);
        if (river || (sea && n[0] === 'r')) { spr(g, n, x, y); const f = ((t * 3 + fx * 10) | 0) % 2; g.fillStyle = PAL.b6; g.fillRect(x - 5 - f, y + 1, 2, 1); g.fillRect(x + 4 + f, y + 1, 2, 1); g.fillRect(x - 2 + f * 2, y + 2, 2, 1); }
        else { const b = Math.sin(t * .8 + fx * 9) > .7 ? 1 : 0; spr(g, n, x, y + b); }
      }
      if (!river && !sea) { const x = Math.round(u * .19), y = Math.round(hz + 3 + (v - hz - 6) * .38); R(g, x, y - 2, 2, 1, 'p4'); R(g, x - 1, y - 1, 4, 1, 'p3'); R(g, x, y - 1, 1, 1, 'p5'); R(g, x, y, 2, 1, 'p2'); }
      /* 찌 · 물고기 */
      const ph = FS ? FS.ph : 'idle', bx0 = Math.round(u / 2), by0 = Math.round(v * .57);
      let bx = bx0, by = by0 + Math.round(Math.sin(t * 2.4) * .8);
      if (ph === 'bite') by = by0 + 2 + (Math.sin(t * 30) > 0 ? 1 : 0);
      if (ph === 'reel') { bx = bx0 + Math.round(Math.sin(t * 5) * 6); by = by0 + 1 + (Math.sin(t * 17) > .5 ? 1 : 0); }
      const shade = y => mix(L.wAt(y), '#0B2433', .42);
      if (ph === 'wait') { const fx = bx0 - 30 + Math.sin(t * .8) * 20, fy = by0 + 14, dir = Math.cos(t * .8) >= 0 ? 1 : -1; fishSil(g, fx, fy, 12, 4, dir, shade(fy)); }
      if (ph === 'bite') fishSil(g, bx0 - 5, by0 + 6, 12, 4, 1, shade(by0 + 6));
      if (ph === 'reel' && FS.f) { const r = FS.f.r || 0, fx = bx0 + Math.sin(t * 5 - .4) * 7, fy = by0 + 7, dir = Math.cos(t * 5 - .4) >= 0 ? 1 : -1; fishSil(g, fx, fy, 11 + r * 2, 4 + (r >> 1), dir, shade(fy)); }
      /* 물보라 */
      if (ph === 'bite' || ph === 'reel') {
        const sp = ph === 'bite' ? 2 : 3.2;
        for (let i = 0; i < 3; i++) { const r = (t * sp + i / 3) % 1; ring(g, bx, by + 1, 2 + r * (ph === 'bite' ? 13 : 8), 1 + r * (ph === 'bite' ? 4 : 2.5), r < .45 ? 'W' : PAL.b6, r > .6); }
        for (let j = 0; j < 4; j++) { const a = (t * 2.6 + j / 4) % 1, x = bx + Math.round((j - 1.5) * 2.6 * a * 2.2), y = by - Math.round(a * (1 - a) * 4 * (ph === 'bite' ? 7 : 4)); R(g, x, y, 1, 1, j & 1 ? 'W' : 'b6'); }
      }
      /* 낚싯대 + 줄 */
      const tense = ph === 'bite' || ph === 'reel', bend = ph === 'bite' ? 3 + (Math.sin(t * 30) > 0 ? 1 : 0) : ph === 'reel' ? 2 + Math.round(Math.abs(Math.sin(t * 6)) * 2) : 0;
      const [dx0, dy0] = L.dock, butX = u - 4, butY = dy0 + 5, tipX = u - Math.round(u * .2), tipY = Math.round(v * .12) + bend;
      let ex = bx, ey = by - 5;
      if (ph === 'done') { ex = bx; ey = by0 - 22 + Math.round(Math.sin(t * 3) * 1); }
      if (ph === 'idle') { ex = tipX - 2; ey = tipY + 12; }
      const sag = ph === 'idle' ? 0 : tense ? 1 : ph === 'done' ? 2 : ph === 'lost' ? 12 : 6;
      const lc = night ? '#C9D2E8' : '#F4F8FF';
      let lx = tipX, ly = tipY;
      for (let i = 1; i <= 24; i++) { const q = i / 24, cx = (tipX + ex) / 2 + 3, cy = (tipY + ey) / 2 + sag, x = (1 - q) * (1 - q) * tipX + 2 * q * (1 - q) * cx + q * q * ex, y = (1 - q) * (1 - q) * tipY + 2 * q * (1 - q) * cy + q * q * ey; pline(g, lx, ly, x, y, lc); lx = Math.round(x); ly = Math.round(y); }
      if (ph === 'idle') { R(g, ex, ey, 1, 2, 's4'); R(g, ex - 1, ey + 2, 1, 1, 's4'); R(g, ex - 2, ey + 1, 1, 1, 's4'); }
      /* 대: 굵은 아래쪽 · 가는 끝 (휘어짐) */
      const midX = (butX + tipX) / 2 + 1 + bend * .4, midY = (butY + tipY) / 2;
      pline(g, butX + 1, butY, midX + 1, midY, 'w0'); pline(g, butX, butY, midX, midY, 'w2'); pline(g, butX - 1, butY, midX - 1, midY, 'w4');
      pline(g, midX + 1, midY, tipX + 1, tipY, 'w0'); pline(g, midX, midY, tipX, tipY, 'w3');
      R(g, tipX - 1, tipY, 2, 1, 'r3');
      pline(g, butX - 4, butY - 5, butX - 2, butY - 1, 'd4'); pline(g, butX - 5, butY - 5, butX - 3, butY - 1, 'd5');
      R(g, butX - 6, butY - 3, 3, 3, 's2'); R(g, butX - 6, butY - 3, 2, 2, 's4'); R(g, butX - 6, butY - 3, 1, 1, 's5');
      /* 찌 */
      if (ph === 'wait' || ph === 'bite' || ph === 'reel' || ph === 'lost') {
        spr(g, 'scn:bob', bx, by);
        const w2 = L.wAt(by + 1); R(g, bx - 3, by + 1, 7, 1, w2);
        R(g, bx - 4 - (ph === 'wait' && Math.sin(t * 2.4) > 0 ? 1 : 0), by + 1, 2, 1, 'W'); R(g, bx + 3 + (ph === 'wait' && Math.sin(t * 2.4) > 0 ? 1 : 0), by + 1, 2, 1, 'W');
      }
      /* 잡은 물고기 */
      if (ph === 'done' && FS.f) {
        const nm = pxHas('item:' + FS.f.id) ? 'item:' + FS.f.id : null, iy = ey + 8, sw = Math.round(Math.sin(t * 3) * 1);
        if (nm) spr(g, nm, ex + sw, iy); else R(g, ex - 3, iy - 3, 6, 6, 'y3');
        for (let j = 0; j < 4; j++) { const a = (t * 1.8 + j / 4) % 1; R(g, ex - 6 + j * 4, iy + 9 + Math.round(a * 10), 1, 1, a < .5 ? 'W' : 'b5'); }
        ring(g, bx0, by0 + 1, 4 + ((t * 2) % 1) * 9, 1.5 + ((t * 2) % 1) * 3, 'W', true);
      }
      /* 갈대 (앞쪽) */
      if (sk !== 'wi' && !L.sea) for (const [x, y, kk] of L.reeds) { const sway = Math.sin(t * 1.3 + x) > .6 ? 1 : 0; spr(g, 'reed:' + kk, x + sway, y); }
      /* 비 */
      let rain = 0; try { rain = G.rain > 0; } catch (e) { }
      if (rain) { g.fillStyle = 'rgba(214,230,255,.7)'; for (let i = 0; i < 46; i++) { const x = Math.round((i * 37.3 + t * 40) % (u + 10)) - 5, y = Math.round((i * 23.7 + t * 95) % (v + 6)) - 3; g.fillRect(x, y, 1, 2); g.fillRect(x - 1, y + 2, 1, 1); } g.fillStyle = PAL.b6; for (let i = 0; i < 8; i++) { const x = Math.round((i * 61.7) % u), y = hz + 4 + Math.round((i * 29.3) % (v - hz - 6)); if (Math.sin(t * 7 + i * 2) > .4) { g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); } } }
      /* 밤 */
      if (night) {
        g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5E68AE'; g.fillRect(0, 0, u, v); g.globalCompositeOperation = 'source-over';
        for (const [x, y, p] of L.stars) if (Math.sin(t * 1.4 + p * 3) > -.2 && y < Math.round(hz - 4)) R(g, x, y, 1, 1, Math.sin(t * 2 + p) > .7 ? 'y6' : 'c4');
        spr(g, 'scn:moon', Math.round(u * .14), Math.round(hz * .42));
        for (const [x, y, p] of L.ff) { const a = Math.sin(t * 1.6 + p * 4); if (a < 0) continue; const fx = Math.round(x + Math.sin(t * .5 + p) * 6), fy = Math.round(y + Math.sin(t * .8 + p * 2) * 3); R(g, fx, fy, 1, 1, 'y5'); if (a > .7) { g.fillStyle = 'rgba(250,216,103,.45)'; g.fillRect(fx - 1, fy, 1, 1); g.fillRect(fx + 1, fy, 1, 1); g.fillRect(fx, fy - 1, 1, 1); g.fillRect(fx, fy + 1, 1, 1); } }
      }
      /* 입질 느낌표 */
      if (ph === 'bite') { const b = Math.round(Math.abs(Math.sin(t * 9)) * 2); spr(g, 'scn:bang', bx, by - 9 - b); }
      if (ph === 'done') for (let j = 0; j < 3; j++) { const a = Math.sin(t * 3 + j * 2.1); if (a > .3) spr(g, a > .8 ? 'scn:tw:0' : 'scn:tw:1', ex + [-10, 9, 6][j], ey + [3, 1, 15][j]); }
      /* 게이지 */
      if (ph === 'reel' && FS) {
        const gx = Math.round(u * .1), gw = u - 2 * gx, gy = 9, gh = 7, sh = FS.shake > 0 ? Math.round(Math.sin(t * 80) * 1.6) : 0, X = gx + sh;
        R(g, X - 3, gy - 2, gw + 6, gh + 4, 'o'); R(g, X - 2, gy - 3, gw + 4, gh + 6, 'o');
        R(g, X - 2, gy - 2, gw + 4, gh + 4, 'w2'); R(g, X - 1, gy - 2, gw + 2, 1, 'w4'); R(g, X - 2, gy - 1, 1, gh + 1, 'w3'); R(g, X - 1, gy + gh + 1, gw + 2, 1, 'w1');
        R(g, X - 1, gy - 1, gw + 2, gh + 2, 'w0');
        R(g, X, gy, gw, gh, 'd6'); R(g, X, gy, gw, 1, 'd5'); R(g, X, gy + gh - 1, gw, 1, 'y6');
        for (let i = 1; i < 10; i++) R(g, X + Math.round(gw * i / 10), gy + gh - 3, 1, 2, 'd5');
        const zx = X + Math.round(FS.zx * gw), zw = Math.max(3, Math.round(FS.zw * gw)), fl = FS.flash > 0;
        R(g, zx, gy, zw, gh, fl ? 'g5' : 'g4'); R(g, zx, gy, zw, 1, fl ? 'g6' : 'g5'); R(g, zx, gy + gh - 1, zw, 1, 'g2'); R(g, zx, gy, 1, gh, 'g2'); R(g, zx + zw - 1, gy, 1, gh, 'g2');
        for (let y = gy + 2; y < gy + gh - 1; y += 2) R(g, zx + 2 + ((y >> 1) & 1), y, 1, 1, fl ? 'g6' : 'g5');
        const mx = X + Math.round(FS.m * gw);
        R(g, mx - 2, gy - 1, 4, gh + 3, 'o'); R(g, mx - 1, gy - 1, 2, gh + 2, 'r3'); R(g, mx - 1, gy - 1, 1, gh + 2, 'r4');
        spr(g, 'scn:arw', mx, gy - 3);
        const ry = gy + gh + 7, nd = FS.need || 3;
        for (let i = 0; i < nd; i++) spr(g, 'scn:dot:' + (i < FS.hits ? 1 : 0), Math.round(u / 2 - (nd - 1) * 4.5 + i * 9), ry);
        for (let i = 0; i < 3; i++) spr(g, 'scn:x:' + (i < FS.miss ? 1 : 0), X + 3 + i * 9, ry);
      }
      /* 화면으로 */
      const o = c.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = false;
      o.clearRect(0, 0, Wd, Hd);
      o.drawImage(FB.out.c, Math.floor((Wd - u * k) / 2), Math.floor((Hd - v * k) / 2), u * k, v * k);
    } catch (e) { console.warn('fishDraw px', e); fishDraw = FPREV; }
  };
})();
