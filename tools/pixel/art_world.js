/* ===================================================================
   v9 바닷가 마을 픽셀 팩 (art_world) — 등대 · 보트하우스 · 매표소 · 돛단배 · 야자수
   해변 소품 · 바닷물고기 아이콘 · 바닥(부두 · 웅덩이 · 조개) 생성 도우미
   - art_build(ab_*) · art_nature(an_*) · art_items(ai_*) 도구를 그대로 씀
   - 빛: 왼쪽 위
   =================================================================== */

/* ---------- 야자수 (2종 × 계절) ---------- */
function aw_frond(p, x0, y0, ang, len, droop, R, snow) {
  /* 잎 한 장: 중심선을 따라 아래로 늘어진 잎사귀 */
  const pts = [];
  for (let i = 0; i <= len * 2; i++) {
    const u = i / (len * 2), x = x0 + Math.cos(ang) * len * u, y = y0 - Math.sin(ang) * len * u + droop * u * u * len;
    pts.push([Math.round(x), Math.round(y), u]);
  }
  for (const [x, y, u] of pts) {
    const hang = Math.max(1, Math.round(3.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + (u < .9 ? 1 : 0)));
    for (let j = 0; j <= hang; j++) {
      if (j === hang && ((x + y) & 1)) continue;
      p.px(x, y + j, j === 0 ? R[3] : j === 1 ? R[2] : j >= hang - 1 ? R[1] : R[2]);
    }
    p.px(x, y - 1, snow ? 'W' : u < .5 ? R[4] : R[3]);
  }
}
for (let v = 0; v < 2; v++) for (const s of ['sp', 'su', 'au', 'wi']) {
  pxDef(`tree:palm:${v}:${s}`, 44, 60, 22, 57, p => {
    const R = s === 'au' ? ['g0', 'g1', 'g3', 'y3', 'y4'] : s === 'wi' ? ['g0', 't0', 't1', 'g2', 'g3'] : s === 'sp' ? ['g0', 'g1', 'g3', 'g4', 'g5'] : ['g0', 'g1', 'g2', 'g3', 'g4'];
    const dir = v ? -1 : 1;
    /* 줄기: 마디진 곡선 */
    const top = [22 + dir * 6, 17];
    for (let y = 57; y >= top[1]; y--) {
      const u = (57 - y) / (57 - top[1]), x = Math.round(22 + dir * 6 * Math.pow(u, 1.8)), w = u > .8 ? 2 : 3;
      for (let i = 0; i < w; i++) p.px(x - 1 + i, y, i === 0 ? 'w4' : i === w - 1 ? 'w1' : 'w3');
      if ((57 - y) % 3 === 0) { p.px(x - 1, y, 'w2'); p.px(x, y, 'w2'); if (w > 2) p.px(x + 1, y, 'w0'); }
      if (s === 'wi' && (57 - y) % 6 === 0 && y < 50) p.px(x - 1, y - 1, 's6');
    }
    const [tx, ty] = top;
    /* 뒤쪽 잎 */
    for (const [a, l, d] of [[2.1, 12, .5], [1.0, 12, .5]]) aw_frond(p, tx, ty, a, l, d, ['g0', 'g0', 'g1', 'g2', 'g3'], false);
    /* 열매 */
    if (s !== 'wi') for (const [x, y] of [[tx - 2, ty + 2], [tx + 1, ty + 2], [tx - 1, ty + 4]]) { p.rect(x, y, 2, 2, 'w1'); p.px(x, y, 'w3'); }
    /* 앞쪽 잎 (늘어진 6장) */
    for (const [a, l, d] of [[3.05, 15, .9], [2.55, 14, .7], [.15, 15, .9], [.65, 14, .7], [1.62, 9, .2], [3.6, 10, 1.2], [-.45, 10, 1.2]]) aw_frond(p, tx, ty, a + (v ? .1 : -.05), l, d, R, s === 'wi');
    p.rect(tx - 1, ty - 1, 3, 2, R[3]); p.px(tx - 1, ty - 1, R[4]);
    p.outline(R[0] === 'g0' ? 'g0' : 'o');
    if (s === 'wi') an_snowMound(p, 22, 57, 6);
    an_shadow(p, 24, 57, 11, 2.4, .28);
  });
}

/* ---------- 등대 (낮 · 밤) ---------- */
for (const n of [0, 1]) pxDef('b:lighthouse' + (n ? ':n' : ''), 44, 108, 22, 104, p => {
  const X = 22, Y = 104;
  /* 바위 받침 */
  for (const [cx, cy, rx, ry] of [[X - 9, Y - 3, 7, 3.5], [X + 8, Y - 3, 8, 3.6], [X, Y - 4, 12, 4], [X - 13, Y - 1, 4, 2], [X + 14, Y - 1, 4, 2.2]]) an_lit(p, cx, cy, rx, ry, ['s0', 's2', 's3', 's4', 's5']);
  for (const [x, y] of [[X - 12, Y - 6], [X - 4, Y - 7], [X + 6, Y - 6], [X + 11, Y - 5]]) { p.px(x, y, 'g3'); p.px(x + 1, y, 'g4'); }
  /* 탑 몸통: 아래 22 → 위 14, 빨강/흰 띠 */
  const yb = Y - 6, yt = Y - 70, RD = ['r1', 'r2', 'r3', 'r4'], WH = ['s3', 's4', 's6', 'W'];
  for (let y = yt; y <= yb; y++) {
    const u = (yb - y) / (yb - yt), hw = Math.round(11 - u * 4.5), band = Math.floor((yb - y) / 12) % 2, Rm = band ? WH : RD;
    for (let x = X - hw; x < X + hw; x++) {
      const q = (x - (X - hw)) / (2 * hw);
      p.px(x, y, q < .18 ? Rm[3] : q < .55 ? Rm[2] : q < .82 ? Rm[1] : Rm[0]);
    }
    p.px(X - hw - 1, y, 'o'); p.px(X + hw, y, 'o');
    if ((yb - y) % 12 === 0) for (let x = X - hw; x < X + hw; x++) if ((x & 1) === 0) p.px(x, y, band ? 's3' : 'r1');
  }
  /* 창 (흰 띠마다) */
  for (const wy of [Y - 34, Y - 58]) { p.rect(X - 2, wy, 4, 5, 'o'); p.rect(X - 1, wy + 1, 2, 3, n ? 'y5' : 'b1'); p.px(X - 1, wy + 1, n ? 'y6' : 'b4'); if (n) ab_glow(p, X - 2, wy, 4, 5); }
  /* 문 */
  ab_door(p, X - 4, Y - 16, 8, 11, AB_R.wood, { night: n, trim: ['w0', 'w2'] });
  /* 난간 발코니 */
  const gy = yt - 1;
  p.rect(X - 11, gy, 22, 3, 's1'); p.hl(X - 11, gy, 22, 's3'); p.hl(X - 10, gy + 3, 20, 's0');
  for (let x = X - 10; x <= X + 10; x += 3) p.vl(x, gy - 5, 5, 's2');
  p.hl(X - 11, gy - 6, 22, 's2'); p.hl(X - 11, gy - 5, 22, 's3');
  /* 등불 방 */
  const ly = gy - 13;
  p.rect(X - 6, ly, 12, 12, 's1');
  for (let y = ly + 1; y < ly + 11; y++) for (let x = X - 5; x < X + 5; x++) {
    const edge = x === X - 5 || x === X + 4;
    p.px(x, y, n ? (edge ? 'y3' : (Math.abs(x - X + .5) < 2.5 && Math.abs(y - ly - 6) < 3.5) ? 'W' : 'y5') : (edge ? 'b2' : (x + y) % 5 === 0 ? 'b5' : 'b4'));
  }
  p.vl(X - 2, ly + 1, 10, 's1'); p.vl(X + 1, ly + 1, 10, 's1');
  if (!n) { p.rect(X - 1, ly + 4, 2, 4, 'y4'); p.px(X - 1, ly + 4, 'y6'); }
  /* 지붕 (빨간 돔) + 꼭지 */
  for (let j = 0; j < 8; j++) { const hw = Math.round(8 - j * j / 9); for (let x = X - hw; x < X + hw; x++) { const q = (x - (X - hw)) / (2 * hw); p.px(x, ly - 1 - j, j === 0 ? 'r0' : q < .25 ? 'r4' : q < .6 ? 'r3' : 'r2'); } }
  p.vl(X - 1, ly - 13, 5, 's1'); p.rect(X - 2, ly - 15, 3, 3, 'y3'); p.px(X - 2, ly - 15, 'y5');
  p.outline('o');
  if (n) { for (let y = ly; y < ly + 12; y++) { if (!p.get(X - 7, y)) p.px(X - 7, y, 'y3'); if (!p.get(X + 6, y)) p.px(X + 6, y, 'y3'); } }
  ab_shadow(p, X, Y, 15, 3);
});

/* ---------- 갈매기 보트하우스 (낮 · 밤) ---------- */
ab_defHouse('b:boathouse', 96, 62, 48, 59, {
  wt: 'plank', W: ['#4E5E70', '#8EA2B4', '#C9D7E2', '#E9F1F7', '#FFFFFF'], trim: ['c0', 'c1', 'c2'],
  R: ['t0', 't1', 't2', 't3', 't4'], chx: 12, shut: ['r0', 'r1', 'r2', 'r3', 'r4'], wtrim: ['s4', 'W'],
  flowers: ['y6', 'p3', 'y4'], curt: ['c2', 'c4'], D: AB_R.blue, lamp: 1, signw: 32,
}, {
  front(p, X, Y, n) {
    /* 구명 튜브: 깃대에 걸어 둠 */
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d > 3.8 || d < 1.8) continue; const q = ((Math.atan2(y, x) + 7) / (Math.PI / 2) | 0) % 2; p.px(X - 39 + x, Y - 22 + y, q ? 'W' : 'r3'); }
    /* 노 두 개 (오른쪽 벽에 기대어) */
    p.line(X + 27, Y - 1, X + 22, Y - 30, 'w3'); p.line(X + 28, Y - 1, X + 23, Y - 30, 'w2'); p.rect(X + 21, Y - 34, 3, 5, 'w4');
    p.line(X + 31, Y - 1, X + 28, Y - 28, 'w3'); p.rect(X + 27, Y - 32, 3, 5, 'r3');
    /* 밧줄 타래 + 상자 */
    const rx = X + 38; p.oval(rx, Y - 2.5, 4, 2.5, 'd4'); p.oval(rx, Y - 3, 2.4, 1.4, 'd3'); p.px(rx - 1, Y - 3, 'd2'); p.hl(rx - 3, Y - 4, 3, 'd5');
    ab_crate(p, X + 38, Y - 4); ab_crate(p, X + 43, Y);
    ab_barrel(p, X - 33, Y); ab_crate(p, X - 27, Y);
    /* 깃대 + 삼각기 */
    const fx = X - 44; p.vl(fx, Y - 40, 40, 's2'); p.vl(fx + 1, Y - 40, 40, 's1'); p.px(fx, Y - 41, 'y4');
    p.map(['rrrrr..', 'rWWrrrr', 'rrrr...'], { r: 'r3', W: 'W' }, fx + 2, Y - 39);
  },
}, 32);

/* ---------- 바닷가 수산시장 (낮 · 밤) ---------- */
ab_defHouse('b:fishmkt', 96, 62, 48, 59, {
  wt: 'plank', W: ['#3E3A44', '#7A6A62', '#B09482', '#D4B8A0', '#EED8C0'], trim: ['w0', 'w1', 'w2'], R: AB_R.steel, chx: -12,
  awning: ['c2', 'W', 'W', 'c1'], wtrim: ['s4', 'W'], flowers: ['y6', 'c3', 'y4'], curt: ['c2', 'c4'], D: AB_R.wood, lamp: 1, signw: 30,
}, {
  front(p, X, Y) {
    /* 얼음 생선 상자 (왼쪽 · 오른쪽 좌판) */
    for (const bx of [X - 40, X + 30]) {
      p.rect(bx, Y - 9, 12, 6, 'w2'); p.hl(bx, Y - 9, 12, 'w4'); p.vl(bx + 11, Y - 9, 6, 'w1'); p.vl(bx + 1, Y - 3, 3, 'w1'); p.vl(bx + 10, Y - 3, 3, 'w1');
      p.hl(bx + 1, Y - 10, 10, 's6'); p.hl(bx + 1, Y - 11, 10, 'b5');
      for (let k = 0; k < 3; k++) { const fx = bx + 1 + k * 4; p.hl(fx, Y - 12, 3, k === 1 ? 'r4' : 'c3'); p.px(fx + 3, Y - 12, k === 1 ? 'r3' : 'c2'); p.px(fx, Y - 13, 's4'); }
    }
    ab_barrel(p, X + 44, Y);
    /* 그물 걸이 */
    const rx = X - 46; p.vl(rx, Y - 22, 22, 'w2'); p.vl(rx + 1, Y - 22, 22, 'w1'); p.hl(rx, Y - 22, 8, 'w3');
    for (let y = Y - 21; y < Y - 8; y += 2) for (let x = rx + 2; x < rx + 8; x += 2) { p.px(x, y, 'd4'); p.px(x + 1, y + 1, 'd3'); }
  },
}, 30);

/* ---------- 부두 매표소 ---------- */
pxDef('w:kiosk', 34, 40, 17, 37, p => {
  const X = 17, Y = 37;
  ab_clap(p, X - 12, Y - 20, 24, 20, ['#4E5E70', '#8EA2B4', '#C9D7E2', '#E9F1F7', '#FFFFFF'], 2);
  p.vl(X - 12, Y - 20, 20, 'c1'); p.vl(X + 11, Y - 20, 20, 'c0');
  /* 창구 */
  p.rect(X - 8, Y - 16, 16, 8, 'w1'); p.rect(X - 7, Y - 15, 14, 6, 'b1'); p.px(X - 6, Y - 14, 'b4'); p.px(X - 5, Y - 15, 'b4');
  p.hl(X - 9, Y - 8, 18, 'w4'); p.hl(X - 9, Y - 7, 18, 'w2');
  /* 줄무늬 차양 지붕 */
  for (let j = 0; j < 7; j++) for (let x = X - 15 + j; x < X + 15 - j; x++) p.px(x, Y - 21 - j, ((x - X + 30) >> 2) % 2 ? 'r3' : 'W');
  for (let x = X - 15; x < X + 15; x++) { p.px(x, Y - 20, (((x - X + 30) >> 2) % 2) ? 'r2' : 's5'); if ((x & 1) === 0) p.px(x, Y - 19, (((x - X + 30) >> 2) % 2) ? 'r2' : 's5'); }
  p.rect(X - 2, Y - 31, 4, 3, 'y3'); p.px(X - 2, Y - 31, 'y5');
  /* 이름판 */
  ab_plate(p, X, Y - 4, 22, 7, AB_R.tan);
  p.outline('o');
  ab_shadow(p, X, Y, 14, 2.5);
});
pxLabel('w:kiosk', 17, 33, 22);

/* ---------- 돛단배 (시장 배) ---------- */
pxDef('w:boat', 44, 40, 22, 34, p => {
  const X = 22, Y = 34;
  /* 선체 */
  for (let x = -17; x <= 17; x++) {
    const t = Math.abs(x) / 17, top = Y - 7 + Math.round(t * t * -3), bot = Y - Math.round(t * 4);
    for (let y = top; y <= bot; y++) p.px(X + x, y, y === top ? 'w4' : y === top + 1 ? 'W' : y < top + 4 ? (x < -6 ? 'c3' : 'c2') : y === bot ? 'c0' : 'c1');
  }
  for (let x = -16; x <= 16; x += 4) p.px(X + x, Y - 4, 'W');
  /* 돛대 + 돛 */
  p.vl(X - 1, Y - 34, 28, 'w1'); p.vl(X, Y - 34, 28, 'w2');
  for (let j = 0; j < 22; j++) { const w = Math.round(j * .62); for (let i = 1; i <= w; i++) p.px(X + i, Y - 32 + j, i === w ? 's4' : (j % 6 < 3 && i > 2 ? 'r3' : 'W')); }
  for (let j = 0; j < 14; j++) { const w = Math.round(j * .5); for (let i = 1; i <= w; i++) p.px(X - 1 - i, Y - 22 + j, i === w ? 's4' : 's6'); }
  p.map(['yyy', 'yy.'], { y: 'y3' }, X, Y - 36);
  p.outline('o');
});

/* ---------- 해변 소품 ---------- */
for (const v of [0, 1]) pxDef('w:umb:' + v, 30, 32, 13, 29, p => {
  const C = v ? ['t2', 'W'] : ['r3', 'W'], D = v ? ['t1', 's5'] : ['r2', 's5'];
  /* 수건 */
  p.rect(16, 25, 12, 5, v ? 'y4' : 'c3'); for (let x = 16; x < 28; x += 3) p.vl(x, 25, 5, v ? 'y5' : 'c4'); p.hl(16, 29, 12, v ? 'y2' : 'c2');
  /* 기둥 */
  p.vl(13, 8, 22, 'w1'); p.vl(14, 8, 22, 'w3');
  /* 우산 */
  for (let j = 0; j < 8; j++) { const hw = Math.round(2 + j * 1.6); for (let x = 13 - hw; x <= 14 + hw; x++) { const k = Math.floor((x - 13 + 20) / 4) % 2; p.px(x, 2 + j, j === 7 ? (k ? D[1] : D[0]) : (k ? C[1] : C[0])); } }
  for (let x = 1; x < 27; x++) if ((x & 1) === 0 && p.get(x, 9)) p.px(x, 10, Math.floor((x - 13 + 20) / 4) % 2 ? D[1] : D[0]);
  p.rect(13, 0, 2, 2, 'y3');
  p.outline('o');
  p.shadow(10, 29, 9, 2, .25);
});
pxDef('w:chair', 18, 14, 9, 12, p => {
  for (let i = 0; i < 9; i++) { p.px(4 + i, 11 - Math.round(i * .9), 'w2'); p.px(4 + i, 12 - Math.round(i * .9), 'w1'); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) p.px(5 + i, 7 - Math.round(i * .9) + j + 1, j % 2 ? 'c3' : 'W');
  p.line(3, 12, 6, 8, 'w1'); p.line(13, 12, 11, 4, 'w1'); p.hl(3, 12, 12, 'w2');
  p.outline('o'); p.shadow(9, 12, 7, 1.5, .25);
});
pxDef('w:castle', 18, 16, 9, 14, p => {
  const S = ['d3', 'd4', 'd5', 'd6'];
  p.rect(3, 8, 12, 6, S[2]); p.hl(3, 8, 12, S[3]); p.vl(14, 8, 6, S[1]);
  for (const x of [3, 11]) { p.rect(x, 4, 4, 5, S[2]); p.hl(x, 4, 4, S[3]); p.px(x, 3, S[2]); p.px(x + 2, 3, S[2]); }
  p.rect(7, 2, 4, 7, S[2]); p.hl(7, 2, 4, S[3]); p.px(7, 1, S[2]); p.px(9, 1, S[2]);
  p.rect(8, 10, 2, 4, S[0]); p.vl(9, -2 + 3, 3, 'w1'); p.map(['rr', 'r.'], { r: 'r3' }, 10, 0);
  p.outline('d1'); p.shadow(9, 14, 8, 1.6, .25);
});
pxDef('w:buoy', 10, 12, 5, 10, p => {
  p.vl(4, 0, 3, 's1'); p.px(4, 0, 'y4');
  p.rect(2, 3, 6, 6, 'r3'); p.hl(2, 5, 6, 'W'); p.hl(2, 6, 6, 'W'); p.vl(2, 3, 6, 'r4'); p.vl(7, 3, 6, 'r2'); p.px(2, 5, 'W'); p.px(7, 5, 's4'); p.px(7, 6, 's4');
  p.outline('o');
  p.hl(0, 10, 10, 'b6'); p.px(1, 11, 'b5'); p.px(8, 11, 'b5');
});
for (const f of [0, 1]) pxDef('w:gull:' + f, 11, 6, 5, 3, p => {
  if (f) p.map(['...........', '.ss.....ss.', '...sWWWs...', '....WWo....', '...........'], { s: 's3', W: 'W', o: 'y3' }, 0, 0);
  else p.map(['ss.......ss', '.sW.....Ws.', '..sWWWWWs..', '....WWo....', '...........'], { s: 's3', W: 'W', o: 'y3' }, 0, 0);
});
for (const f of [0, 1]) pxDef('w:crab:' + f, 9, 6, 4, 5, p => {
  p.map(f ? ['r.....r', 'rr...rr', '.rRRRr.', 'rRRRRRr', '.r.r.r.'] : ['.r...r.', 'rr...rr', '.rRRRr.', 'rRRRRRr', 'r.r.r.r'], { r: '#B84A2A', R: '#E06A40' }, 1, 0);
  p.px(3, 2, 'o'); p.px(5, 2, 'o');
});
/* 바닥에 찍는 작은 것들 */
pxDef('w:shell:0', 5, 4, 2, 3, p => { p.map(['.pp.', 'pPPp', 'pPPp', '.ss.'], { p: 'p4', P: 'p5', s: 'p3' }); });
pxDef('w:shell:1', 5, 4, 2, 3, p => { p.map(['.WW.', 'WsWs', 'sWsW', '.ss.'], { W: 'y6', s: 'd5' }); });
pxDef('w:shell:2', 5, 5, 2, 3, p => { p.map(['..y..', '.yYy.', 'yYYYy', '.y.y.'], { y: 'y2', Y: 'y3' }); });
pxDef('w:shell:3', 4, 3, 2, 2, p => { p.map(['.ww', 'wWw', 'ww.'], { w: 's4', W: 's6' }); });
pxDef('w:star', 5, 5, 2, 2, p => { p.map(['..r..', 'rrRrr', '.rRr.', '.r.r.'], { r: 'r3', R: 'r4' }); });
pxDef('w:weed', 7, 3, 3, 2, p => { p.map(['.g.t..', 'gGgtTt', '.ggtt.'], { g: 'g1', G: 'g2', t: 't1', T: 't2' }); });
pxDef('w:drift', 14, 5, 7, 3, p => { p.line(1, 3, 12, 1, 'd4'); p.line(1, 4, 12, 2, 'd3'); p.line(2, 4, 12, 3, 'd2'); p.px(5, 1, 'd4'); p.px(4, 0, 'd3'); p.outline('w1'); });

/* ---------- 바닷물고기 아이콘 ---------- */
ai_fishDef('mackerel', { x0: 3, x1: 14, cy: 8, h: 2.8, back: '#2E6A8A', body: '#8CB8C8', light: '#C8E2EA', belly: '#F2F6F8', fin: '#7A9AAA', finD: '#3E5E70', pt: .45 }, p => {
  for (let x = 4; x < 12; x++) { if (p.get(x, 6)) p.px(x, 6, (x >> 1) % 2 ? '#1E4A62' : '#3E86A6'); if ((x & 1) && p.get(x, 7)) p.px(x, 7, '#1E4A62'); }
});
ai_fishDef('snapper', { x0: 4, x1: 14, cy: 8, h: 4.2, back: '#C8485A', body: '#F07A84', light: '#FFB0B4', belly: '#FFE4DC', fin: '#E86A78', finD: '#A83040', dorsal: 'spiny', scales: true, pt: .5, k: 1.2 }, p => {
  [[7, 6], [9, 5], [11, 6], [8, 8]].forEach(([x, y]) => p.get(x, y) && p.px(x, y, '#7AD0F0'));
}, true);
ai_fishDef('tuna', { x0: 3, x1: 14, cy: 8, h: 3.6, back: '#1E2E5A', body: '#5A78A8', light: '#9AB2D2', belly: '#E8EEF4', fin: '#F2C84A', finD: '#3A4A78', tail: 'shark', dorsal: 'tall', pt: .5, k: 1.15 }, (p, r) => {
  for (let x = 5; x < 12; x += 2) p.px(x, r.bots[x] + 1, 'y4');
  for (let x = 5; x < 12; x++) if (p.get(x, 8)) p.px(x, 8, '#B8C8DC');
}, true);
/* 광어: 납작하게 위에서 본 모양 */
pxDef('item:flounder', 16, 16, 8, 8, p => {
  p.oval(8.5, 8, 5.8, 4.2, '#9A7A54'); p.oval(8, 7.4, 4.6, 3, '#B8946A');
  for (let x = 3; x <= 14; x++) { p.px(x, 3 + (x % 2), '#C8A87A'); p.px(x, 12 - (x % 2), '#C8A87A'); }
  p.map(['F..', 'FF.', 'Ff.', 'FF.', 'F..'], { F: '#7A5A38', f: '#9A7A54' }, 0, 6);
  [[6, 6], [9, 9], [11, 6], [7, 9]].forEach(([x, y]) => p.px(x, y, '#6A4A2A'));
  p.px(11, 7, 'o'); p.px(12, 6, 'o'); p.px(11, 6, 'W'); p.px(12, 5, 'W');
  p.outline('o');
});
pxDef('item:squid', 16, 16, 8, 8, p => {
  p.map([
    '................',
    '.......pp.......',
    '......pPPp......',
    '.....pPPPPp.....',
    '....ppPhPPpp....',
    '.....pPhPPp.....',
    '.....pPPPPp.....',
    '.....pPPPPp.....',
    '.....pWoWop.....',
    '.....pPPPPp.....',
    '....p.pPPp.p....',
    '...p..p..p..p...',
    '...p.p....p.p...',
    '....p......p....',
    '................',
    '................'], { p: '#D86A8A', P: '#F2A0B4', h: '#FFE0E8', W: 'W', o: 'o' });
  p.outline('#5A1E34');
}, 0);
pxDef('item:conch', 16, 16, 8, 8, p => {
  p.map([
    '................',
    '................',
    '......dd........',
    '.....dDDd.......',
    '....dDhDDd......',
    '...dDDdDDDd.....',
    '..dDhDDdDDDd....',
    '..dDDdDDDDDDd...',
    '...dDDDdDDppPp..',
    '....ddDDDDpPPPp.',
    '......ddDDpPPp..',
    '........dddpp...',
    '................',
    '................',
    '................',
    '................'], { d: 'd3', D: 'd5', h: 'd6', p: 'p3', P: 'p5' });
  p.outline('o');
});

/* ===================================================================
   바닥 생성 도우미 (엔진 pxGround에서 부름)
   =================================================================== */
/* 부두 · 낚시 잔교 · 조수 웅덩이 (픽셀 버퍼에 직접) */
function pxSeaGround(B, W, H, T, sk, C, hash, cWr, cSr) {
  const win = sk === 'wi';
  const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < W && py < H) B[py * W + px] = C(c); };
  const dk = (px, py, f) => { if (px < 0 || py < 0 || px >= W || py >= H) return; const v = B[py * W + px], r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255; B[py * W + px] = ((255 << 24) | (Math.round(b * f) << 16) | (Math.round(g * f) << 8) | Math.round(r * f)) >>> 0; };
  const WD = win ? ['w1', 'w2', '#9A8A80', '#B8AAA0', '#D8D0C8'] : ['w1', 'w2', 'w3', 'w4', 'w5'];
  /* 나무 잔교: x0~x1 (타일), 가운데 y, 폭 wd(px) */
  const deck = (x0, x1, y, wd, tip) => {
    const a = Math.round(x0 * T), b = Math.round(x1 * T), cy = Math.round(y * T), top = cy - (wd >> 1) - 2, bot = top + wd;
    for (let px = a; px < b; px++) {
      const pl = (px - a) % 5 === 4;
      for (let py = top; py < bot; py++) put(px, py, pl ? (py === top ? WD[3] : WD[1]) : py === top ? WD[4] : py === top + 1 ? WD[3] : py >= bot - 2 ? WD[1] : WD[2]);
      if (!pl && hash(px, top) < .12) put(px, top + 2 + ((hash(px, 9) * (wd - 4)) | 0), WD[1]);
      put(px, bot, WD[0]); put(px, bot + 1, 'w0');
      for (let k = 2; k < 5; k++) dk(px, bot + k, .78);
      if ((px - a) % 16 === 6) { for (let k = 2; k < 6; k++) { put(px, bot + k, 'w1'); put(px + 1, bot + k, 'w0'); } put(px - 1, bot + 6, '#E4FAFF'); put(px + 2, bot + 6, '#E4FAFF'); }
      if ((px - a) % 32 === 14) { put(px, top - 1, 'w0'); put(px + 1, top - 1, 'w0'); put(px, top - 2, WD[2]); put(px + 1, top - 2, WD[1]); }
    }
    if (tip) { /* 끝 발판 */
      const t0 = b - 20;
      for (let px = t0; px < b + 2; px++) for (let py = top - 6; py < bot + 3; py++) { const pl = (px - t0) % 4 === 3; put(px, py, pl ? WD[0] : py === top - 6 ? WD[4] : py >= bot + 1 ? WD[1] : WD[2]); }
      for (let px = t0; px < b + 2; px++) { put(px, bot + 3, 'w0'); for (let k = 4; k < 7; k++) dk(px, bot + k, .78); }
      for (const px of [t0, b + 1]) for (let py = top - 6; py < bot + 3; py++) put(px, py, WD[0]);
      for (const [px, py] of [[t0 + 2, top - 5], [b - 1, top - 5], [t0 + 2, bot + 1], [b - 1, bot + 1]]) { put(px, py, 'w0'); put(px + 1, py, 'w0'); put(px, py - 1, WD[3]); }
    }
  };
  deck(coastW(PIER.y) - 1.9, PIER.x1, PIER.y, 14, true);
  deck(coastW(JETTY.y) - 1.2, coastW(JETTY.y) + JETTY.len, JETTY.y, 11, true);
  /* 조수 웅덩이: 물가 바로 안쪽 모래 위 */
  const pools = [[18.6, -1.0, .62, .3], [28.4, -1.15, .95, .42], [31.6, -.9, .55, .28]];
  for (const [y0, dx, rx, ry] of pools) {
    const cx = coastW(y0) + dx;
    for (let py = Math.floor((y0 - ry * 1.5) * T); py <= Math.ceil((y0 + ry * 1.5) * T); py++) for (let px = Math.floor((cx - rx * 1.4) * T); px <= Math.ceil((cx + rx * 1.4) * T); px++) {
      const x = (px + .5) / T, y = (py + .5) / T, e = ((x - cx) / rx) ** 2 + ((y - y0) / ry) ** 2 + (hash(px >> 1, py >> 1) - .5) * .12;
      if (e < .5) put(px, py, win ? '#86AFC6' : hash(px, py) < .08 ? '#B8F0E4' : '#6ED0CB');
      else if (e < .85) put(px, py, win ? '#A9CAD8' : '#9BE5D4');
      else if (e < 1.05) put(px, py, win ? '#A0988D' : '#B8925E');
      else if (e < 1.5 && !(x > coastW(y))) put(px, py, win ? '#B1AA9F' : ((px + py) & 1) ? '#CBA770' : '#D6B67C');
    }
  }
}
/* 스프라이트 찍기: 바위 · 조개 · 해초 · 유목 · 불가사리 */
function pxSeaStamps(g, stamp, sk, r2) {
  const win = sk === 'wi', avoid = (x, y) => Math.abs(y - PIER.y) < 1 || Math.abs(y - JETTY.y) < .9 || Math.hypot(x - 79.6, (y - 6.4) * 1.4) < 2 || (x > 70 && x < 76.6 && y > 19.6 && y < 23.4) || (x > 74.4 && x < 77.2 && y > 10 && y < 12) || (x > 75.8 && x < 79 && y > 14.6 && y < 17.4) || (x > 74.4 && x < 79.4 && y > 24.2 && y < 30.8);
  /* 곶 · 웅덩이 둘레 바위 */
  for (const [y, dx, k] of [[3.4, .1, 2], [4.4, .5, 1], [7.6, .2, 2], [8.6, -.1, 0], [9.0, .35, 1], [10.6, -.55, 0], [18.0, -.3, 0], [19.1, -.2, 1], [27.6, -.4, 2], [29.0, -.2, 1], [31.2, -.3, 1], [1.4, -.2, 1]]) stamp('rock:' + k, coastW(y) + dx, y);
  for (const [y, dx] of [[10.0, -1.0], [28.5, -1.3]]) stamp('w:star', coastW(y) + dx, y);
  /* 해초 · 유목: 물가 */
  for (let i = 0; i < 26; i++) { const y = 1 + r2() * (WH - 2), x = coastW(y) - .25 - r2() * .3; if (!avoid(x, y)) stamp('w:weed', x, y); }
  for (const y of [15.2, 26.2, 33.0]) { const x = coastW(y) - .8; if (!avoid(x, y)) stamp('w:drift', x, y); }
  /* 조개: 마른 모래 */
  for (let i = 0, n = win ? 14 : 48; i < n; i++) { const y = .8 + r2() * (WH - 1.6), cs = coastS(y), cw = coastW(y), x = cs + .3 + r2() * Math.max(.1, cw - cs - 1); if (!avoid(x, y)) stamp('w:shell:' + ((r2() * 4) | 0), x, y); }
}
