/* ===================================================================
   캐릭터 픽셀 팩 (v6 "도트 마을"): 말랑 로봇 14종 · 주민 7명 · 손에 든 물건
   - 로봇  bot:<k>:i0 i1 w0..w3 k0 k1 (20x24, 기준점 10,23) · bot:<k>:icon (20x20)
   - 주민  ppl:<k>:i0 w0..w3 c0 (16x28, 기준점 8,27) · ppl:<k>:icon (20x20)
   - 든 것 hold:crate can ham letter basket (10x10, 기준점 5,5)
   모두 오른쪽을 봄(엔진이 좌우 반전). 빛은 왼쪽 위.
   =================================================================== */

/* ---------- 색 도우미 ---------- */
function ac_hx(h) { h = PAL[h] || h; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function ac_mix(a, b, t) {
  const A = ac_hx(a), B = ac_hx(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
}
/* 램프: h(밝음 · 노랑쪽) m s(그늘 · 보라쪽) d(깊은 그늘/안쪽선) */
function ac_ramp(c) {
  return { h: ac_mix(c, '#FFF6D2', .45), m: c, s: ac_mix(c, '#5B4A8A', .26), d: ac_mix(c, '#2B1D3A', .52) };
}

/* ---------- 그리기 도우미 ---------- */
/* 레이어: 따로 그려 외곽선을 친 뒤 위에 얹음 (부위별 깔끔한 테두리) */
function ac_lay(P, oc, fn) {
  const L = pxPainter(P.w, P.h, 7); fn(L); if (oc) L.outline(oc);
  for (let i = 0; i < P.B.length; i++) if (L.B[i]) P.B[i] = L.B[i];
  return L;
}
/* 오프셋 페인터 */
function ac_o(L, ox, oy) {
  return {
    L, ox, oy,
    px: (x, y, c) => L.px(x + ox, y + oy, c),
    rect: (x, y, w, h, c) => L.rect(x + ox, y + oy, w, h, c),
    hl: (x, y, n, c) => L.hl(x + ox, y + oy, n, c),
    vl: (x, y, n, c) => L.vl(x + ox, y + oy, n, c),
    line: (a, b, c2, d, c) => L.line(a + ox, b + oy, c2 + ox, d + oy, c),
    oval: (cx, cy, rx, ry, c) => L.oval(cx + ox, cy + oy, rx, ry, c),
    disc: (cx, cy, r, c) => L.disc(cx + ox, cy + oy, r, c),
    map: (rows, leg, x, y) => L.map(rows, leg, (x || 0) + ox, (y || 0) + oy),
    blob: (cx, cy, rx, ry, n, c) => ac_blob(L, cx + ox, cy + oy, rx, ry, n, c),
    get: (x, y) => L.get(x + ox, y + oy),
    is: (x, y, c) => L.is(x + ox, y + oy, c),
  };
}
/* 초타원(둥근 사각) 채우기 */
function ac_blob(L, cx, cy, rx, ry, n, c) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = Math.abs((x + .5 - cx) / rx), dy = Math.abs((y + .5 - cy) / ry);
    if (Math.pow(dx, n) + Math.pow(dy, n) <= 1) L.px(x, y, c);
  }
}
/* 테두리 음영: from 색 픽셀 중 오른쪽아래가 비면 s2, 두 칸 안이면 s, 왼쪽위가 비면 hi */
function ac_rim(L, from, s2, s, hi) {
  const F = pxC(from), W = L.w, H = L.h, on = (x, y) => L.get(x, y) !== 0, ops = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (L.B[y * W + x] !== F) continue;
    if (s2 && (!on(x + 1, y + 1) || !on(x, y + 1))) ops.push([x, y, s2]);
    else if (s && (!on(x + 2, y + 2) || !on(x + 1, y + 2))) ops.push([x, y, s]);
    else if (hi && (!on(x - 1, y - 1) || !on(x, y - 1)) && x + y < W * .9) ops.push([x, y, hi]);
  }
  for (const [x, y, c] of ops) L.px(x, y, c);
}
/* 2px 굵은 선 (팔 · 다리) */
function ac_thick(q, x0, y0, x1, y1, c, w) {
  w = w || 2; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); q.rect(x, y, w, w, c); }
}

/* ===================================================================
   로봇
   =================================================================== */
const ac_BOTS = {
  m: { sp: 'bear', m: '#FFE3A0', s: '#F2C66E', o: '#C98A22', a: '#FFC24D', i: '#FFF3D0' },
  w: { sp: 'dog', m: '#C2F2D6', s: '#98DFB8', o: '#3E9E70', a: '#6BF2A0', i: '#86D3A8' },
  n: { sp: 'cat', m: '#DCD5FF', s: '#BBB0F4', o: '#7A68CC', a: '#4FE3F0', i: '#F6BFE3' },
  r: { sp: 'rabbit', m: '#FFC9E0', s: '#F4A6C9', o: '#C8578A', a: '#FF8FC8', i: '#FF9FCB' },
  g: { sp: 'frog', m: '#C8F0A0', s: '#A6DC78', o: '#4E9A3A', a: '#FFE066', i: '#F2FFD8' },
  c: { sp: 'chick', m: '#FFF0A0', s: '#FFE070', o: '#C9A020', a: '#FF9A4A', i: '#FFFBE0' },
  p: { sp: 'penguin', m: '#C9E8FF', s: '#9FD0F5', o: '#3F7FB8', a: '#7FE7FF', i: '#FFFFFF' },
  h: { sp: 'hamster', m: '#FFE0C4', s: '#F5C59C', o: '#C27A45', a: '#FFB36B', i: '#FFF4E8' },
  t: { sp: 'squirrel', m: '#FFC9AE', s: '#F4A585', o: '#C2603A', a: '#FFA36B', i: '#FFF0E6' },
  f: { sp: 'fox', m: '#FFC08A', s: '#F5A268', o: '#C0602A', a: '#FFE066', i: '#FFF4E8' },
  x: { sp: 'panda', m: '#F4F6FA', s: '#DCE1EA', o: '#4A4F62', a: '#7CE08A', i: '#3A3F52' },
  o: { sp: 'owl', m: '#E9D8C4', s: '#D2B99C', o: '#8A6A4A', a: '#FFE066', i: '#FFF6E8' },
  u: { sp: 'unicorn', m: '#FFF4FC', s: '#F0DDF5', o: '#A86ACB', a: '#FF8FD0', i: '#FFD6F0' },
  d: { sp: 'dragon', m: '#B8F0E0', s: '#8EDCC4', o: '#2E8A70', a: '#FFB347', i: '#FFE9A8' },
};
const ac_RAINBOW = ['#FF8FC8', '#FFD84D', '#7CE08A', '#7CC8FF', '#B7A8FF'];
function ac_botC(k) {
  const c = ac_BOTS[k];
  return Object.assign({}, c, {
    hi: ac_mix(c.m, '#FFFFF4', .6),
    s2: ac_mix(c.s, c.o, .42),
    OL: ac_mix(c.o, '#2B1D24', .55),
    dk: k === 'x' ? '#3A3F52' : null,
  });
}

/* 등 뒤: 꼬리 · 날개 (몸 뒤 = 왼쪽, x -1..5 빈칸 사용) */
function ac_botBack(q, k, C, f) {
  const wg = f.wag || 0, M = C.m, S = C.s, D = C.s2;
  if (k === 'w') { /* 강아지: 위로 선 짧은 꼬리 (흔들) */
    ac_thick(q, 4, 17, wg ? 0 : 1, 13, M, 2); q.px(wg ? 0 : 1, 13, C.hi);
  }
  if (k === 'n') { /* 고양이: 길게 S자로 올라간 꼬리 */
    q.map(wg ? ['tt...', 't....', 'tt...', '.tt..', '..ttt', '...tt'] : ['.tt..', '.t...', 'tt...', 'tt...', '.tttt', '...tt'], { t: M }, -1, 12);
    q.px(wg ? -1 : 0, 12, C.i);
  }
  if (k === 'r') { q.disc(3, 18.5, 2.2, '#FFFFFF'); q.px(2, 19, 's5'); q.px(3, 20, 's5'); }
  if (k === 't') { /* 다람쥐: 등 뒤로 크게 말린 꼬리 */
    const t = wg ? 1 : 0;
    q.map([
      '..mmm.',
      '.mmmmm',
      'mmmssm',
      'mms..m',
      'mmm...',
      'mmmm..',
      'smmmm.',
      'ssmmmm',
      '.ssmmm',
      '..ssmm',
      '...ss.',
    ].map(r => r.replace(/\./g, '.')), { m: M, s: S }, -1 + t, 7);
    q.px(1 + t, 8, C.hi); q.px(0 + t, 10, C.hi);
  }
  if (k === 'f') { /* 여우: 흰 끝 굵은 꼬리 */
    const t = wg ? 1 : 0;
    q.map([
      '.ww...',
      'wwwm..',
      'wwmmm.',
      '.mmmmm',
      '.smmmm',
      '..ssmm',
    ], { w: '#FFFFFF', m: M, s: S }, -1, 13 + t);
  }
  if (k === 'x') q.disc(4, 19, 1.5, '#3A3F52');
  if (k === 'c') q.map(['t..', 'tt.', 'ttt', '.tt'], { t: M }, 2, 15);
  if (k === 'u') { /* 유니콘: 무지개 꼬리 */
    const t = wg ? 1 : 0;
    q.map(['..a.', '.ab.', 'abc.', 'bcd.', 'cdee', '.dee', '..ee'], { a: ac_RAINBOW[0], b: ac_RAINBOW[1], c: ac_RAINBOW[2], d: ac_RAINBOW[3], e: ac_RAINBOW[4] }, -1 + t, 13);
  }
  if (k === 'd') { /* 아기 용: 등 날개 + 가시 꼬리 */
    q.map(['w...', 'www.', 'wwww', '.Www', '..WW'], { w: S, W: D }, wg ? 0 : -1, 8);
    q.map(['tt...', 'mttt.', '.mmtt', '...tt'], { t: M, m: S }, -1, 17);
    q.px(-1, 16, C.i); q.px(1, 16, C.i); q.px(3, 17, C.i);
  }
  if (k === 'o') q.map(['tt.', 'ttt', '.tt'], { t: S }, 2, 18);
  if (k === 'p') q.map(['tt', '.t'], { t: S }, 3, 19);
  if (k === 'h') q.disc(4, 19, 1.2, M);
  if (k === 'g') { /* 개구리: 꼬리 없음 · 뒷다리 */ q.oval(5, 20, 2, 1.4, S); }
}
/* 귀 · 머리 장식 (머리 레이어 안) — 머리 x 3..16 */
function ac_botEars(q, k, C, f) {
  const e = f.ear || 0, M = C.m;
  if (k === 'm') { q.disc(4.2, 5.8, 2.3, M); q.disc(15.8, 5.8, 2.3, M); }
  if (k === 'n') {
    q.map(['t...', 'tt..', 'ttt.', 'tttt', 'tttt'], { t: M }, 3, 2);
    q.map(['...t', '..tt', '.ttt', 'tttt', 'tttt'], { t: M }, 13, 2 + e);
  }
  if (k === 'r') { q.oval(5.6, 4.4, 1.6, 3.6, M); q.oval(13.8, 4.2 + e, 1.6, 3.6, M); }
  if (k === 'g') { q.disc(4.4, 5.8, 2.6, M); q.disc(15.6, 5.8, 2.6, M); }
  if (k === 'h') { q.disc(5, 6.6, 1.8, M); q.disc(15, 6.6, 1.8, M); }
  if (k === 't') {
    q.map(['t..', 'tt.', 'ttt', 'ttt', 'ttt'], { t: M }, 3, 2);
    q.map(['..t', '.tt', 'ttt', 'ttt', 'ttt'], { t: M }, 14, 2 + e);
  }
  if (k === 'f') {
    q.map(['t...', 'tt..', 'ttt.', 'tttt', 'tttt', 'tttt'], { t: M }, 3, 1);
    q.map(['...t', '..tt', '.ttt', 'tttt', 'tttt', 'tttt'], { t: M }, 13, 1 + e);
  }
  if (k === 'x') { q.disc(4.2, 5.8, 2.3, '#3A3F52'); q.disc(15.8, 5.8, 2.3, '#3A3F52'); }
  if (k === 'o') {
    q.map(['t..', 'tt.', 'ttt', 'ttt'], { t: M }, 2, 3);
    q.map(['..t', '.tt', 'ttt', 'ttt'], { t: M }, 15, 3 + e);
  }
  if (k === 'u') { q.map(['t.', 'tt', 'tt'], { t: M }, 4, 4); q.map(['.t', 'tt', 'tt'], { t: M }, 14, 4 + e); }
  if (k === 'd') { q.map(['ss', 'sss'], { s: C.s }, 2, 9); q.map(['.ss', 'sss'], { s: C.s }, 15, 9); } /* 귀지느러미 */
}
function ac_botEarIn(q, k, C, f) {
  const e = f.ear || 0, I = C.i;
  if (k === 'm') { q.px(3, 5, I); q.px(4, 5, I); q.px(16, 5, I); }
  if (k === 'n') { q.px(4, 4, I); q.px(4, 5, I); q.px(15, 4 + e, I); q.px(15, 5 + e, I); }
  if (k === 'r') { q.vl(5, 2, 5, I); q.vl(14, 2 + e, 5, I); }
  if (k === 'h') { q.px(5, 6, '#FFB3C1'); q.px(15, 6, '#FFB3C1'); }
  if (k === 't') { q.px(3, 2, C.o); q.px(3, 3, C.o); q.px(16, 2 + e, C.o); q.px(16, 3 + e, C.o); q.px(4, 4, I); q.px(15, 4 + e, I); }
  if (k === 'f') { q.px(4, 3, I); q.px(4, 4, I); q.px(5, 4, I); q.px(15, 3 + e, I); q.px(15, 4 + e, I); q.px(14, 4 + e, I); q.px(3, 1, C.s2); q.px(16, 1 + e, C.s2); }
  if (k === 'x') { q.px(3, 5, '#5A607A'); q.px(4, 5, '#5A607A'); q.px(16, 5, '#5A607A'); }
  if (k === 'u') { q.px(5, 5, I); q.px(14, 5 + e, I); }
  if (k === 'o') { q.px(3, 5, C.s); q.px(16, 5 + e, C.s); }
  if (k === 'g') { /* 개구리 눈알 */
    for (const x of [3, 15]) { q.rect(x, 4, 2, 2, '#26305E'); q.px(x + 1, 4, C.a); q.px(x, 6, C.s); q.px(x + 1, 6, C.s); }
  }
  if (k === 'u') { /* 무지개 갈기: 뒤통수 */
    for (let i = 0; i < 5; i++) { q.px(3 + (i > 1 ? 0 : 1), 8 + i, ac_RAINBOW[i]); q.px(4 + (i > 1 ? 0 : 1), 8 + i, ac_RAINBOW[i]); }
  }
}

/* 바이저 얼굴 */
function ac_botFace(q, C, f) {
  const vx = f.front ? -1 : 0, face = f.face || 'n', A = C.a, Ad = ac_mix(C.a, '#26305E', .45);
  const sc = '#26305E', bd = '#141A3A';
  q.map([
    '.bbbbbbbb.',
    'bssssssssb',
    'bssssssssb',
    'bssssssssb',
    'bssssssssb',
    '.bbbbbbbb.',
  ], { b: bd, s: sc }, 6 + vx, 9);
  q.px(7 + vx, 10, '#3A4A86'); q.px(8 + vx, 10, '#3A4A86'); q.px(7 + vx, 11, '#3A4A86'); /* 유리 반사 */
  const e1 = 8 + vx, e2 = 12 + vx;
  if (face === 'blink') { q.hl(e1, 11, 2, A); q.hl(e2, 11, 2, A); }
  else if (face === 'focus') { for (const x of [e1, e2]) { q.hl(x, 11, 2, A); q.px(x, 12, Ad); q.px(x + 1, 12, Ad); } q.px(e1, 10, Ad); q.px(e2 + 1, 10, Ad); }
  else if (face === 'happy') { for (const x of [e1, e2]) { q.px(x, 11, A); q.px(x + 1, 10, A); q.px(x + 2 > e2 + 1 ? x + 1 : x + 1, 10, A); } }
  else { for (const x of [e1, e2]) { q.rect(x, 10, 2, 2, A); q.px(x + 1, 10, '#FFFFFF'); } }
  /* 입 · 볼 */
  if (face === 'focus') q.hl(10 + vx, 13, 2, Ad);
  else { q.px(10 + vx, 13, A); q.px(11 + vx, 13, A); }
  q.px(7 + vx, 13, '#C2507E'); q.px(14 + vx, 13, '#C2507E');
}

/* 우편 모자 */
function ac_botCap(q, f) {
  q.map([
    '..hhhh....',
    '.hHHmmm...',
    '.mHmmmms..',
    '.mmmmmss..',
    '.gggggggG.',
    '...ddddddd',
  ], { h: 'c2', H: 'c3', m: 'c1', s: 'c0', g: 'y3', G: 'y1', d: '#1A2150' }, 5, 2);
  q.px(10, 3, 'y4'); q.px(11, 3, 'y3'); q.px(10, 4, 'y3'); q.px(11, 4, 'y2'); /* 배지 */
  q.px(9, 7, '#2E3A80'); q.px(10, 7, '#2E3A80');
}
/* 팔: 어깨(x,y) → 손 */
function ac_botArm(q, x0, y0, x1, y1, c, hand) {
  ac_thick(q, x0, y0, x1, y1, c, 2);
  if (hand) q.px(x1 + 1, y1 + 1, hand);
}
/* 망치(작업용) */
function ac_mallet(q, x, y, up) {
  if (up) { /* 머리 위로 든 망치: 손(x,y) 위 */
    q.vl(x, y - 2, 3, 'y3'); q.vl(x + 1, y - 2, 3, 'y1');
    q.rect(x - 2, y - 5, 5, 3, 'r3'); q.hl(x - 2, y - 5, 5, 'r4'); q.vl(x - 2, y - 5, 3, 'r5'); q.hl(x - 1, y - 3, 4, 'r2');
  } else { /* 앞 땅을 두드림: 손(x,y) 아래 */
    q.px(x, y + 1, 'y3'); q.px(x, y + 2, 'y1');
    q.rect(x - 1, y + 3, 3, 2, 'r3'); q.hl(x - 1, y + 3, 3, 'r4'); q.px(x - 1, y + 4, 'r5'); q.px(x + 1, y + 4, 'r2');
  }
}

/* 로봇 한 장 */
function ac_bot(P, k, f) {
  const C = ac_botC(k), ox = f.ox != null ? f.ox : 1, oy = f.oy || 0, B = oy + (f.dy || 0);
  const ft = (C.sp === 'chick' || C.sp === 'penguin') ? ac_ramp('#FFB347') : k === 'x' ? ac_ramp('#4A4F62') : { h: C.hi, m: C.m, s: C.s, d: C.s2 };
  const armC = k === 'x' ? '#3A3F52' : C.m, armS = k === 'x' ? '#2A2E3C' : C.s;
  const fl = f.fl || [7, 21], fr = f.fr || [12, 21];
  /* 1) 꼬리 · 날개 · 뒤쪽 팔 */
  ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, B); if (!f.icon || k === 't') ac_botBack(q, k, C, f);
    if (!f.icon) { const a = f.aB || [5, 17, 4, 19]; ac_botArm(q, a[0], a[1], a[2], a[3], armS); }
  });
  /* 2) 발 */
  if (!f.icon) ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, oy);
    q.oval(fl[0] + .5, fl[1] + 1, 1.9, 1.15, ft.s);
    q.oval(fr[0] + .5, fr[1] + 1, 1.9, 1.15, ft.m); q.px(fr[0] - 1, fr[1] + 1, ft.h);
  });
  /* 3) 몸통 */
  ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, B);
    q.blob(10, 18.6, 5.2, 3.4, 2.4, C.m);
    ac_rim(L, C.m, C.s2, C.s, null);
    /* 배 무늬 */
    if (k === 'p' || k === 'f') q.oval(9, 18.4, 2.6, 2, '#FFFFFF');
    if (k === 'c' || k === 'g' || k === 'h' || k === 'd') q.oval(9, 18.4, 2.6, 2, C.i);
    if (k === 'd') { q.hl(8, 18, 3, C.s); q.hl(8, 20, 2, C.s); }
    if (k === 'o') { q.px(6, 18, C.s2); q.px(7, 19, C.s2); q.px(8, 18, C.s2); q.px(9, 19, C.s2); q.px(10, 18, C.s2); }
    if (k === 'x') { q.hl(5, 17, 10, '#3A3F52'); q.hl(5, 16, 10, '#3A3F52'); }
  });
  /* 5) 머리 + 귀 */
  ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, B);
    ac_botEars(q, k, C, f);
    q.blob(10, 11.3, 7.2, 5.5, 2.5, C.m);
    if (k === 'h') { q.disc(3.6, 14, 1.8, C.m); q.disc(16.4, 14, 1.8, C.m); }
    ac_rim(L, C.m, C.s2, C.s, C.hi);
    q.px(5, 8, '#FFFFFF'); q.px(6, 8, '#FFFFFF'); q.px(5, 9, C.hi);
    if (k === 'x') { /* 판다: 어깨 · 눈두덩 느낌 */ }
    ac_botEarIn(q, k, C, f);
  });
  /* 강아지 늘어진 귀 (얼굴 옆, 앞쪽) */
  if (k === 'w') ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, B), e = f.ear || 0;
    q.map(['ii.', 'iii', 'iii', 'Iii', '.Ii'], { i: C.i, I: ac_mix(C.i, C.o, .35) }, 2, 7 + e);
    q.map(['.ii', 'iii', 'iiI', 'iiI', 'iI.'], { i: C.i, I: ac_mix(C.i, C.o, .35) }, 15, 7 + e);
  });
  /* 6) 얼굴 */
  ac_lay(P, null, L => ac_botFace(ac_o(L, ox, B), C, f));
  /* 7) 모자 */
  if (!f.nocap) ac_lay(P, '#10153A', L => ac_botCap(ac_o(L, ox, B), f));
  /* 8) 모자 위 장식 */
  ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, B);
    if (k === 'c') { q.px(8, 1, C.m); q.px(9, 2, C.m); q.px(10, 1, C.m); q.px(10, 2, C.m); }
    if (k === 'p') { q.px(8, 1, C.m); q.px(9, 1, C.m); q.px(9, 2, C.m); q.px(10, 2, C.m); }
    if (k === 'd') { q.map(['i.', 'ii'], { i: C.i }, 4, 1); q.map(['.i', 'ii'], { i: C.i }, 14, 1); }
  });
  if (k === 'u') ac_lay(P, '#8A5A1A', L => { const q = ac_o(L, ox, B); q.map(['.h.', '.hH', 'hhH'], { h: '#FFE08A', H: '#E0A830' }, 8, 0); q.px(9, 1, '#C0901E'); });
  /* 가방 끈 + 가방 (앞쪽 허리) */
  if (!f.icon) {
    ac_lay(P, null, L => { const q = ac_o(L, ox, B); q.line(6, 17, 11, 19, 'r1'); });
    ac_lay(P, 'r0', L => {
      const q = ac_o(L, ox, B);
      q.rect(11, 18, 4, 3, 'r3'); q.hl(11, 18, 4, 'r2'); q.px(11, 19, 'r4'); q.hl(12, 20, 3, 'r2'); q.px(13, 19, 'y4');
    });
  }
  /* 9) 앞쪽 팔 */
  if (!f.icon) ac_lay(P, C.OL, L => {
    const q = ac_o(L, ox, B), a = f.aF || [15, 16, 16, 18];
    ac_botArm(q, a[0], a[1], a[2], a[3], armC);
    q.px(a[0], a[1], k === 'x' ? '#5A607A' : C.hi);
    if (f.tool === 'down' && !f.notool) ac_mallet(q, a[2] + 1, a[3] - 1, false);
    if (f.tool === 'up' && !f.notool) ac_mallet(q, a[2], a[3], true);
  });
  if (!f.icon) P.shadow(10.5 + ox - 1, 23 + oy, 6.5, 1.6, .28);
}

/* 프레임 정의 */
const ac_BOT_FR = {
  i0: {},
  i1: { dy: 1, face: 'blink', aF: [15, 17, 16, 19], aB: [5, 18, 4, 20] },
  w0: { dy: 1, fl: [6, 21], fr: [13, 21], aF: [15, 17, 14, 19], aB: [5, 18, 6, 20], wag: 1 },
  w1: { fl: [8, 20], fr: [12, 21], aF: [15, 16, 16, 18], aB: [5, 17, 4, 19] },
  w2: { dy: 1, fl: [13, 21], fr: [6, 21], aF: [15, 17, 17, 19], aB: [5, 18, 3, 20], wag: 1 },
  w3: { fl: [9, 21], fr: [11, 20], aF: [15, 16, 16, 18], aB: [5, 17, 4, 19] },
  k0: { dy: 1, face: 'focus', aF: [15, 17, 15, 18], tool: 'down' },
  k1: { face: 'focus', aF: [15, 15, 15, 12], tool: 'up', ear: -1, wag: 1 },
};
for (const k in ac_BOTS) {
  for (const fr in ac_BOT_FR) pxDef(`bot:${k}:${fr}`, 20, 24, 10, 23, P => ac_bot(P, k, ac_BOT_FR[fr]));
  pxDef(`bot:${k}:icon`, 20, 20, 10, 10, P => ac_bot(P, k, { icon: 1, ox: 0, oy: 1, front: 1 }));
}

/* ===================================================================
   주민
   =================================================================== */
const ac_PPL = {
  gran: { skin: '#FFE0C2', hair: '#E6E9F0', shirt: '#BBB0F4', pants: '#8D7FD6', style: 'bun' },
  kid: { skin: '#FFE6CF', hair: '#5A3A26', shirt: '#FFD84D', pants: '#5E8BE6', style: 'cap' },
  baker: { skin: '#F6D2B0', hair: '#2B2B3A', shirt: '#FFFFFF', pants: '#C26A3E', style: 'chef' },
  fisher: { skin: '#F2CFA8', hair: '#D8DCE4', shirt: '#5E8BA8', pants: '#4A5A3A', style: 'fisher' },
  painter: { skin: '#FFE3CC', hair: '#E87A5A', shirt: '#FFE9A8', pants: '#5A7FD0', style: 'beret' },
  herb: { skin: '#FBE0C8', hair: '#3A5A40', shirt: '#E8F5E0', pants: '#6A8A5A', style: 'long' },
  cafe: { skin: '#F0CBA8', hair: '#4A3424', shirt: '#3E4A5A', pants: '#2B2B3A', style: 'barista' },
};

/* 머리 지도 (16칸, 3행부터). h/H/j 머리, s/S/k 피부 */
const ac_HEAD = [
  '.....hhhhhh.....',
  '...hhHHHHHhhh...',
  '..hhHHhhhhhhhh..',
  '..hHhhhhhhhhhhj.',
  '..hhhhhhhhhhhhj.',
  '..hhhhhjSShSSjk.',
  '..hhhhsSssssssk.',
  '..jhhsksssssssk.',
  '..jhhhssssssssk.',
  '...jjjksssssskk.',
  '......kkkkkkk...',
];

function ac_ppl(P, key, f) {
  const o = ac_PPL[key], st = o.style, ox = f.ox || 0, oy = f.oy || 0;
  const SK = ac_ramp(o.skin), HR = ac_ramp(o.hair), SH = ac_ramp(o.shirt), PT = ac_ramp(o.pants);
  const kid = st === 'cap', T = (kid ? 2 : 0), B = oy + (f.dy || 0) + T; /* 상체 오프셋 */
  const OL = 'o';
  const legs = f.legs || [0, 0, 0, 0]; /* 뒷발 dx, 앞발 dx, 뒷발 들림, 앞발 들림 */
  /* 1) 뒤 머리카락(긴 머리 · 단발) + 뒤쪽 팔 */
  ac_lay(P, OL, L => {
    const q = ac_o(L, ox, B);
    if (st === 'long') { q.rect(2, 8, 6, 11, HR.m); q.rect(3, 19, 4, 2, HR.m); q.vl(2, 8, 10, HR.s); q.vl(4, 10, 9, HR.s); q.px(3, 9, HR.h); }
    if (st === 'beret') { q.rect(2, 8, 5, 7, HR.m); q.vl(2, 9, 5, HR.s); }
    if (!f.icon) {
      const a = f.aB || [4, 15, 3, 19];
      if (f.cheer) { /* 만세: 소매는 머리 뒤, 손은 맨 위 레이어 */
        ac_thick(q, a[0], a[1], a[2], a[3] + 2, SH.s, 2);
        const b = f.aF; ac_thick(q, b[0], b[1], b[2], b[3] + 2, SH.m, 2);
      } else {
        ac_thick(q, a[0], a[1], a[2], a[3] - 1, SH.s, 2);
        q.rect(a[2], a[3], 2, 1, SK.s);
      }
    }
  });
  /* 2) 다리 · 신발 */
  if (!f.icon) ac_lay(P, OL, L => {
    const q = ac_o(L, ox, oy), shoe = st === 'fisher' ? ac_ramp('#4A3A30') : ac_ramp('#6B4434');
    const top = kid ? 22 : 21;
    /* 뒷다리 */
    const bx = 5 + legs[0], by = 26 - legs[2];
    q.rect(5, top, 2, 2, PT.s); ac_thick(q, 5, top + 1, bx, by - 2, PT.s, 2);
    q.rect(bx, by - 1, 3, 2, shoe.s);
    /* 앞다리 */
    const fx = 8 + legs[1], fy = 26 - legs[3];
    q.rect(8, top, 2, 2, PT.m); ac_thick(q, 8, top + 1, fx, fy - 2, PT.m, 2); q.vl(8 + Math.min(0, legs[1]), top, 2, PT.h);
    q.rect(fx, fy - 1, 3, 2, shoe.m); q.px(fx, fy - 1, shoe.h);
  });
  /* 3) 몸통 */
  ac_lay(P, OL, L => {
    const q = ac_o(L, ox, B);
    if (st === 'bun') { /* 원피스 치마 */
      q.map([
        '.....mmmmmm.....',
        '....mmmmmmmm....',
        '....mmmmmmmm....',
        '....mmmmmmmm....',
        '...mmmmmmmmmm...',
        '...mmmmmmmmmm...',
        '...mmmmmmmmmm...',
        '..mmmmmmmmmmmm..',
      ], { m: SH.m }, 0, 14);
    } else {
      q.map([
        '.....mmmmmm.....',
        '....mmmmmmmm....',
        '....mmmmmmmm....',
        '....mmmmmmmm....',
        '....mmmmmmmm....',
        '....mmmmmmmm....',
      ], { m: SH.m }, 0, 14);
      q.hl(4, 20 - T, 8, PT.m); q.hl(5, 20 - T, 7, PT.m); /* 허리 */
      if (kid) { q.hl(4, 19, 8, PT.m); }
    }
    ac_rim(L, SH.m, SH.d, SH.s, SH.h);
    if (st !== 'bun') { ac_rim(L, PT.m, null, PT.s, null); }
    /* 스타일별 옷 디테일 */
    if (st === 'chef') { q.px(6, 15, 's4'); q.px(6, 17, 's4'); q.rect(5, 18, 6, 3, 'y5'); q.hl(5, 18, 6, 'y6'); q.vl(10, 18, 3, 'y4'); q.hl(5, 17, 6, 'y4'); }
    if (st === 'barista') { q.rect(6, 16, 5, 4, '#5A4030'); q.hl(6, 16, 5, '#6E503A'); q.px(5, 15, '#5A4030'); q.px(10, 15, '#5A4030'); q.rect(7, 18, 3, 1, '#7A5A44'); q.px(8, 14, 'r3'); q.px(7, 14, 'r2'); q.px(9, 14, 'r2'); }
    if (st === 'fisher') { q.rect(5, 15, 2, 5, '#7A6A4A'); q.rect(9, 15, 3, 5, '#7A6A4A'); q.px(10, 17, '#5A4A30'); q.px(9, 15, '#9A8A64'); }
    if (st === 'beret') { q.px(6, 17, 'c3'); q.px(9, 16, 'r3'); q.px(10, 18, 'g3'); }
    if (st === 'long') { q.px(8, 14, SH.s); q.px(8, 15, SH.s); q.px(9, 15, SH.d); }
    if (st === 'bun') { q.px(8, 15, 'y4'); q.hl(5, 18, 7, SH.s); }
    if (kid) { q.px(7, 16, 'r3'); q.px(8, 16, 'r3'); }
  });
  /* 4) 머리 */
  ac_lay(P, OL, L => {
    const q = ac_o(L, ox, B);
    if (st === 'bun') { q.disc(5.5, 2.5, 2.5, HR.m); }
    q.map(ac_HEAD, { h: HR.m, H: HR.h, j: HR.s, s: SK.m, S: SK.h, k: SK.s }, 0, 3);
    if (st === 'barista') q.map(['.....hHHhh.', '......hhhhh'], { h: HR.m, H: HR.h }, 3, 2);
    if (st === 'bun') { ac_rim(L, HR.m, null, null, null); q.px(4, 1, HR.h); q.px(5, 1, HR.h); q.px(6, 3, HR.s); }
    if (st === 'fisher' || st === 'long') { /* 빈칸 */ }
  });
  /* 5) 모자 · 앞머리 */
  ac_lay(P, OL, L => {
    const q = ac_o(L, ox, B);
    if (st === 'cap') q.map([
      '....rrrrrr......',
      '..rrRRrrrrr.....',
      '..rRrrrrwrrr....',
      '..rrrrrrrrrrbbb.',
    ], { r: 'r3', R: 'r4', w: 'W', b: 'r2' }, 0, 2);
    if (st === 'chef') q.map([
      '...wwwwwwww.....',
      '..wWWwwwwwgw....',
      '..wWwwwwwwgg....',
      '...wwwwwwwg.....',
      '...wwwwwwwg.....',
      '..bbbbbbbbbb....',
    ], { w: '#FFFFFF', W: '#FFFFFF', g: 's4', b: 's5' }, 0, 0);
    if (st === 'fisher') q.map([
      '....gGGggg......',
      '...gGggggggs....',
      '..gGgggggggss...',
      '..ggggggggggss..',
      '.bbbbbbbbbbbbbB.',
    ], { g: '#8A9A66', G: '#A8B884', s: '#76865A', b: '#6A7A4A', B: '#55633A' }, 0, 2);
    if (st === 'beret') q.map([
      '.....t..........',
      '...rrrrrrr......',
      '.rrRRrrrrrrr....',
      '.rrrrrrrrrrrr...',
      '..ddddddddd.....',
    ], { t: 'r1', r: 'r3', R: 'r4', d: 'r2' }, 0, 1);
  });
  /* 낚시꾼 수염 / 찌 */
  if (st === 'fisher') ac_lay(P, null, L => {
    const q = ac_o(L, ox, B);
    q.px(4, 4, 'r3'); q.px(5, 3, 'r3'); q.px(5, 4, 'W'); q.px(9, 2, 'y3'); q.px(10, 1, 'y3'); q.px(10, 2, 'y1');
    q.map(['.bbbbb.', 'bbBBbbb', '.bbbbb.'], { b: HR.m, B: HR.h }, 8, 11);
  });
  /* 6) 얼굴 */
  ac_lay(P, null, L => {
    const q = ac_o(L, ox, B), E = 'o';
    if (f.face === 'happy') { q.px(9, 9, E); q.px(8, 10, E); q.px(10, 10, E); q.px(12, 9, E); q.px(11, 10, E); q.px(13, 10, E); }
    else { q.vl(9, 9, 2, E); q.vl(12, 9, 2, E); }
    if (st === 'fisher') { q.hl(8, 8, 2, HR.d); q.hl(12, 8, 2, HR.d); }
    if (st === 'long') { /* 동그란 안경: 얇은 금테 + 렌즈 반짝 */
      q.map(['.g..g.', 'g.gg.g', '.g..g.'], { g: 'w1' }, 8, 8); q.px(9, 10, 'c5'); q.px(12, 10, 'c5');
      q.px(9, 9, E); q.px(12, 9, E); q.px(7, 8, 'y1');
    }
    if (st !== 'fisher') {
      q.px(8, 11, 'p3'); q.px(13, 11, 'p3');
      if (f.face === 'happy') { q.px(10, 12, 'r2'); q.px(11, 12, 'r2'); q.px(10, 11, 'r1'); q.px(11, 11, 'r1'); }
      else { q.px(10, 12, 'p1'); q.px(11, 12, 'r2'); }
    } else { q.px(7, 10, 'p3'); }
  });
  /* 7) 앞쪽 팔 */
  if (f.cheer) ac_lay(P, OL, L => { /* 만세 손 */
    const q = ac_o(L, ox, B), a = f.aB, b = f.aF;
    q.rect(a[2], a[3], 2, 2, SK.m); q.px(a[2], a[3], SK.h);
    q.rect(b[2], b[3], 2, 2, SK.m); q.px(b[2], b[3], SK.h); q.px(b[2] + 1, b[3] + 1, SK.s);
    q.vl(a[2], a[3] + 2, 2, SH.s); q.vl(b[2] + 1, b[3] + 2, 2, SH.m); /* 소매 */
  });
  if (!f.icon && !f.cheer) ac_lay(P, OL, L => {
    const q = ac_o(L, ox, B), a = f.aF || [11, 15, 12, 19];
    ac_thick(q, a[0], a[1], a[2], a[3] - 1, SH.m, 2); q.px(a[0], a[1], SH.h);
    q.rect(a[2], a[3], 2, 1, SK.m);
  });
  if (!f.icon) P.shadow(8.5, 27, 5.5, 1.5, .28);
}
const ac_PPL_FR = {
  i0: {},
  w0: { legs: [-1, 1, 0, 0], aF: [11, 15, 10, 19], aB: [4, 15, 5, 19] },
  w1: { dy: -1, legs: [0, 0, 1, 0], aF: [11, 15, 11, 19], aB: [4, 15, 4, 19] },
  w2: { legs: [1, -1, 0, 0], aF: [11, 15, 13, 18], aB: [4, 15, 2, 18] },
  w3: { dy: -1, legs: [0, 0, 0, 1], aF: [11, 15, 12, 19], aB: [4, 15, 3, 19] },
  c0: { dy: -1, face: 'happy', cheer: 1, aF: [11, 14, 13, 2], aB: [4, 14, 1, 3] },
};
for (const k in ac_PPL) {
  for (const fr in ac_PPL_FR) pxDef(`ppl:${k}:${fr}`, 16, 28, 8, 27, P => ac_ppl(P, k, ac_PPL_FR[fr]));
  pxDef(`ppl:${k}:icon`, 20, 20, 10, 10, P => ac_ppl(P, k, { icon: 1, ox: 2, oy: k === 'baker' ? 3 : 2 }));
}

/* ===================================================================
   손에 든 물건 10x10
   =================================================================== */
pxDef('hold:crate', 10, 10, 5, 5, p => {
  p.map([
    'hhhhhhhh',
    'mmmmmmmm',
    'mdmmmmdm',
    'ssssssss',
    'mmmmmmmm',
    'mdmmmmdm',
    'ssssssss',
  ], { h: 'w5', m: 'w4', s: 'w2', d: 'w3' }, 1, 2);
  p.vl(1, 2, 7, 'w3'); p.vl(8, 2, 7, 'w2');
  p.px(3, 3, 'w3'); p.px(6, 6, 'w3');
  p.outline('w0');
});
pxDef('hold:can', 10, 10, 5, 5, p => {
  p.map([
    '.mmmmmm...',
    '.mHmmmms.n',
    '.mHmmmsnn.',
    '.mmmmmsn..',
    '.mmmmms...',
    '.ssssss...',
  ], { m: 'b3', H: 'b5', s: 'b2', n: 'b3' }, 0, 3);
  p.px(9, 3, 'b4'); p.hl(2, 3, 4, 'b4');
  p.outline('b0');
  p.px(2, 1, 'b1'); p.hl(3, 0, 3, 'b1'); p.px(6, 1, 'b1'); p.px(1, 2, 'b0'); p.px(7, 2, 'b0'); /* 손잡이 */
});
pxDef('hold:ham', 10, 10, 5, 5, p => {
  p.map([
    'WRRRRr..',
    'WRRRRr..',
    'WRrrrr..',
    '...yY...',
    '...yY...',
    '...yY...',
    '...yY...',
  ], { W: 'r5', R: 'r3', r: 'r2', y: 'y3', Y: 'y1' }, 1, 1);
  p.outline('o');
});
pxDef('hold:letter', 10, 10, 5, 5, p => {
  p.map([
    'wwwwwwww',
    'dwwwwwwd',
    'wdwwwwdw',
    'wwdwwdwe',
    'wwwrrwwe',
    'wwwrrwwe',
    'eeeeeeee',
  ], { w: 'y6', d: 'd4', e: 'd5', r: 'r3' }, 1, 2);
  p.px(4, 6, 'r4');
  p.outline('w1');
});
pxDef('hold:basket', 10, 10, 5, 5, p => {
  p.map([
    '..rRgaoO..',
    '.hhhhhhhh.',
    '.dmdmdmds.',
    '.mdmdmdms.',
    '..ssssss..',
  ], { r: 'r3', R: 'r4', g: 'g3', a: 'y3', o: 'r2', O: 'r3', h: 'd5', m: 'd4', d: 'd3', s: 'd2' }, 0, 4);
  p.outline('w0');
  p.px(1, 3, 'w1'); p.px(1, 2, 'w1'); p.px(2, 1, 'w1'); p.hl(3, 0, 4, 'w1'); p.px(7, 1, 'w1'); p.px(8, 2, 'w1'); p.px(8, 3, 'w1');
  /* 손잡이: 가는 고리 */
});

/* ===================================================================
   착용 장비 (v9): 로봇 몸에 직접 얹는 모자 · 손 도구 · 등 장비
   - 장비마다 붙는 자리 기준 (0,0) 으로 그림 → 프레임마다 머리 · 손 · 등 위치를 따라감
       모자  (0,0) = 로봇 (11, 8+dy)  챙 아래 가운데
       도구  (0,0) = 앞손 (aF[2]+2, aF[3]+dy+1)
       등    (0,0) = 로봇 (6, 16+dy)  등 쪽 몸 가장자리
   - 합친 그림 이름: bot:<k>:<프레임>:E<모자>.<도구>.<등>  (32x38, 기준점 16,33 = 로봇 10,23)
     이름이 bot: 으로 시작해서 스킨(팔레트 바꾸기)도 그대로 먹고, 장비 색은 팔레트 색이라 안 바뀜
   =================================================================== */
const ac_EQ_OX = 6, ac_EQ_OY = 10, ac_EQ_W = 32, ac_EQ_H = 38;
/* 모자 중 우편 모자를 남겨 두는 것 (헤드셋은 모자 위에 씀) */
const ac_EQ_KEEPCAP = { headset: 1 };
function ac_eqLine(q, pts, c) { for (let i = 1; i < pts.length; i++) q.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); }
const ac_EQART = {
  /* ---------- 모자 ---------- */
  straw: q => q.map([
    '.....yyyyyy.....',
    '....yYYyyyyya...',
    '....yYyyyyyya...',
    '....rRrrrrrrr...',
    '.bBbbbbbbbbbbbb.',
    'bbbbbabbbbbbabbb',
    '.dddddddddddddd.',
  ], { Y: 'y5', y: 'y4', a: 'y2', r: 'r3', R: 'r4', B: 'y5', b: 'y3', d: 'y1' }, -8, -6),
  bandana: q => {
    q.map([
      '....pppppppp....',
      '..ppPppppppppp..',
      '.pPpppppppppppp.',
      'tpPppppppppppppp',
      'ttdddddddddddddd',
      '.t..............',
    ], { p: 'p3', P: 'p4', d: 'p2', t: 'p2' }, -8, -4);
    for (const [x, y] of [[-4, -3], [1, -3], [5, -2], [-2, -1], [3, -1], [-6, -1]]) q.px(x, y, 'W');
  },
  helmet: q => q.map([
    '.....yyyyyy......',
    '...yyYyyHyyyy....',
    '..yYyyyyHyyyyy...',
    '..yYyyyyHyyyyy...',
    '.ddddddddddddddd.',
    '.........dddddddd',
  ], { Y: 'y5', y: 'y3', H: 'y4', d: 'y2' }, -8, -5),
  flower: q => {
    for (let x = -7; x <= 6; x++) { q.px(x, -1, 'g3'); q.px(x, 0, 'g2'); }
    q.px(-4, -1, 'g4'); q.px(3, -1, 'g4');
    const F = [[-6, -2, 'p3', 'y4'], [-2, -3, 'W', 'y3'], [2, -2, 'y4', 'y2'], [5, -3, 'v3', 'y4']];
    for (const [x, y, c, m] of F) { q.px(x, y - 1, c); q.px(x - 1, y, c); q.px(x + 1, y, c); q.px(x, y + 1, c); q.px(x, y, m); }
  },
  crown: q => {
    q.map([
      '.Y...Y...Y.',
      'yyy.yyy.yyy',
      'yyyyyyyyyyy',
      'yryyybyyygy',
      'ddddddddddd',
    ], { y: 'y3', Y: 'y5', d: 'y1', r: 'r3', b: 'c3', g: 't3' }, -5, -4);
    q.px(-4, -1, 'r5'); q.px(0, -1, 'c5'); q.px(4, -1, 't5'); q.vl(-5, -2, 2, 'y4');
  },
  beret: q => q.map([
    '.......s........',
    '...rrrrrrrr.....',
    '.rrRRrrrrrrrr...',
    'rrRrrrrrrrrrrrr.',
    '.rrrrrrrrrrrrrr.',
    '..ddddddddddd...',
  ], { r: 'r3', R: 'r4', d: 'r2', s: 'r1' }, -8, -5),
  headset: q => {
    ac_eqLine(q, [[-6, -1], [-6, -4], [-4, -6], [-2, -7], [2, -7], [4, -5], [5, -2]], 's2');
    q.px(-3, -7, 's4'); q.px(-5, -5, 's4');
    q.rect(-8, 0, 3, 5, 'c3'); q.vl(-8, 0, 5, 'c4'); q.vl(-6, 0, 5, 'c2'); q.px(-7, 2, 'c5');
    q.line(-6, 4, -2, 6, 's1'); q.rect(-1, 6, 2, 2, 'r3'); q.px(-1, 6, 'r4');
  },
  /* ---------- 손 도구 (pose: 'down' 일하는 중 · 'up' 들어 올림 · 없음 들고 다님) ---------- */
  wcan: (q, pose) => {
    q.map([
      '..ss....',
      '.s..s...',
      'bbbbbbnn',
      'bBbbbbn.',
      '.ddddd..',
    ], { s: 's2', b: 'b3', B: 'b5', d: 'b2', n: 'b2' }, -2, -1);
    if (pose === 'down') { q.px(7, 3, 'b4'); q.px(8, 5, 'b4'); q.px(6, 5, 'b5'); }
  },
  trowel: q => q.map([
    '.w.',
    '.w.',
    '.W.',
    '.s.',
    'sSs',
    'sSs',
    '.s.',
  ], { w: 'w3', W: 'w2', s: 's4', S: 's5' }, -1, -2),
  mallet: q => q.map([
    'WRRRs',
    'WRRRs',
    'WrrrS',
    '..y..',
    '..y..',
    '..y..',
    '..Y..',
    '..Y..',
  ], { W: 'W', R: 'r3', r: 'r2', s: 's5', S: 's4', y: 'y3', Y: 'y1' }, -2, -7),
  sickle: q => {
    q.vl(0, -3, 5, 'w3'); q.px(0, -4, 's3');
    ac_eqLine(q, [[0, -5], [1, -6], [3, -6], [4, -5], [5, -4], [5, -2]], 'y4');
    q.px(2, -7, 'y5'); q.px(1, -7, 'y5'); q.px(4, -6, 'y3'); q.px(6, -3, 'y3'); q.px(6, -2, 'y2');
  },
  multi: q => q.map([
    'S...S',
    'SS.SS',
    '.SsS.',
    '..S..',
    '..s..',
    '..r..',
    '..R..',
    '..r..',
  ], { S: 's5', s: 's4', r: 'r3', R: 'r4' }, -2, -7),
  basket: q => {
    q.map([
      '..ddd..',
      '.d.r.d.',
      '.dgrRy.',
      'hhhhhhh',
      'dmdmdmd',
      '.dmdmd.',
    ], { d: 'd2', r: 'r3', R: 'r4', g: 'g3', y: 'y3', h: 'd5', m: 'd4' }, -3, -2);
  },
  scanner: (q, pose) => {
    q.map([
      'sssss',
      'sCCCs',
      'sCtCs',
      'sssss',
      '.srs.',
      '.sss.',
    ], { s: 's5', C: 'c0', t: 't3', r: 'r3' }, -1, -4);
    if (pose === 'down') { q.px(4, 2, 'p4'); q.px(5, 3, 'p4'); q.px(6, 4, 'p3'); }
    else { q.px(2, -3, 't5'); }
  },
  /* ---------- 등 (몸 뒤에 깔림) ---------- */
  pack: q => q.map([
    '.hhhh.',
    'hhhhhh',
    'mmmmmm',
    'wWwwww',
    'wWwyww',
    'wWwwww',
    'wwwwww',
    'wmmmmw',
    '.ssss.',
  ], { h: 'w5', m: 'w3', w: 'w4', W: 'w5', y: 'y4', s: 'w2' }, -5, -4),
  mailbag: q => q.map([
    '.rrrrrr.',
    'rRrrrrrr',
    'rRrrrrrr',
    'dddddddd',
    'rRrryyrr',
    'rRrryYrr',
    'rRrrrrrr',
    'rrrrrrrr',
    '.dddddd.',
  ], { r: 'r3', R: 'r4', d: 'r2', y: 'y4', Y: 'y5' }, -6, -5),
  solar: q => {
    const wing = (x0, y0, w, h, sk) => {
      for (let r = 0; r < h; r++) {
        const sh = Math.floor(r * sk);
        for (let c = 0; c < w; c++) {
          const edge = r === 0 || r === h - 1 || c === 0 || c === w - 1;
          q.px(x0 + c + sh, y0 + r, edge || c % 3 === 0 ? 'c1' : (r === 1 && c % 3 === 1 ? 'c5' : 'c3'));
        }
      }
    };
    q.line(-3, -6, 0, -2, 's3'); q.line(-4, -3, 0, -1, 's3');
    wing(-10, -11, 7, 5, .5); wing(-11, -5, 7, 4, 0);
  },
  rocket: (q, pose, ph) => {
    for (const [x, y] of [[-7, -5], [-4, -6]]) {
      q.rect(x, y + 2, 3, 7, 's5'); q.vl(x, y + 2, 7, 'W'); q.vl(x + 2, y + 2, 7, 's4');
      q.hl(x, y + 1, 3, 'r3'); q.px(x + 1, y, 'r3'); q.px(x, y + 1, 'r4');
      q.px(x + 1, y + 4, 'c3');
      q.hl(x, y + 8, 3, 'r2');
      const f = ph ? [3, 2, 1] : [2, 3, 1];
      q.hl(x, y + 9, 3, 'y4'); if (f[0] >= 3) q.hl(x, y + 10, 3, 'y3'); else q.px(x + 1, y + 10, 'y3');
      q.px(x + 1, y + 11, ph ? 'r4' : 'y3'); if (!ph) q.px(x + 1, y + 12, 'r4');
    }
  },
  cape: (q, pose, ph, wag) => {
    for (let r = -1; r <= 6; r++) {
      const L = -Math.floor((r + 1) * .75) - (wag && r > 1 ? 1 : 0), R = 2;
      for (let x = L; x <= R; x++) q.px(x, r, x === L ? 'b3' : x === L + 1 && r < 4 ? 'b5' : 'b4');
    }
    const L6 = -6 - (wag ? 1 : 0);
    for (let x = L6; x <= 1; x += 2) q.px(x, 7, 'b3');
    q.px(1, -1, 'y3'); q.px(2, -1, 'y4');
  },
  umbrella: (q, pose, ph) => {
    /* 머리 위에 떠 있는 우산 드론 (등 기준점에서 위로) */
    const cx = 5, b = -18 + (ph ? 0 : -1);
    q.hl(cx - 2, b - 6, 5, 's4'); q.px(cx, b - 6, 's2'); q.px(cx, b - 5, 's2');
    q.map([
      '...pppppp...',
      '.pPPpppppPp.',
      'pPpppppppppp',
      'p.pp.pp.pp.p',
    ], { p: 'p3', P: 'p4' }, cx - 6, b - 4);
    q.vl(cx, b, 2, 'w1'); q.px(cx - 1, b + 1, 'w1');
  },
};
const ac_EQSLOT = { straw: 'hat', bandana: 'hat', helmet: 'hat', flower: 'hat', crown: 'hat', beret: 'hat', headset: 'hat', wcan: 'tool', trowel: 'tool', mallet: 'tool', sickle: 'tool', multi: 'tool', basket: 'tool', scanner: 'tool', pack: 'back', mailbag: 'back', solar: 'back', rocket: 'back', cape: 'back', umbrella: 'back' };
/* 한 프레임 합치기 */
function ac_botEq(P, k, fr, hat, tool, back) {
  const F = ac_BOT_FR[fr] || ac_BOT_FR.i0, OX = ac_EQ_OX, OY = ac_EQ_OY, dy = F.dy || 0, B = OY + dy;
  const ph = /[13]$/.test(fr) ? 1 : 0, a = F.aF || [15, 16, 16, 18];
  const keepMallet = tool === 'mallet';
  if (back && ac_EQART[back]) ac_lay(P, 'o', L => ac_EQART[back](ac_o(L, OX + 6, B + 16), F.tool, ph, F.wag));
  ac_bot(P, k, Object.assign({}, F, { ox: 1 + OX, oy: OY, nocap: !!(hat && !ac_EQ_KEEPCAP[hat]), notool: !!(tool && !keepMallet) }));
  if (hat && ac_EQART[hat]) ac_lay(P, 'o', L => ac_EQART[hat](ac_o(L, OX + 11, B + 8)));
  if (tool && ac_EQART[tool] && !(keepMallet && F.tool)) ac_lay(P, 'o', L => ac_EQART[tool](ac_o(L, OX + a[2] + 2, B + a[3] + 1), F.tool));
}
/* 이름 → 필요할 때 정의 (프레임 · 장비 조합마다 한 번만 그림) */
function ac_botEqName(k, fr, eq, busyHand) {
  if (!eq || !ac_BOTS[k]) return null;
  const ok = (id, s) => id && ac_EQART[id] && ac_EQSLOT[id] === s ? id : '';
  const hat = ok(eq.hat, 'hat'), tool = busyHand ? '' : ok(eq.tool, 'tool'), back = ok(eq.back, 'back');
  if (!hat && !tool && !back) return null;
  if (!ac_BOT_FR[fr]) fr = 'i0';
  const n = `bot:${k}:${fr}:E${hat}.${tool}.${back}`;
  if (!PXDEF[n]) pxDef(n, ac_EQ_W, ac_EQ_H, 10 + ac_EQ_OX, 23 + ac_EQ_OY, P => ac_botEq(P, k, fr, hat, tool, back));
  return n;
}
/* 아이콘(20x20, 정면)에 모자만 */
function ac_botIconName(k, hat) {
  if (!hat || !ac_EQART[hat] || ac_EQSLOT[hat] !== 'hat' || !ac_BOTS[k]) return 'bot:' + k + ':icon';
  const n = `bot:${k}:icon:E${hat}`;
  if (!PXDEF[n]) pxDef(n, 20, 20, 10, 10, P => {
    ac_bot(P, k, { icon: 1, ox: 0, oy: 1, front: 1, nocap: !ac_EQ_KEEPCAP[hat] });
    ac_lay(P, 'o', L => ac_EQART[hat](ac_o(L, 10, 9)));
  });
  return n;
}
