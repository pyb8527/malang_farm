/* ===================================================================
   art_nature.js — 자연 · 소품 · 장식 스프라이트 팩 (v6 "도트 마을")
   - 나무/덤불은 계절 변형 :sp :su :au :wi
   - 모든 월드 스프라이트 앵커 = 바닥 가운데(땅에 닿는 점)
   - 보조 함수는 an_ 접두어
   =================================================================== */

/* ---------- 공통 보조 ---------- */
// 그림자: 오른쪽 아래로 살짝 밀림. outline() 뒤에 호출
function an_shadow(p, cx, cy, rx, ry, a) { p.shadow(cx + 1, cy, rx, ry, a || .3); }
// 띠 그림자 (타일 이음용, 가로 전체)
function an_shadowBand(p, y0, y1, a) {
  const v = pxC('#1A1420' + Math.round((a || .25) * 255).toString(16).padStart(2, '0'));
  for (let y = y0; y <= y1; y++) for (let x = 0; x < p.w; x++) if (!p.get(x, y)) p.B[y * p.w + x] = v;
}
// 빛 받은 덩어리: R = [외곽, 어두움, 중간, 밝음, 하이라이트]. 빛은 왼쪽 위
function an_lit(p, cx, cy, rx, ry, R, cut) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    if (cut != null && y > cut) continue;
    const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
    const L = -(nx * .55 + ny * .85);
    let i;
    if (L < -.38 || (d > .72 && L < .05)) i = 1;
    else if (L < .22) i = 2;
    else if (L < .62 || d > .55) i = 3;
    else i = 4;
    p.px(x, y, R[i]);
  }
}
// 잎 덩어리: 오른쪽 아래 어두운 초승달, 왼쪽 위 밝은 면(가장자리 살짝 들쭉날쭉)
function an_hash(x, y) { let h = (x * 374761393 + y * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return (h >>> 8) % 1000 / 1000; }
function an_clump(p, cx, cy, rx, ry, R) {
  const ox = Math.max(1, rx * .16), oy = Math.max(1.4, ry * .28);
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny > 1) continue;
    const ax = (x + .5 - cx + ox) / rx, ay = (y + .5 - cy + oy) / ry;
    const j = (an_hash(x, y) - .5) * .35;
    const lx = (x + .5 - (cx - rx * .26)) / (rx * .64), ly = (y + .5 - (cy - ry * .34)) / (ry * .56);
    const hx = (x + .5 - (cx - rx * .36)) / (rx * .3), hy = (y + .5 - (cy - ry * .52)) / (ry * .26);
    let c;
    if (ax * ax + ay * ay > 1 + j * .5) c = R[1];
    else if (hx * hx + hy * hy <= 1 + j) c = R[4];
    else if (lx * lx + ly * ly <= 1 + j) c = R[3];
    else c = R[2];
    p.px(x, y, c);
  }
}
// 불투명 픽셀 위에만 칠하기
function an_on(p, x, y, c) { if (p.get(x, y)) p.px(x, y, c); }
// 색 램프에서 한 단계 어둡게 (영역 안)
function an_darken(p, x0, y0, x1, y1, R, test) {
  const ids = R.map(pxC);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const v = p.get(x, y), i = ids.indexOf(v);
    if (i > 1 && (!test || test(x, y))) p.px(x, y, R[i - 1]);
  }
}
// 잎 결: 밝은 면에 작은 잎 모양, 중간 면에 잎 경계
function an_leafTex(p, x0, y0, x1, y1, R, n) {
  const c2 = pxC(R[2]), c3 = pxC(R[3]);
  for (let k = 0; k < n; k++) {
    const x = x0 + ((p.rnd() * (x1 - x0)) | 0), y = y0 + ((p.rnd() * (y1 - y0)) | 0), v = p.get(x, y);
    if (v === c3 && p.get(x + 1, y) === c3 && p.get(x, y + 1) === c3) { p.px(x, y, R[4]); p.px(x + 1, y + 1, R[2]); }
    else if (v === c2 && p.get(x + 1, y) === c2 && p.get(x - 1, y) === c2 && p.get(x, y + 1) === c2) { p.px(x, y, R[1]); p.px(x - 1, y - 1, R[3]); }
  }
}
// 나무 기둥 (뿌리 퍼짐)
function an_trunk(p, cx, top, base, hw, R) {
  for (let y = top; y <= base; y++) {
    const f = base - y, h = hw + (f < 2 ? 2 - f : 0) + (f === 0 ? 0 : 0);
    for (let x = cx - h; x < cx + h; x++) {
      const u = (x + .5 - (cx - h)) / (2 * h);
      p.px(x, y, u < .3 ? R[3] : u < .72 ? R[2] : R[1]);
    }
  }
  for (let y = top + 2; y < base - 1; y++) if (y % 4 !== 0) p.px(cx, y, R[1]);
  for (let y = top + 4; y < base - 3; y += 5) p.px(cx - hw + 1, y, R[2]);
  p.px(cx - 2, base, R[1]); p.px(cx + 1, base, R[1]); p.px(cx - 3, base - 1, R[2]);
  for (let x = cx - hw; x < cx + hw; x++) { p.px(x, top, R[0]); p.px(x, top + 1, R[1]); }
}
// 두께 있는 가지 (재귀)
function an_branch(p, x, y, ang, len, th, dep, R) {
  const x2 = Math.round(x + Math.cos(ang) * len), y2 = Math.round(y + Math.sin(ang) * len);
  if (th >= 2) { p.line(x, y, x2, y2, R[2]); p.line(x + 1, y, x2 + 1, y2, R[1]); p.line(x, y - 1, x2, y2 - 1, R[3]); }
  else p.line(x, y, x2, y2, R[2]);
  if (dep <= 0) return;
  const s = .38 + p.rnd() * .25;
  an_branch(p, x2, y2, ang - s, len * (.62 + p.rnd() * .15), th - 1, dep - 1, R);
  an_branch(p, x2, y2, ang + s, len * (.62 + p.rnd() * .15), th - 1, dep - 1, R);
}
// 눈 덮기: 윗면이 노출된 가로 성분 픽셀 위에 눈
function an_snowcap(p, x0, y0, x1, y1, c1, c2, horiz) {
  const L = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!p.get(x, y) || p.get(x, y - 1)) continue;
    if (horiz && !(p.get(x - 1, y) || p.get(x + 1, y))) continue;
    L.push([x, y]);
  }
  for (const [x, y] of L) { p.px(x, y - 1, c1); if (c2) p.px(x, y, c2); }
}
// 나무 판자 기둥(세로): R = [어두움, 중간, 밝음]
function an_post(p, x, y, w, h, R) {
  R = R || ['w1', 'w2', 'w3'];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.px(x + i, y + j, i === 0 && w > 1 ? R[2] : i === w - 1 && w > 2 ? R[0] : R[1]);
  if (w > 1) p.px(x, y, R[2]);
}
// 가로 판자: 위 밝음, 아래 어두움
function an_plank(p, x, y, w, h, R) {
  R = R || ['w1', 'w2', 'w3', 'w4'];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.px(x + i, y + j, j === 0 ? R[3] : j === h - 1 ? R[1] : R[2]);
  for (let i = 3; i < w - 2; i += 7) p.px(x + i + (y % 3), y + ((h / 2) | 0), R[1]);
}
// 작은 꽃: 십자 꽃잎 + 중앙
function an_bloom(p, x, y, c, c2, ctr) {
  p.px(x, y - 1, c); p.px(x - 1, y, c); p.px(x + 1, y, c2 || c); p.px(x, y + 1, c2 || c); p.px(x, y, ctr || 'y4');
}

/* ---------- 계절 팔레트 ---------- */
const AN_OAK = {
  sp: [['g1', 'g2', 'g3', 'g4', 'g5'], ['g1', 'g2', 'g3', 'g4', 'g5'], ['g1', 'g3', 'g4', 'g5', 'g6']],
  su: [['g0', 'g1', 'g2', 'g3', 'g4'], ['g0', 'g1', 'g2', 'g3', 'g4'], ['g0', 'g1', 'g2', 'g3', 'g4']],
  au: [['y0', 'y1', 'y2', 'y3', 'y4'], ['r0', 'r1', 'r2', 'r3', 'r4'], ['y0', 'y2', 'y3', 'y4', 'y5']],
};
const AN_TRUNK = ['w0', 'w1', 'w2', 'w3', 'w4'];
const AN_OAKB = [
  [[20, 10, 9, 7], [12, 15, 8, 7], [28, 15, 8, 7], [20, 17, 10, 8], [11, 24, 7, 6], [29, 24, 7, 6], [20, 27, 9, 6]],
  [[20, 7, 7, 6], [14, 13, 7, 6], [26, 12, 7, 6], [20, 18, 9, 7], [12, 23, 7, 6], [28, 23, 7, 6], [20, 28, 8, 5]],
  [[15, 11, 8, 6], [26, 10, 7, 6], [9, 19, 7, 6], [31, 19, 7, 6], [20, 18, 10, 8], [13, 26, 8, 5], [27, 26, 8, 5], [20, 29, 7, 4]],
];

// 둥근 활엽수 본체 (공통). blobs 좌표는 40폭 기준, dy로 세로 이동
function an_roundTree(p, blobs, R, trunkTop, base, dy) {
  an_trunk(p, 20, trunkTop, base, 3, AN_TRUNK);
  for (const b of blobs) an_clump(p, b[0], b[1] + dy, b[2] + .5, b[3] + .5, R);
  let maxY = 0; for (const b of blobs) maxY = Math.max(maxY, b[1] + dy + b[3]);
  an_leafTex(p, 2, 2 + dy, 38, maxY, R, 40);
  // 아랫면 한 단계 어둡게
  an_darken(p, 0, maxY - 3, 39, maxY + 1, R, (x, y) => !p.get(x, y + 2) || y >= maxY - 1);
}
// 겨울 맨가지 나무: 굵은 가지(외곽선) + 가는 잔가지(외곽선 없음)
const AN_LIMBS = [
  { m: [[[20, 32], [16, 24], [11, 17], [8, 10]], [[21, 32], [25, 24], [29, 18], [32, 11]], [[20, 31], [20, 22], [19, 14], [21, 6]]],
    t: [[[11, 17], [5, 15]], [[8, 10], [4, 7]], [[8, 10], [10, 4]], [[16, 24], [11, 23]], [[19, 14], [14, 9]], [[19, 14], [24, 10]], [[21, 6], [18, 2]], [[21, 6], [25, 3]], [[29, 18], [35, 17]], [[32, 11], [36, 7]], [[32, 11], [29, 5]], [[25, 24], [31, 24]], [[14, 9], [12, 5]], [[24, 10], [27, 6]]] },
  { m: [[[20, 32], [17, 23], [13, 15], [12, 7]], [[21, 32], [26, 25], [31, 21]], [[20, 31], [22, 21], [24, 13], [27, 6]]],
    t: [[[13, 15], [7, 12]], [[12, 7], [9, 3]], [[12, 7], [15, 3]], [[17, 23], [10, 21]], [[31, 21], [36, 18]], [[31, 21], [34, 25]], [[24, 13], [30, 12]], [[24, 13], [19, 8]], [[27, 6], [25, 2]], [[27, 6], [31, 3]], [[7, 12], [5, 8]], [[30, 12], [34, 9]], [[19, 8], [18, 3]]] },
  { m: [[[20, 32], [14, 26], [8, 22], [4, 17]], [[21, 32], [27, 26], [33, 21], [36, 16]], [[20, 31], [18, 22], [16, 13]], [[20, 30], [23, 20], [25, 11]]],
    t: [[[4, 17], [3, 12]], [[8, 22], [7, 16]], [[36, 16], [37, 11]], [[33, 21], [32, 15]], [[16, 13], [12, 8]], [[16, 13], [17, 6]], [[25, 11], [22, 5]], [[25, 11], [29, 6]], [[14, 26], [12, 21]], [[27, 26], [29, 21]], [[12, 8], [10, 4]], [[29, 6], [31, 2]]] },
];
function an_limbLine(p, pts, th, R) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], t = th - (i > 0 ? 1 : 0);
    if (t >= 3) p.line(x0 - 1, y0, x1 - 1, y1, R[3]);
    if (t >= 2) p.line(x0 + 1, y0, x1 + 1, y1, R[1]);
    p.line(x0, y0, x1, y1, R[2]);
    if (t >= 2) p.line(x0, y0 - 1, x1, y1 - 1, R[3]);
  }
}
function an_bareTree(p, base, top, R, v) {
  const L = AN_LIMBS[v || 0];
  an_trunk(p, 20, top, base, 3, AN_TRUNK);
  for (let x = 18; x < 22; x++) { p.px(x, top, R[2]); p.px(x, top + 1, R[2]); } p.px(18, top, R[3]);
  for (const m of L.m) an_limbLine(p, m, 3, R);
}
function an_bareTwigs(p, v, snow) {
  const L = AN_LIMBS[v || 0];
  for (const t of L.t) { const [a, b] = t; p.line(a[0], a[1], b[0], b[1], 'w1'); if (snow && Math.abs(b[1] - a[1]) < Math.abs(b[0] - a[0])) { p.px(Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2) - 1, 's6'); } }
  if (snow) for (const m of L.m) { const e = m[m.length - 1]; p.px(e[0], e[1] - 1, 'W'); }
}
function an_snowMound(p, cx, y, rx) {
  p.oval(cx, y - .5, rx, 1.6, 's4'); p.oval(cx - .5, y - 1, rx - 1, 1.3, 's5'); p.oval(cx - 1.5, y - 1.2, rx - 3, 1, 's6');
  p.px(cx - rx + 2, y - 2, 's6'); p.px(cx + 3, y - 2, 's5');
}

/* ---------- 참나무(둥근 나무) ---------- */
for (let v = 0; v < 3; v++) {
  for (const s of ['sp', 'su', 'au', 'wi']) {
    pxDef(`tree:oak:${v}:${s}`, 40, 52, 20, 49, p => {
      if (s === 'wi') {
        an_bareTree(p, 49, 32, AN_TRUNK, v);
        p.outline('w0');
        an_snowcap(p, 0, 0, 39, 31, 's6', null, true);
        an_bareTwigs(p, v, true);
        // 뿌리 쪽 눈 더미
        an_snowMound(p, 20, 49, 7);
        an_shadow(p, 23, 49, 13, 2.6, .26);
        return;
      }
      const R = AN_OAK[s][v];
      an_roundTree(p, AN_OAKB[v], R, 33, 49, 3);
      if (s === 'sp') {
        const bc = v === 1 ? ['W', 'p5'] : ['p4', 'p5'];
        if (v !== 2) for (let k = 0; k < 22; k++) {
          const x = 4 + ((p.rnd() * 32) | 0), y = 5 + ((p.rnd() * 26) | 0);
          if (p.get(x, y) && p.get(x + 1, y) && p.get(x, y + 1) && p.get(x - 1, y)) { p.px(x, y, bc[1]); p.px(x + 1, y, bc[0]); p.px(x, y + 1, bc[0]); }
        }
      }
      p.outline(R[0]);
      if (s === 'au') for (let k = 0; k < 7; k++) { const x = 9 + ((p.rnd() * 24) | 0); if (!p.get(x, 49)) p.px(x, 48 + (k & 1), R[k % 2 ? 2 : 3]); }
      an_shadow(p, 23, 49, 15, 3, .3);
    });
  }
}

/* ---------- 소나무 ---------- */
const AN_PINE = {
  sp: ['g0', 'g1', 'g2', 'g3', 'g4'],
  su: ['g0', 'g1', 'g2', 'g3', 'g4'],
  au: ['g0', 't0', 'g1', 'g2', 'g3'],
  wi: ['g0', 't0', 't1', 'g1', 'g2'],
};
function an_pineShape(cx, top, bot, hw) {
  return (x, y) => {
    if (y < top) return false;
    const dx = x + .5 - cx, t = Math.min(1, (y - top) / (bot - top)), w = Math.max(.6, hw * Math.pow(t, .85));
    if (Math.abs(dx) > w) return false;
    const u = dx / hw, yb = bot + Math.round(1.6 * (1 - u * u)) + ((((x - cx) % 3) + 3) % 3 === 1 ? 1 : 0);
    return y <= yb;
  };
}
function an_pineTier(p, cx, top, bot, hw, R, snow) {
  const shape = an_pineShape(cx, top, bot, hw);
  if (!snow) for (let y = top; y <= bot + 6; y++) for (let x = cx - hw - 2; x <= cx + hw + 2; x++)
    if (!shape(x, y) && p.get(x, y)) { if (shape(x, y - 1)) p.px(x, y, R[0]); else if (shape(x, y - 2)) p.px(x, y, R[1]); }
  for (let y = top; y <= bot + 3; y++) for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
    if (!shape(x, y)) continue;
    const t = Math.max(.01, Math.min(1, (y - top) / (bot - top))), w = Math.max(.6, hw * Math.pow(t, .85)), nx = (x + .5 - cx) / w;
    let c = nx < -.38 ? 3 : nx < .22 ? 2 : 1;
    if (!shape(x, y + 2) && c > 1 && nx > -.6) c--;
    if (!shape(x - 1, y) && y < bot && y > top + 1) c = 4;
    p.px(x, y, R[c]);
  }
  // 바늘잎 결: 짧은 획
  for (const [fx, dy, c] of [[-.62, -2, 4], [-.35, -4, 4], [-.1, -1, 3], [.25, -3, 1], [.5, -1, 1]]) {
    const x = Math.round(cx + fx * hw), y = bot + dy;
    if (shape(x, y) && shape(x + 1, y)) { p.px(x, y, R[c]); p.px(x + 1, y + 1, R[c]); }
  }
  return shape;
}
// 겨울: 층 사이로 보이는 눈 띠 (불규칙)
function an_pineSnow(p, cx, T) {
  for (let k = 1; k < T.length; k++) {
    const [top, bot, hw] = T[k], upper = an_pineShape(cx, top, bot, hw);
    for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
      let y0 = -1; for (let y = top; y < bot + 6; y++) if (upper(x, y) && !upper(x, y + 1)) { y0 = y + 1; break; }
      if (y0 < 0) continue;
      const dx = x + .5 - cx, h = an_hash(x, k);
      const th = dx < -hw * .2 ? 2 + (h > .5 ? 1 : 0) : dx < hw * .55 ? 1 + (h > .6 ? 1 : 0) : (h > .7 ? 1 : 0);
      for (let j = 0; j < th; j++) if (p.get(x, y0 + j)) p.px(x, y0 + j, j === th - 1 && th > 1 ? 's5' : dx < 0 ? 'W' : 's6');
    }
  }
  const [top] = T[T.length - 1];
  for (let y = top; y < top + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) if (p.get(x, y)) p.px(x, y, x < cx ? 'W' : 's5');
  // 왼쪽 비탈 눈
  for (let y = 0; y < p.h - 8; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y) && !p.get(x - 1, y) && x < cx - 1 && an_hash(x, y) < .6) p.px(x, y, 's6');
}
for (let v = 0; v < 2; v++) for (const s of ['sp', 'su', 'au', 'wi']) {
  pxDef(`tree:pine:${v}:${s}`, 32, 56, 16, 53, p => {
    const R = AN_PINE[s];
    an_trunk(p, 16, 42, 53, 2, AN_TRUNK);
    const T = v === 0 ? [[24, 43, 15], [16, 35, 12], [8, 26, 9], [1, 17, 6]] : [[29, 45, 13], [22, 38, 11], [14, 30, 9], [7, 22, 7], [1, 14, 4]];
    for (const [top, bot, hw] of T) an_pineTier(p, 16, top, bot, hw, R, s === 'wi');
    if (s === 'wi') an_pineSnow(p, 16, T);
    if (s === 'sp') for (const [top, bot, hw] of T) for (let i = 0; i < 3; i++) { const x = Math.round(16 - hw * .7 + i * hw * .6), y = bot - 1 + (i % 2); if (p.get(x, y + 1)) { p.px(x, y, 'g5'); p.px(x, y + 1, 'g4'); } }
    if (s === 'au') for (let k = 0; k < 6; k++) { const x = 6 + ((p.rnd() * 20) | 0), y = 12 + ((p.rnd() * 30) | 0); if (p.is(x, y, R[2])) { p.px(x, y, 'y0'); } }
    p.outline(R[0]);
    if (s === 'wi') an_snowMound(p, 16, 53, 6);
    an_shadow(p, 19, 53, 12, 2.6, .3);
  });
}

/* ---------- 사과나무 ---------- */
for (const s of ['sp', 'su', 'au', 'wi']) {
  pxDef(`tree:fruit:${s}`, 40, 50, 20, 47, p => {
    if (s === 'wi') {
      an_bareTree(p, 47, 31, AN_TRUNK, 1);
      p.outline('w0');
      an_snowcap(p, 0, 0, 39, 30, 's6', null, true);
      an_bareTwigs(p, 1, true);
      an_snowMound(p, 20, 47, 7);
      an_shadow(p, 23, 47, 13, 2.6, .26);
      return;
    }
    const R = s === 'sp' ? ['g1', 'g2', 'g3', 'g4', 'g5'] : s === 'au' ? ['g0', 'g1', 'g3', 'y3', 'y4'] : ['g0', 'g1', 'g2', 'g3', 'g4'];
    const B = [[20, 11, 9, 7], [12, 16, 8, 6], [28, 16, 8, 6], [20, 19, 11, 7], [13, 24, 7, 5], [27, 24, 7, 5]];
    an_roundTree(p, B, R, 31, 47, 2);
    if (s === 'sp') for (let k = 0; k < 30; k++) {
      const x = 4 + ((p.rnd() * 32) | 0), y = 4 + ((p.rnd() * 24) | 0);
      if (p.get(x, y) && p.get(x + 1, y) && p.get(x - 1, y) && p.get(x, y + 1) && p.get(x, y - 1)) an_bloom(p, x, y, 'W', 'p4', 'p3');
    }
    if (s === 'su' || s === 'au') for (const [x, y] of [[10, 20], [17, 27], [26, 23], [21, 14], [30, 16], [13, 12], [25, 30]]) {
      p.rect(x, y, 3, 3, 'r2'); p.px(x, y, 'r3'); p.px(x + 1, y, 'r3'); p.px(x, y + 1, 'r3'); p.px(x, y, 'r5'); p.px(x + 2, y + 2, 'r1');
      p.px(x + 1, y - 1, 'w1');
    }
    p.outline(R[0]);
    if (s === 'au') { for (const [x, y] of [[29, 46], [11, 47]]) { p.px(x, y, 'r2'); p.px(x + 1, y, 'r3'); p.px(x, y - 1, 'r3'); } }
    an_shadow(p, 23, 47, 15, 3, .3);
  });
}

/* ---------- 덤불 ---------- */
const AN_BUSHB = [
  [[12, 6, 5, 4], [7, 9, 4.5, 4], [17, 9, 4.5, 4], [9, 12, 5, 3.5], [15, 12, 5, 3.5]],
  [[10, 7, 4.5, 4], [15, 7, 4.5, 4], [5, 10, 4, 3.5], [19, 10, 4, 3.5], [8, 12.5, 5, 3], [16, 12.5, 5, 3]],
  [[13, 6, 5, 4.5], [7, 9, 5, 4.5], [18, 10, 4.5, 4], [10, 12, 5.5, 3.5], [16, 13, 5, 3]],
];
for (let v = 0; v < 3; v++) for (const s of ['sp', 'su', 'au', 'wi']) {
  pxDef(`bush:${v}:${s}`, 24, 18, 12, 16, p => {
    let R = s === 'sp' ? ['g1', 'g2', 'g3', 'g4', 'g5'] : s === 'au' ? (v === 0 ? ['r0', 'r1', 'r2', 'r3', 'r4'] : v === 1 ? ['y0', 'y1', 'y2', 'y3', 'y4'] : ['g0', 'g1', 'g3', 'y3', 'y4']) : s === 'wi' ? (v === 1 ? ['w0', 'w1', 'w2', 'w3', 'd4'] : ['g0', 't0', 't1', 'g1', 'g2']) : ['g0', 'g1', 'g2', 'g3', 'g4'];
    for (const b of AN_BUSHB[v]) an_clump(p, b[0], b[1], b[2] + .3, b[3] + .3, R);
    an_leafTex(p, 1, 1, 23, 15, R, 14);
    an_darken(p, 0, 12, 23, 16, R, (x, y) => !p.get(x, y + 2));
    if (s === 'wi') {
      for (let y = 0; y < 18; y++) for (let x = 0; x < 24; x++) if (p.get(x, y) && (!p.get(x, y - 1) || !p.get(x, y - 2)) && y < 11) p.px(x, y, x < 12 ? 'W' : 's6');
      for (let y = 0; y < 18; y++) for (let x = 0; x < 24; x++) if (p.get(x, y) && !p.get(x, y - 3) && p.get(x, y - 1) && p.get(x, y - 2) && y < 12 && !p.is(x, y, 'W') && !p.is(x, y, 's6')) p.px(x, y, 's4');
    }
    if (v === 2) {
      const bc = s === 'sp' ? ['p3', 'p4', 'p5'] : s === 'au' ? ['r1', 'r2', 'r4'] : s === 'wi' ? ['r1', 'r3', 'r5'] : ['p1', 'r3', 'r5'];
      if (s === 'sp') for (const [x, y] of [[7, 6], [14, 4], [17, 10], [9, 11], [12, 8], [4, 10], [19, 7]]) an_bloom(p, x, y, 'W', 'p4', 'p3');
      else for (const [x, y] of [[6, 7], [13, 4], [17, 9], [9, 11], [12, 8], [4, 11], [19, 6], [15, 12]]) { p.px(x, y, bc[1]); p.px(x + 1, y, bc[1]); p.px(x, y + 1, bc[0]); p.px(x + 1, y + 1, bc[0]); p.px(x, y, bc[2]); }
    } else if (s === 'sp') for (const [x, y] of [[8, 5], [15, 7], [6, 10], [17, 11]]) an_bloom(p, x, y, v ? 'y4' : 'W', v ? 'y3' : 's5', v ? 'y2' : 'y4');
    p.outline(R[0]);
    an_shadow(p, 13, 15.5, 10, 2.2, .3);
  });
}

/* ---------- 바위 · 그루터기 · 통나무 ---------- */
const AN_ROCK = ['s0', 's2', 's3', 's4', 's5'];
pxDef('rock:0', 10, 8, 5, 6, p => {
  an_lit(p, 4.5, 4, 4, 3, AN_ROCK); an_lit(p, 6, 4.5, 3, 2.5, AN_ROCK);
  p.px(3, 2, 's5');
  p.outline('s0'); an_shadow(p, 5.5, 6, 4.5, 1.5);
});
pxDef('rock:1', 14, 11, 7, 9, p => {
  an_lit(p, 6, 5.5, 5, 4, AN_ROCK); an_lit(p, 9.5, 6.5, 3.5, 3, AN_ROCK); an_lit(p, 4, 7, 3, 2.2, AN_ROCK);
  p.px(4, 3, 's5'); p.px(5, 3, 's5'); p.line(7, 4, 8, 6, 's1');
  p.outline('s0'); an_shadow(p, 7.5, 9, 6, 1.8);
});
pxDef('rock:2', 18, 14, 9, 12, p => {
  an_lit(p, 8, 7, 6.5, 5, AN_ROCK); an_lit(p, 12.5, 8, 4.5, 4, AN_ROCK); an_lit(p, 5, 9.5, 4, 2.6, AN_ROCK); an_lit(p, 10, 10, 5, 2.5, AN_ROCK);
  p.hl(5, 3, 3, 's5'); p.px(4, 4, 's5');
  p.line(9, 4, 10, 7, 's1'); p.px(11, 8, 's1'); p.line(14, 6, 15, 8, 's2');
  // 이끼
  for (const [x, y] of [[6, 2], [7, 2], [8, 2], [5, 3], [9, 3], [10, 3], [13, 5]]) { if (p.get(x, y)) p.px(x, y, 'g3'); }
  p.px(7, 2, 'g4'); p.px(6, 2, 'g4'); p.px(8, 3, 'g2');
  p.outline('s0'); an_shadow(p, 9.5, 12, 8, 2);
});
pxDef('stump', 16, 13, 8, 11, p => {
  for (let y = 5; y <= 11; y++) for (let x = 3; x <= 12; x++) p.px(x, y, x < 5 ? 'w3' : x < 10 ? 'w2' : 'w1');
  // 뿌리
  p.rect(1, 9, 3, 3, 'w2'); p.px(1, 9, 'w3'); p.rect(12, 10, 3, 2, 'w1'); p.px(2, 8, 'w2');
  for (const x of [6, 9]) p.vl(x, 7, 4, 'w1');
  p.oval(8, 5, 5.5, 2.6, 'd5'); p.oval(8, 5, 3.5, 1.6, 'd4'); p.oval(8, 5, 1.6, .9, 'd3');
  p.px(4, 4, 'd6'); p.px(5, 3, 'd6'); p.line(9, 5, 11, 4, 'd2');
  p.outline('o'); an_shadow(p, 9, 11, 7, 1.8);
});
pxDef('log', 22, 11, 11, 9, p => {
  for (let y = 2; y <= 8; y++) for (let x = 2; x <= 17; x++) p.px(x, y, y < 4 ? 'w3' : y < 7 ? 'w2' : 'w1');
  p.hl(3, 2, 14, 'w4');
  for (const [x, y, n] of [[4, 5, 4], [10, 4, 5], [7, 7, 4], [13, 6, 3]]) p.hl(x, y, n, 'w1');
  p.oval(18, 5, 2.6, 3.6, 'd5'); p.oval(18, 5, 1.6, 2.4, 'd4'); p.px(18, 5, 'd3'); p.px(17, 3, 'd6');
  for (const [x, y] of [[5, 2], [6, 2], [7, 1], [12, 2], [13, 2]]) p.px(x, y, 'g3'); p.px(6, 1, 'g4');
  p.outline('o'); an_shadow(p, 11, 9, 9, 1.8);
});

/* ---------- 꽃 · 풀 · 갈대 · 연잎 · 조약돌 ---------- */
const AN_FLC = [['r3', 'r2', 'y4'], ['p3', 'p2', 'y4'], ['y3', 'y2', 'y1'], ['W', 's5', 'y3'], ['v3', 'v2', 'y4'], ['c3', 'c2', 'W'], ['y2', 'r3', 'y5'], null];
for (let i = 0; i < 8; i++) {
  pxDef(`flower:${i}`, 7, 7, 3, 6, p => {
    p.map(['.......', '.......', '.......', '.......', '..l.l..', '.lgLgl.', '..ggg..'], { l: 'g4', L: 'g4', g: 'g2' });
    const C = AN_FLC[i] || null;
    const spots = [[1, 2], [5, 1], [3, 4]];
    spots.forEach(([x, y], k) => {
      const c = C || [['p3', 'p2', 'y4'], ['y3', 'y2', 'y1'], ['W', 's5', 'y3']][k];
      p.px(x, y + 1, 'g2');
      an_bloom(p, x, y, c[0], c[1], c[2]);
    });
  });
}
const AN_TUFT = [
  ['........', '..l..l..', '.lg.lg..', '.gg.ggl.', 'dggdgggd', '........'],
  ['........', '....l...', '.l..g.l.', '.gl.gg..', 'dgggggdd', '........'],
  ['..l.....', '.lg..l..', '.gg.lgl.', 'lggdggg.', 'dgdgggdd', '........'],
  ['........', '.....l..', '..l.lg..', '.lgygg..', 'dggdggd.', '........'],
];
AN_TUFT.forEach((m, i) => pxDef(`tuft:${i}`, 8, 6, 4, 5, p => {
  p.map(m, { l: 'g5', g: 'g3', d: 'g1', y: 'y4' });
  an_shadowBand(p, 5, 5, .2); for (const x of [0, 7]) p.clear(x, 5);
}));
pxDef('reed:0', 8, 14, 4, 13, p => {
  p.map([
    '..h.....', '..H..h..', '.wHw.H..', '.wWw.Hw.', '.wWw.wW.', '.wWw.wW.', '..g..wW.', '..g...g.',
    'l.g..lg.', 'gg.g.gg.', '.gg.gg.l', '.gggg.gg', '..ggggg.', '.dggdgd.',
  ], { h: 'g4', H: 'g3', w: 'w1', W: 'w2', g: 'g2', l: 'g4', d: 'g1' });
  p.px(2, 3, 'w3'); p.px(5, 4, 'w3');
});
pxDef('reed:1', 8, 14, 4, 13, p => {
  p.map([
    '....h...', '....H...', '...wHw..', '...wWw..', '.h.wWw..', '.H.wWw..', '.H..g...', '.g..g..l',
    '.g..g.lg', 'lg.gg.g.', 'gg.g.gg.', '.ggg.g..', '..gggg..', '.dggdgd.',
  ], { h: 'g4', H: 'g3', w: 'w1', W: 'w2', g: 'g2', l: 'g4', d: 'g1' });
  p.px(4, 3, 'w3');
});
for (let i = 0; i < 2; i++) pxDef(`lily:${i}`, 10, 6, 5, 3, p => {
  an_lit(p, 5, 3, 4.5, 2.6, ['g0', 'g2', 'g3', 'g4', 'g5']);
  // 갈라진 홈
  p.clear(5, 3); p.clear(6, 3); p.clear(7, 4); p.clear(6, 4); p.clear(8, 4);
  p.line(3, 3, 4, 2, 'g2');
  p.outline('g1');
  if (i === 1) { p.px(5, 1, 'p4'); p.px(6, 1, 'p3'); p.px(5, 0, 'W'); p.px(4, 1, 'p5'); p.px(6, 2, 'p2'); p.px(5, 2, 'y4'); }
});
pxDef('pebble:0', 4, 3, 2, 2, p => { p.map(['.ab.', 'abbc', '.cc.'], { a: 's5', b: 's3', c: 's2' }); });
pxDef('pebble:1', 4, 3, 2, 2, p => { p.map(['ab..', 'bcab', '..bc'], { a: 'd6', b: 'd4', c: 'd3' }); });

/* ---------- 울타리 · 다리 ---------- */
function an_rail(p, y, x0, x1) { for (let x = x0; x <= x1; x++) { p.px(x, y, 'w4'); p.px(x, y + 1, 'w2'); } for (let x = x0 + 2; x < x1; x += 6) p.px(x, y + 1, 'w1'); }
function an_fpost(p, x, y0, y1) {
  for (let y = y0; y <= y1; y++) { p.px(x, y, 'w3'); p.px(x + 1, y, 'w2'); p.px(x + 2, y, 'w1'); }
  p.px(x + 1, y0, 'w4'); p.px(x, y0, 'w4'); p.px(x + 2, y0, 'w2');
  p.px(x + 1, y0 + 5, 'w1');
}
pxDef('fence:h', 16, 14, 8, 13, p => {
  an_rail(p, 4, 0, 15); an_rail(p, 8, 0, 15);
  an_fpost(p, 6, 1, 12);
  p.outline('o');
  for (const x of [0, 15]) for (const y of [3, 6, 7, 10]) if (p.is(x, y, 'o') && !p.get(x === 0 ? 1 : 14, y)) p.clear(x, y);
  an_shadowBand(p, 13, 13, .22);
});
pxDef('fence:post', 6, 14, 3, 13, p => {
  an_fpost(p, 1, 1, 12); p.outline('o'); an_shadow(p, 3.5, 13, 3, 1, .25);
});
pxDef('picket:h', 16, 12, 8, 11, p => {
  for (const y of [4, 8]) for (let x = 0; x < 16; x++) { p.px(x, y, 's5'); p.px(x, y + 1, 's3'); }
  for (const x of [1, 5, 9, 13]) {
    for (let y = 1; y <= 10; y++) { p.px(x, y, 'W'); p.px(x + 1, y, 's5'); p.px(x + 2, y, 's4'); }
    p.clear(x, 1); p.clear(x + 2, 1); p.px(x + 1, 0, 'W');
    p.px(x + 1, 1, 'W'); p.px(x + 2, 10, 's3'); p.px(x + 1, 10, 's4');
  }
  p.outline('o2');
  for (const x of [0, 15]) for (let y = 0; y < 12; y++) if (p.is(x, y, 'o2') && (y === 3 || y === 6 || y === 7 || y === 10)) p.clear(x, y);
  an_shadowBand(p, 11, 11, .22);
});
pxDef('bridge', 48, 28, 24, 27, p => {
  const A = x => Math.round(2 * Math.sin(Math.PI * Math.max(0, Math.min(46, x - 1)) / 46));
  // 물속 말뚝
  for (const x of [4, 22, 40]) for (let y = 21 - A(x); y <= 26; y++) { p.px(x, y, 'w2'); p.px(x + 1, y, 'w1'); p.px(x + 2, y, 'w0'); }
  // 갑판 (세로 판자) + 옆면
  for (let x = 0; x < 48; x++) {
    const a = A(x), k = Math.floor(x / 4), gap = x % 4 === 3, col = k % 2 ? 'w3' : 'w4';
    for (let y = 7 - a; y <= 19 - a; y++) p.px(x, y, gap ? 'w2' : col);
    if (!gap) { p.px(x, 7 - a, k % 2 ? 'w4' : 'w5'); }
    if (x % 4 === 1) { p.px(x, 9 - a, 'w2'); p.px(x, 17 - a, 'w2'); }
    if (!gap && (k * 7 + x) % 9 === 0) p.hl(x, 12 - a + (k % 3), 1, k % 2 ? 'w2' : 'w3');
    p.px(x, 20 - a, 'w2'); p.px(x, 21 - a, 'w1'); p.px(x, 22 - a, 'w1');
    if (x % 6 === 2) p.px(x, 21 - a, 'w2');
  }
  // 뒤 난간 (낮게)
  for (let x = 0; x < 48; x++) { p.px(x, 4 - A(x), 'w4'); p.px(x, 5 - A(x), 'w2'); }
  for (const x of [1, 12, 23, 34, 45]) { const a = A(x); for (let y = 3 - a; y <= 7 - a; y++) { p.px(x, y, 'w3'); p.px(x + 1, y, 'w1'); } p.px(x, 3 - a, 'w5'); p.px(x + 1, 3 - a, 'w3'); }
  // 앞 난간
  for (let x = 0; x < 48; x++) { p.px(x, 16 - A(x), 'w4'); p.px(x, 17 - A(x), 'w2'); }
  for (const x of [1, 12, 23, 34, 45]) { const a = A(x); for (let y = 15 - a; y <= 21 - a; y++) { p.px(x, y, 'w3'); p.px(x + 1, y, 'w1'); } p.px(x, 15 - a, 'w5'); p.px(x + 1, 15 - a, 'w3'); }
  p.outline('o');
  an_shadowBand(p, 23, 25, .28);
});

/* ---------- 나비 · 반짝이 ---------- */
pxDef('butterfly:0', 5, 4, 2, 3, p => { p.map(['a...a', 'ab.ba', '.bob.', '..o..'], { a: 'p2', b: 'p4', o: 'o2' }); });
pxDef('butterfly:1', 5, 4, 2, 3, p => { p.map(['.....', 'bbobb', 'abob a'.replace(' ', ''), '.a.a.'], { a: 'p2', b: 'p4', o: 'o2' }); });
pxDef('sparkle:0', 5, 5, 2, 2, p => { p.map(['.....', '..y..', '.yWy.', '..y..', '.....'], { y: 'y4' }); });
pxDef('sparkle:1', 5, 5, 2, 2, p => { p.map(['..y..', '..Y..', 'yYWYy', '..Y..', '..y..'], { y: 'y3', Y: 'y5' }); });
pxDef('sparkle:2', 5, 5, 2, 2, p => { p.map(['y...y', '.Y.Y.', '..W..', '.Y.Y.', 'y...y'], { y: 'y3', Y: 'y5' }); });

/* ===================================================================
   장식 deco:<id>
   =================================================================== */
// 말랑 로봇 동상 (단색 금속 램프)
function an_robot(p, cx, by, R, face) {
  // 발
  p.rect(cx - 4, by - 2, 3, 2, R[1]); p.rect(cx + 1, by - 2, 3, 2, R[1]); p.px(cx - 4, by - 2, R[2]);
  // 몸통 + 팔
  an_lit(p, cx, by - 5.5, 5, 4.5, R);
  an_lit(p, cx - 5.5, by - 6, 1.8, 2.4, R); an_lit(p, cx + 5.5, by - 6, 1.8, 2.4, R);
  // 가방 끈 + 가방
  p.line(cx - 3, by - 9, cx + 2, by - 4, R[1]); p.rect(cx + 1, by - 5, 4, 3, R[1]); p.hl(cx + 1, by - 5, 4, R[3]);
  // 머리
  an_lit(p, cx, by - 13.5, 7.5, 5.5, R);
  // 화면 얼굴 (둥근 모서리)
  p.rect(cx - 5, by - 16, 10, 5, face || R[0]); p.hl(cx - 4, by - 17, 8, face || R[0]); p.hl(cx - 4, by - 11, 8, face || R[0]);
  p.px(cx - 3, by - 15, R[4]); p.px(cx - 3, by - 14, R[4]); p.px(cx + 2, by - 15, R[4]); p.px(cx + 2, by - 14, R[4]);
  p.px(cx - 4, by - 16, R[1]);
  // 우편 모자
  p.rect(cx - 5, by - 22, 10, 3, R[2]); p.hl(cx - 5, by - 22, 10, R[3]); p.px(cx - 5, by - 22, R[4]);
  p.hl(cx - 7, by - 19, 13, R[1]); p.hl(cx - 6, by - 20, 11, R[2]);
  p.rect(cx - 1, by - 21, 2, 1, R[4]);
}
function an_pedestal(p, cx, by, w, R) {
  const x0 = cx - (w >> 1);
  for (let y = by - 6; y <= by; y++) for (let x = x0; x < x0 + w; x++) p.px(x, y, y === by - 6 ? R[4] : x < x0 + 2 ? R[3] : y > by - 2 ? R[1] : R[2]);
  for (let y = by - 10; y < by - 6; y++) for (let x = x0 + 3; x < x0 + w - 3; x++) p.px(x, y, y === by - 10 ? R[4] : x < x0 + 5 ? R[3] : R[2]);
  p.hl(x0 + 1, by - 4, w - 2, R[1]);
}

pxDef('deco:hay', 24, 18, 12, 16, p => {
  // 네모 건초 더미: 윗면 + 앞면 + 끈 두 줄
  for (let y = 3; y <= 7; y++) for (let x = 3 + (7 - y > 2 ? 1 : 0); x <= 21 - (7 - y > 2 ? 1 : 0); x++) p.px(x, y, y === 3 ? 'y5' : (x + y * 3) % 7 === 0 ? 'y3' : 'y4');
  for (let y = 8; y <= 15; y++) for (let x = 2; x <= 21; x++) p.px(x, y, x > 18 ? 'y1' : (x * 5 + y) % 6 === 0 ? 'y1' : (x * 3 + y * 2) % 7 === 0 ? 'y3' : 'y2');
  p.hl(2, 8, 20, 'y3'); p.hl(2, 15, 20, 'y0');
  for (let x = 2; x <= 21; x += 3) p.px(x, 14, 'y1');
  for (const x of [7, 16]) { p.vl(x, 3, 13, 'w1'); p.px(x, 3, 'w2'); p.px(x, 8, 'w2'); }
  // 삐져나온 짚
  for (const [x, y, c] of [[4, 2, 'y4'], [10, 2, 'y5'], [11, 1, 'y4'], [18, 2, 'y4'], [1, 10, 'y3'], [22, 9, 'y2'], [1, 13, 'y2']]) p.px(x, y, c);
  p.outline('o');
  for (const [x, y] of [[4, 16], [20, 16], [9, 17]]) p.px(x, y, 'y3');
  an_shadow(p, 12.5, 16, 11, 1.8);
});
pxDef('deco:flowerbed', 28, 14, 14, 12, p => {
  an_lit(p, 14, 9, 13, 4, ['d0', 'd1', 'd2', 'd3', 'd4']);
  for (const [x, y] of [[4, 8], [8, 7], [12, 9], [17, 7], [21, 8], [24, 9], [10, 11], [18, 11]]) { p.px(x, y, 'd1'); }
  const C = [['p3', 'p2'], ['y3', 'y2'], ['v3', 'v2'], ['r4', 'r3'], ['W', 's5']];
  const S = [[4, 6], [8, 4], [13, 5], [18, 4], [22, 6], [6, 9], [11, 8], [16, 8], [21, 9], [25, 8], [14, 2]];
  S.forEach(([x, y], k) => { p.px(x - 1, y + 2, 'g3'); p.px(x + 1, y + 2, 'g2'); p.px(x, y + 2, 'g2'); });
  S.forEach(([x, y], k) => { const c = C[k % 5]; an_bloom(p, x, y, c[0], c[1], k % 5 === 1 ? 'y1' : 'y4'); });
  p.outline('o');
  an_shadow(p, 14, 12, 13, 1.8);
});
pxDef('deco:bench', 30, 20, 15, 18, p => {
  // 등받이 기둥
  an_post(p, 4, 2, 2, 12); an_post(p, 24, 2, 2, 12);
  an_plank(p, 2, 3, 26, 3); an_plank(p, 2, 7, 26, 2);
  // 좌석
  for (let x = 1; x < 29; x++) { p.px(x, 11, 'w4'); p.px(x, 12, 'w3'); p.px(x, 13, 'w3'); p.px(x, 14, 'w1'); }
  for (let x = 6; x < 26; x += 7) p.px(x, 12, 'w2');
  // 다리 + 팔걸이
  for (const x of [3, 25]) { an_post(p, x, 15, 2, 3); }
  for (const x of [2, 26]) { p.vl(x, 9, 2, 'w2'); p.hl(x - 1, 9, 3, 'w3'); }
  p.outline('o');
  an_shadow(p, 15, 17.5, 14, 2);
});
pxDef('deco:mailbox', 16, 28, 7, 26, p => {
  an_post(p, 6, 13, 3, 13);
  // 몸통 (둥근 지붕)
  for (let y = 3; y <= 14; y++) for (let x = 1; x <= 12; x++) {
    if (y === 3 && (x < 3 || x > 10)) continue; if (y === 4 && (x < 2 || x > 11)) continue;
    p.px(x, y, x < 3 ? 'r4' : x > 10 ? 'r1' : y < 6 ? 'r4' : 'r3');
  }
  p.hl(3, 3, 8, 'r5');
  p.hl(1, 13, 12, 'r1'); p.hl(1, 14, 12, 'r0');
  p.hl(4, 7, 6, 'r0'); p.hl(4, 8, 6, 'r2');
  p.rect(4, 10, 6, 2, 'r2'); p.px(6, 10, 'y3'); p.px(7, 10, 'y3');
  // 깃발
  p.vl(13, 2, 10, 'w2'); p.rect(13, 2, 3, 3, 'y3'); p.px(13, 2, 'y4'); p.px(15, 4, 'y2');
  p.outline('o');
  an_shadow(p, 8, 26, 6, 1.8);
});
pxDef('deco:scarecrow', 28, 36, 14, 34, p => {
  an_post(p, 13, 14, 2, 20);
  an_plank(p, 2, 14, 24, 2, ['w1', 'w2', 'w2', 'w3']);
  // 셔츠 + 소매
  for (let y = 13; y <= 25; y++) { const h = 6 + (y > 21 ? 0 : 0); for (let x = 14 - h - (y > 19 ? 1 : 0); x < 14 + h + (y > 19 ? 1 : 0); x++) p.px(x, y, x < 11 ? 'c3' : x > 17 ? 'c1' : 'c2'); }
  for (let x = 4; x < 24; x++) { p.px(x, 13, 'c3'); p.px(x, 14, 'c2'); p.px(x, 15, 'c1'); }
  p.rect(15, 19, 3, 3, 'y3'); p.px(15, 19, 'y4'); p.px(17, 21, 'y1');
  p.vl(13, 16, 9, 'c1');
  // 짚 손발
  for (const [x, y] of [[2, 13], [2, 15], [1, 14], [3, 16], [25, 13], [26, 14], [25, 16], [24, 16]]) p.px(x, y, 'y4');
  for (const x of [8, 10, 12, 15, 17, 19]) { p.px(x, 26, 'y3'); p.px(x, 27, x % 2 ? 'y2' : 'y4'); }
  // 머리
  an_lit(p, 14, 9, 4.6, 4.3, ['d1', 'd3', 'd4', 'd5', 'd6']);
  p.px(12, 9, 'd1'); p.px(16, 9, 'd1'); p.hl(12, 11, 5, 'd2'); p.px(13, 12, 'd2'); p.px(15, 12, 'd2');
  // 밀짚모자
  p.hl(6, 5, 16, 'y2'); p.hl(7, 4, 14, 'y3'); p.rect(10, 1, 8, 3, 'y3'); p.hl(10, 1, 8, 'y4'); p.hl(10, 3, 8, 'r2'); p.px(17, 2, 'y2');
  p.outline('o');
  an_shadow(p, 15, 34, 8, 1.8);
});
pxDef('deco:lamp', 12, 38, 6, 36, p => {
  p.rect(3, 33, 6, 3, 's2'); p.hl(3, 33, 6, 's3'); p.hl(2, 35, 8, 's1');
  for (let y = 12; y < 33; y++) { p.px(5, y, 's3'); p.px(6, y, 's1'); }
  p.hl(4, 22, 4, 's2');
  // 등 머리
  p.rect(2, 4, 8, 7, 's1');
  p.rect(3, 5, 6, 5, 'y5'); p.rect(3, 8, 6, 2, 'y4'); p.px(3, 5, 'W'); p.vl(5, 5, 5, 's2'); p.vl(6, 5, 5, 's2');
  p.hl(1, 3, 10, 's2'); p.hl(2, 2, 8, 's3'); p.hl(4, 1, 4, 's3'); p.px(5, 0, 's4'); p.hl(2, 11, 8, 's2');
  p.outline('o');
  an_shadow(p, 7, 36, 4.5, 1.4);
});
pxDef('deco:tulips', 28, 17, 14, 15, p => {
  const C = [['r3', 'r4', 'r2'], ['y3', 'y4', 'y2'], ['p3', 'p4', 'p2'], ['v3', 'v4', 'v2'], ['r4', 'r5', 'r3'], ['W', 'W', 's4']];
  for (let i = 0; i < 6; i++) {
    const x = 3 + i * 4 + (i > 2 ? 1 : 0), c = C[i], top = 2 + (i % 2);
    p.vl(x, top + 3, 9 - top, 'g2'); p.px(x - 1, 9, 'g3'); p.px(x - 1, 8, 'g4'); p.px(x + 1, 8, 'g2');
    p.px(x - 1, top, c[1]); p.px(x + 1, top, c[0]); p.px(x, top + 1, c[0]);
    p.rect(x - 1, top + 1, 3, 2, c[0]); p.px(x - 1, top + 1, c[1]); p.px(x + 1, top + 2, c[2]); p.px(x, top + 3, c[2]);
  }
  for (let x = 1; x < 27; x++) { p.px(x, 10, 'w4'); p.px(x, 11, 'w3'); p.px(x, 12, 'w3'); p.px(x, 13, 'w2'); p.px(x, 14, 'w1'); }
  for (const x of [9, 18]) p.vl(x, 11, 4, 'w1');
  p.outline('o');
  an_shadow(p, 14, 15, 14, 1.8);
});
pxDef('deco:birdhouse', 18, 32, 9, 30, p => {
  an_post(p, 8, 16, 2, 14);
  for (let y = 8; y <= 16; y++) for (let x = 4; x <= 13; x++) p.px(x, y, x < 6 ? 'b5' : x > 11 ? 'b3' : 'b4');
  p.hl(4, 16, 10, 'b2');
  // 지붕
  for (let y = 2; y <= 9; y++) { const h = Math.round((y - 2) * 1.1) + 1; for (let x = 9 - h; x < 9 + h; x++) p.px(x, y, x < 9 ? (y === 9 ? 'r2' : 'r4') : (y === 9 ? 'r1' : 'r3')); }
  p.line(9, 2, 1, 9, 'r5');
  p.oval(9, 12, 1.6, 1.6, 'd0'); p.px(8, 11, 'o'); p.hl(8, 14, 2, 'w2');
  // 작은 새
  p.rect(13, 0, 3, 2, 'c3'); p.px(13, 0, 'c4'); p.px(16, 1, 'y3'); p.px(15, 0, 'o'); p.px(12, 1, 'c2');
  p.outline('o');
  an_shadow(p, 10, 30, 4, 1.4);
});
pxDef('deco:picnic', 36, 30, 18, 28, p => {
  // 다리 · 벤치
  for (const x of [7, 27]) an_post(p, x, 21, 2, 7);
  an_plank(p, 3, 24, 30, 2);
  // 테이블 상판: 체크 식탁보
  for (let y = 17; y <= 20; y++) for (let x = 4; x < 32; x++) p.px(x, y, y === 20 ? 'r1' : ((x >> 1) + (y >> 1)) % 2 ? 'r3' : 'W');
  for (let x = 4; x < 32; x += 2) p.px(x, 21, x % 4 ? 'r2' : 's5');
  // 기둥
  for (let y = 7; y < 17; y++) { p.px(17, y, 's5'); p.px(18, y, 's3'); }
  // 파라솔
  for (let y = 1; y <= 8; y++) {
    const hw = Math.round(16 * Math.sqrt(1 - Math.pow((8.5 - y) / 8, 2)));
    for (let x = 18 - hw; x < 18 + hw; x++) { const seg = Math.floor((x - 18) * 4 / (y + 3) + 10) % 2; const sh = x < 12 ? 1 : x > 25 ? -1 : 0; p.px(x, y, seg ? (sh > 0 ? 'p4' : sh < 0 ? 'p2' : 'p3') : (sh < 0 ? 's4' : 'W')); }
  }
  for (let x = 3; x < 33; x++) if (p.get(x, 8)) p.px(x, 9, x % 4 < 2 ? 'p2' : 's4');
  p.px(17, 0, 'y3'); p.px(18, 0, 'y3');
  // 바구니
  p.rect(22, 14, 6, 3, 'w3'); p.hl(22, 14, 6, 'w4'); p.line(23, 14, 24, 12, 'w2'); p.line(26, 12, 27, 14, 'w2'); p.hl(24, 12, 3, 'w2');
  p.outline('o');
  an_shadow(p, 19, 28, 16, 2.2);
});
pxDef('deco:mushroom', 20, 17, 10, 15, p => {
  const R = ['r0', 'r1', 'r2', 'r3', 'r4'];
  p.rect(5, 8, 5, 7, 'd6'); p.vl(9, 8, 7, 'd5'); p.px(5, 8, 'y6');
  an_lit(p, 7.5, 8, 7, 6, R, 8);
  p.hl(2, 9, 11, 'd4');
  for (const [x, y] of [[4, 5], [5, 5], [9, 3], [10, 3], [8, 6], [11, 6], [3, 7]]) p.px(x, y, 'W');
  p.px(6, 11, 'o'); p.px(8, 11, 'o'); p.px(5, 12, 'p3'); p.px(9, 12, 'p3'); p.px(7, 13, 'r1');
  p.rect(14, 11, 3, 4, 'd6'); p.vl(16, 11, 4, 'd5');
  an_lit(p, 15.5, 11, 4, 3.5, R, 11); p.hl(12, 11, 7, 'd4'); p.px(14, 9, 'W'); p.px(17, 9, 'W');
  p.outline('o');
  an_shadow(p, 10.5, 15, 9, 1.8);
});
pxDef('deco:arch', 36, 40, 18, 38, p => {
  for (const x of [3, 30]) { for (let y = 12; y <= 38; y++) { p.px(x, y, 'W'); p.px(x + 1, y, 's5'); p.px(x + 2, y, 's3'); } for (let y = 16; y < 38; y += 5) p.hl(x, y, 3, 's4'); }
  const G = ['g0', 'g1', 'g2', 'g3', 'g4'];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, x = 18 + Math.cos(a) * 14, y = 15 + Math.sin(a) * 12; an_lit(p, x, y, 3.6, 3.4, G); }
  for (let y = 15; y < 30; y += 3) { an_lit(p, 4, y, 2.6, 2.2, G); an_lit(p, 32, y, 2.6, 2.2, G); }
  an_leafTex(p, 0, 0, 36, 30, G, 50);
  const F = [['p3', 'p4'], ['W', 's5'], ['y3', 'y4'], ['p4', 'p5']];
  let k = 0;
  for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI, x = Math.round(18 + Math.cos(a) * (13 + (i % 2) * 2)), y = Math.round(15 + Math.sin(a) * (11 + (i % 2) * 2)); const f = F[k++ % 4]; an_bloom(p, x, y, f[1], f[0], 'y4'); }
  for (const y of [19, 25]) { an_bloom(p, 5, y, 'p4', 'p3', 'y4'); an_bloom(p, 31, y + 2, 'W', 's5', 'y3'); }
  p.outline('o');
  an_shadow(p, 18, 38, 17, 2);
});
pxDef('deco:statue', 28, 36, 14, 34, p => {
  an_pedestal(p, 14, 34, 24, ['s0', 's2', 's3', 's4', 's5']);
  an_robot(p, 14, 24, ['y0', 'y1', 'y2', 'y3', 'y5'], 'y0');
  p.rect(11, 29, 6, 2, 'y3'); p.px(11, 29, 'y5');
  p.px(9, 6, 'y6'); p.px(10, 6, 'y5');
  p.outline('o');
  an_shadow(p, 15, 34, 13, 2);
});
pxDef('deco:balloon', 24, 38, 12, 36, p => {
  const B = [[5, 13, 'r'], [10, 7, 'y'], [16, 6, 'c'], [19, 13, 'p'], [12, 14, 't']];
  for (const [x, y] of B) p.line(x, y + 5, 12, 31, 's4');
  for (const [x, y, c] of B) {
    const R = [c + '0', c + '1', c + '2', c + '3', c + '4'];
    an_lit(p, x, y, 3.6, 4.6, R);
    p.px(x - 1, y - 2, c + '5' in PAL ? c + '5' : 'W'); p.px(x, y + 5, R[1]);
  }
  p.rect(11, 31, 3, 3, 'w2'); p.px(11, 31, 'w3'); p.hl(10, 34, 5, 'w1');
  p.outline('o');
  an_shadow(p, 13, 36, 5, 1.5);
});
pxDef('deco:fence', 34, 16, 17, 14, p => {
  an_rail(p, 4, 1, 32); an_rail(p, 8, 1, 32);
  for (const x of [1, 15, 30]) an_fpost(p, x, 1, 13);
  p.outline('o');
  an_shadow(p, 17, 14, 16, 1.6, .25);
});
pxDef('deco:well', 30, 36, 15, 34, p => {
  // 기둥 · 지붕
  an_post(p, 4, 7, 2, 15); an_post(p, 24, 7, 2, 15);
  for (let y = 0; y <= 7; y++) { const h = y * 2 + 2; for (let x = 15 - h; x < 15 + h; x++) if (x >= 1 && x < 29) p.px(x, y, (y % 3 === 2) ? 'r1' : x < 15 ? 'r3' : 'r2'); }
  p.hl(1, 8, 28, 'r0'); p.line(15, 0, 2, 7, 'r4'); p.px(14, 0, 'r4');
  // 도르래 · 밧줄 · 두레박
  p.hl(6, 10, 18, 'w2'); p.hl(6, 9, 18, 'w3'); p.vl(15, 11, 5, 'd4'); p.rect(13, 15, 5, 4, 'w3'); p.hl(13, 16, 5, 's2'); p.px(13, 15, 'w4');
  // 돌 우물통
  p.oval(15, 21, 12, 4, 's3'); p.oval(15, 21, 9, 2.6, 'b0'); p.oval(15, 21.6, 7, 1.6, 'b1'); p.px(12, 21, 'b3');
  for (let y = 22; y <= 33; y++) for (let x = 3; x < 27; x++) { const t = (x - 15) / 12; if (y > 21 + 4 * Math.sqrt(Math.max(0, 1 - t * t)) - 1 || y > 24) { const row = ((y - 22) / 3) | 0, bx = (x + (row % 2) * 3) % 6; p.px(x, y, bx === 0 || (y - 22) % 3 === 2 ? 's1' : x < 8 ? 's4' : x > 22 ? 's2' : 's3'); } }
  for (let x = 3; x < 27; x++) { const t = (x - 15) / 12; p.px(x, Math.round(21 + 4 * Math.sqrt(Math.max(0, 1 - t * t))), 's4'); }
  for (let x = 4; x < 26; x++) { const t = (x - 15) / 12; p.px(x, Math.round(21 - 4 * Math.sqrt(Math.max(0, 1 - t * t))), 's5'); }
  p.outline('o');
  an_shadow(p, 16, 34, 14, 2);
});
pxDef('deco:cart', 34, 26, 16, 24, p => {
  // 손잡이
  p.line(24, 16, 33, 22, 'w2'); p.line(24, 15, 33, 21, 'w3');
  // 꽃 더미
  const G = ['g0', 'g1', 'g2', 'g3', 'g4'];
  for (const [x, y, r] of [[8, 9, 4], [14, 7, 5], [20, 9, 4]]) an_lit(p, x, y, r, 3.5, G);
  const F = [['p3', 'p4'], ['y3', 'y4'], ['W', 's5'], ['r3', 'r4'], ['v3', 'v4']];
  [[6, 8], [10, 6], [14, 4], [18, 6], [21, 9], [12, 9], [17, 10], [8, 11]].forEach(([x, y], k) => { const f = F[k % 5]; an_bloom(p, x, y, f[1], f[0], k % 5 === 1 ? 'y1' : 'y4'); });
  // 수레 상자
  for (let y = 11; y <= 18; y++) for (let x = 3; x <= 25; x++) p.px(x, y, y === 11 ? 'w4' : y === 18 ? 'w1' : (y - 11) % 3 === 0 ? 'w2' : 'w3');
  for (const x of [3, 25]) p.vl(x, 11, 8, 'w2');
  // 바퀴
  p.disc(11, 19.5, 4.6, 'w1'); p.disc(11, 19.5, 3.4, 'w3'); p.line(8, 19, 14, 20, 'w1'); p.line(11, 16, 11, 23, 'w1'); p.px(11, 19, 's4'); p.px(9, 17, 'w4');
  p.outline('o');
  an_shadow(p, 17, 24, 15, 2);
});
pxDef('deco:windchime', 24, 36, 6, 34, p => {
  an_post(p, 5, 3, 2, 31);
  an_plank(p, 3, 3, 19, 2, ['w1', 'w2', 'w2', 'w3']);
  p.oval(16, 7, 4, 1.2, 'w3');
  for (const [x, n, c] of [[13, 8, 's4'], [15, 11, 'c4'], [17, 9, 't4'], [19, 12, 'p4']]) {
    p.vl(x, 5, 3, 'o2');
    for (let j = 0; j < n; j++) p.px(x, 8 + j, j === 0 ? 'W' : c);
  }
  p.vl(16, 8, 8, 'o2'); p.rect(15, 16, 3, 3, 'y3'); p.px(15, 16, 'y4');
  p.vl(16, 19, 3, 'o2'); p.rect(15, 22, 3, 4, 'W'); p.vl(17, 22, 4, 's4');
  p.rect(4, 32, 4, 2, 'w1');
  p.outline('o');
  an_shadow(p, 7, 34, 4, 1.4);
});
pxDef('deco:swing', 36, 38, 18, 36, p => {
  // 다리
  for (const [a, b] of [[[2, 36], [8, 3]], [[34, 36], [28, 3]]]) { p.line(a[0], a[1], b[0], b[1], 'w2'); p.line(a[0] + 1, a[1], b[0] + 1, b[1], 'w1'); p.line(a[0] - 1, a[1], b[0] - 1, b[1], 'w3'); }
  p.line(8, 3, 13, 36, 'w2'); p.line(28, 3, 23, 36, 'w1');
  an_plank(p, 4, 2, 28, 3);
  // 밧줄 · 좌석
  for (const x of [12, 24]) { for (let y = 5; y < 26; y++) p.px(x, y, y % 2 ? 'd4' : 'd5'); }
  p.rect(10, 26, 17, 2, 'w4'); p.hl(10, 28, 17, 'w2'); p.px(12, 26, 'w5');
  p.outline('o');
  an_shadow(p, 18, 36, 17, 2);
});
pxDef('deco:campfire', 22, 22, 11, 19, p => {
  // 불꽃
  p.map([
    '.....r........',
    '....rr...r....',
    '...rrr..rr....',
    '...ryrr.ryr...',
    '..rryyrrryr...',
    '..ryyyyryyrr..',
    '.rryyYYyyyyr..',
    '.ryyYYYYYyyr..',
    '.ryyYWWYYyyr..',
    '.rryYWWWYyrr..',
    '..ryyYYYyyr...',
  ], { r: 'r3', y: 'y3', Y: 'y4', W: 'y6' }, 4, 2);
  // 장작
  p.line(4, 16, 17, 12, 'w2'); p.line(4, 15, 17, 11, 'w3'); p.line(5, 12, 17, 16, 'w1'); p.line(5, 11, 17, 15, 'w2');
  p.px(4, 15, 'd5'); p.px(17, 16, 'd4');
  // 돌 둘레
  for (const [x, y] of [[2, 16], [5, 18], [9, 19], [13, 19], [17, 18], [19, 15]]) { p.rect(x, y, 3, 2, 's3'); p.px(x, y, 's4'); p.px(x + 2, y + 1, 's2'); }
  p.outline('o');
  for (const [x, y] of [[6, 1], [15, 0], [12, 2]]) p.px(x, y, 'y4');
  an_shadow(p, 11.5, 19.5, 10, 2);
});
pxDef('deco:pinwheel', 14, 28, 7, 26, p => {
  for (let y = 9; y < 26; y++) { p.px(6, y, 'w4'); p.px(7, y, 'w2'); }
  p.map([
    '..rr.......',
    '..rRr..yy..',
    '..rRRryYy..',
    '...rRryy...',
    'tt..rOy....',
    'tTTtOOOcc..',
    '..tTtOccCc.',
    '....tt.cCc.',
    '.......cc..',
  ], { r: 'r3', R: 'r4', y: 'y3', Y: 'y4', t: 't2', T: 't4', c: 'c2', C: 'c4', O: 'y5' }, 1, 1);
  p.outline('o');
  an_shadow(p, 8, 26, 3.5, 1.2);
});
pxDef('deco:gnome', 14, 20, 7, 18, p => {
  p.map([
    '......r.......',
    '.....rr.......',
    '.....rRr......',
    '....rRRr......',
    '....rRRrr.....',
    '...rRRRrrr....',
    '..rrrrrrrrr...',
    '...kKKKkk.....',
    '...KKpKKk.....',
    '..WWKKKWsW....',
    '..WWWWWWss....',
    '.cWWWWWWsc....',
    '.cCWWWWscC....',
    '.ccCWWscCC....',
    '..ccyycCc.....',
    '..cccccccc....',
    '..dd...dd.....',
    '.ddd..ddd.....',
  ], { r: 'r2', R: 'r3', k: 'k3', K: 'k4', p: 'k2', W: 'W', s: 's4', c: 'c2', C: 'c3', y: 'y3', d: 'd1' }, 1, 0);
  p.px(7, 2, 'r4'); p.px(5, 7, 'r4');
  p.outline('o');
  an_shadow(p, 7, 18, 5.5, 1.4);
});
pxDef('deco:birdbath', 20, 22, 10, 20, p => {
  p.rect(5, 17, 10, 3, 's3'); p.hl(5, 17, 10, 's4'); p.hl(5, 19, 10, 's2');
  for (let y = 10; y < 17; y++) { p.px(8, y, 's5'); p.px(9, y, 's4'); p.px(10, y, 's3'); p.px(11, y, 's2'); }
  p.hl(7, 13, 6, 's3');
  p.oval(10, 8, 9, 3.4, 's4'); p.oval(10, 9, 9, 2.8, 's3'); p.oval(10, 7.5, 7, 2, 'b3'); p.oval(9.5, 7.2, 5, 1.2, 'b4'); p.px(7, 7, 'b6'); p.px(8, 7, 'b5');
  for (let x = 2; x < 18; x++) { if (p.get(x, 10) && !p.get(x, 11)) p.px(x, 10, 's2'); }
  p.hl(3, 5, 4, 's5');
  // 새
  p.map(['.cc.', 'cCcy', '.cc.'], { c: 'c2', C: 'c4', y: 'y3' }, 13, 2); p.px(14, 2, 'o');
  p.outline('o');
  an_shadow(p, 10.5, 20, 7, 1.6);
});
pxDef('deco:telescope', 22, 26, 11, 24, p => {
  // 삼각대
  p.line(11, 14, 3, 24, 'w2'); p.line(11, 14, 19, 24, 'w1'); p.line(11, 14, 12, 24, 'w3');
  // 경통 (대각선)
  for (let i = 0; i < 15; i++) { const x = 4 + i, y = 15 - Math.round(i * .72); p.px(x, y - 1, 'c3'); p.px(x, y, 'c2'); p.px(x, y + 1, 'c1'); if (i > 7) p.px(x, y - 2, 'c3'); }
  for (const i of [3, 10]) { const x = 4 + i, y = 15 - Math.round(i * .72); p.vl(x, y - 2, 4, 'y3'); p.px(x, y - 2, 'y4'); }
  p.rect(18, 2, 3, 4, 'y3'); p.px(20, 2, 'b5'); p.px(20, 3, 'b4'); p.px(19, 2, 'y4');
  p.rect(10, 13, 3, 2, 's2');
  p.outline('o');
  p.px(21, 0, 'y5');
  an_shadow(p, 11.5, 24, 9, 1.6);
});
pxDef('deco:gazebo', 40, 42, 20, 40, p => {
  // 바닥
  for (let y = 33; y <= 39; y++) for (let x = 2; x < 38; x++) p.px(x, y, y === 33 ? 'd6' : y < 37 ? ((x >> 2) % 2 ? 'd5' : 'd4') : y === 37 ? 'd3' : 'd2');
  // 기둥 + 난간
  for (const x of [4, 19, 34]) for (let y = 15; y < 34; y++) { p.px(x, y, 'W'); p.px(x + 1, y, 's5'); p.px(x + 2, y, 's4'); }
  for (const [a, b] of [[7, 18], [22, 33]]) { p.hl(a, 27, b - a + 1, 'W'); p.hl(a, 28, b - a + 1, 's4'); for (let x = a + 1; x < b; x += 3) p.vl(x, 29, 4, 's5'); }
  // 지붕
  for (let y = 2; y <= 15; y++) { const hw = Math.round(3 + (y - 2) * 1.35); for (let x = 20 - hw; x < 20 + hw; x++) { const band = (y - 2) % 4 === 3; p.px(x, y, band ? 't1' : x < 20 - hw * .4 ? 't4' : x < 20 + hw * .3 ? 't3' : 't2'); } }
  for (let x = 1; x < 39; x++) { p.px(x, 16, x % 3 ? 'W' : 's5'); p.px(x, 17, (x % 3 === 1) ? 's4' : (x % 3 === 2 ? 'W' : '')); }
  p.line(20, 2, 3, 14, 't5');
  p.rect(19, 0, 2, 2, 'y3'); p.px(19, 0, 'y4');
  p.outline('o');
  an_shadow(p, 21, 40, 19, 2);
});
pxDef('deco:mailtower', 24, 38, 12, 36, p => {
  p.rect(5, 33, 14, 3, 's3'); p.hl(5, 33, 14, 's4'); p.hl(5, 35, 14, 's2');
  an_post(p, 11, 5, 2, 28);
  const box = (x, y, R, flag) => {
    p.rect(x, y, 8, 6, R[1]); p.hl(x, y, 8, R[2]); p.vl(x, y, 6, R[2]); p.hl(x, y + 5, 8, R[0]); p.vl(x + 7, y + 1, 5, R[0]);
    p.rect(x + 2, y + 2, 4, 1, R[0]);
    p.rect(x + 2, y - 1, 4, 2, 'W'); p.px(x + 5, y, 's4');
  };
  box(2, 24, ['r1', 'r3', 'r4']); box(14, 17, ['c1', 'c3', 'c4']); box(3, 10, ['y1', 'y3', 'y4']);
  // 꼭대기 별
  p.map(['..y..', '.yYy.', 'yYYYy', '.y.y.'], { y: 'y3', Y: 'y4' }, 10, 0);
  p.outline('o');
  an_shadow(p, 12.5, 36, 8, 1.6);
});
pxDef('deco:rainbowarch', 40, 28, 20, 26, p => {
  const C = ['r3', 'y2', 'y4', 'g4', 'b4', 'c3', 'v3'];
  for (let y = 0; y < 28; y++) for (let x = 0; x < 40; x++) {
    const d = Math.hypot(x + .5 - 20, (y + .5 - 25) * 1.05); const k = Math.floor(18 - d);
    if (k >= 0 && k < 7 && y < 24) p.px(x, y, C[k]);
  }
  for (let y = 0; y < 28; y++) for (let x = 0; x < 20; x++) if (p.get(x, y) && !p.get(x, y - 1)) p.px(x, y, 'r4');
  const cloud = cx => { an_lit(p, cx, 22, 5, 3.5, ['s3', 's4', 's5', 'W', 'W']); an_lit(p, cx - 3, 24, 3.5, 2.5, ['s3', 's4', 's5', 'W', 'W']); an_lit(p, cx + 3, 24, 3.5, 2.5, ['s3', 's4', 's5', 'W', 'W']); };
  cloud(5); cloud(35);
  p.outline('o2');
  an_shadow(p, 20, 26, 18, 1.6, .22);
});
pxDef('deco:mirstatue', 28, 36, 14, 34, p => {
  // 둥근 받침
  an_lit(p, 14, 30, 12, 4.5, ['s0', 's1', 's2', 's3', 's4']);
  p.oval(14, 27.5, 11, 3, 's4'); p.oval(13.5, 27.2, 9, 2, 's5');
  p.rect(11, 30, 6, 2, 'c3'); p.px(11, 30, 'c4');
  an_robot(p, 14, 27, ['s1', 's3', 's4', 's5', 'W'], 'c1');
  p.px(9, 9, 'W'); p.px(10, 9, 'W');
  p.outline('o');
  for (const [x, y] of [[3, 12], [24, 8]]) { p.px(x, y, 'W'); p.px(x - 1, y, 'c4'); p.px(x + 1, y, 'c4'); p.px(x, y - 1, 'c4'); p.px(x, y + 1, 'c4'); }
  an_shadow(p, 15, 34, 13, 2);
});
pxDef('deco:sakura', 40, 52, 20, 49, p => {
  const R = ['p0', 'p2', 'p3', 'p4', 'p5'];
  an_trunk(p, 20, 33, 49, 3, ['w0', 'w0', 'w1', 'w2', 'w3']);
  for (const b of AN_OAKB[2]) an_clump(p, b[0], b[1] + 3, b[2] + .5, b[3] + .5, R);
  an_leafTex(p, 2, 2, 38, 36, R, 40);
  an_darken(p, 0, 31, 39, 37, R, (x, y) => !p.get(x, y + 2) || y >= 35);
  for (let k = 0; k < 16; k++) { const x = 4 + ((p.rnd() * 32) | 0), y = 4 + ((p.rnd() * 24) | 0); if (p.is(x, y, 'p3')) p.px(x, y, 'W'); }
  p.outline('p0');
  for (let k = 0; k < 16; k++) { const x = 4 + ((p.rnd() * 34) | 0), y = 44 + ((p.rnd() * 7) | 0); if (!p.get(x, y)) p.px(x, y, k % 3 ? 'p4' : 'p5'); }
  for (const [x, y] of [[3, 36], [36, 30], [33, 40], [6, 42]]) p.px(x, y, 'p4');
  an_shadow(p, 23, 49, 15, 3, .3);
});
pxDef('deco:firelantern', 36, 36, 18, 34, p => {
  an_post(p, 1, 3, 2, 31, ['w0', 'w1', 'w2']); an_post(p, 33, 3, 2, 31, ['w0', 'w1', 'w2']);
  p.rect(0, 3, 4, 1, 'w2'); p.rect(32, 3, 4, 1, 'w2');
  const sag = x => 4 + Math.round(6 * (1 - Math.pow((x - 17.5) / 15.5, 2)));
  for (let x = 3; x < 33; x++) p.px(x, sag(x), 'o2');
  for (const [x, c] of [[9, 'r'], [18, 'y'], [27, 'r']]) {
    const y = sag(x) + 2;
    p.hl(x - 2, y, 4, 'o2');
    const R = c === 'r' ? ['r0', 'r1', 'r2', 'r3', 'y3'] : ['y0', 'y1', 'y2', 'y3', 'y4'];
    an_lit(p, x - .5 + .5, y + 4.5, 3.6, 3.6, R);
    p.vl(x, y + 2, 5, c === 'r' ? 'y4' : 'y5'); p.px(x - 1, y + 3, c === 'r' ? 'y3' : 'y4');
    p.hl(x - 2, y + 1, 4, 'o2'); p.hl(x - 2, y + 8, 4, 'o2');
    p.vl(x, y + 9, 2, 'y3'); p.px(x - 1, y + 10, 'y2');
  }
  p.outline('o');
  an_shadow(p, 18, 34, 17, 1.6, .25);
});
pxDef('deco:scareking', 32, 40, 16, 38, p => {
  an_post(p, 15, 17, 2, 21);
  // 망토
  for (let y = 14; y <= 30; y++) { const h = 7 + ((y - 14) / 3 | 0); for (let x = 16 - h; x < 16 + h; x++) p.px(x, y, x < 16 - h + 2 ? 'r3' : 'r1'); }
  for (let x = 6; x < 26; x += 3) p.px(x, 30, 'r0');
  an_plank(p, 2, 16, 28, 2, ['w1', 'w2', 'w2', 'w3']);
  // 보라 옷
  for (let y = 15; y <= 27; y++) for (let x = 10; x < 22; x++) p.px(x, y, x < 12 ? 'v3' : x > 19 ? 'v1' : 'v2');
  for (let x = 4; x < 28; x++) { p.px(x, 15, 'v3'); p.px(x, 16, 'v2'); p.px(x, 17, 'v1'); }
  for (const y of [18, 21, 24]) { p.px(16, y, 'y3'); p.px(15, y, 'y4'); }
  p.hl(10, 26, 12, 'y2');
  for (const [x, y] of [[2, 15], [1, 16], [3, 18], [29, 15], [30, 16], [28, 18]]) p.px(x, y, 'y4');
  for (const x of [11, 13, 16, 19, 21]) { p.px(x, 28, 'y3'); p.px(x, 29, 'y4'); }
  // 머리
  an_lit(p, 16, 10, 5, 4.6, ['d1', 'd3', 'd4', 'd5', 'd6']);
  p.px(14, 10, 'd1'); p.px(18, 10, 'd1'); p.hl(14, 12, 5, 'd2'); p.px(13, 11, 'p3'); p.px(19, 11, 'p3');
  // 왕관
  p.map(['y.y.y.y', 'yYyYyYy', 'yrYcYry', 'YYYYYYY'], { y: 'y3', Y: 'y4', r: 'r3', c: 'c3' }, 12, 2);
  p.hl(12, 5, 8, 'y2'); p.px(12, 2, 'y5');
  p.outline('o');
  an_shadow(p, 17, 38, 10, 2);
});
pxDef('deco:snowman', 20, 26, 10, 24, p => {
  const S = ['s2', 's4', 's5', 's6', 'W'];
  an_lit(p, 10, 18, 7.5, 6, S);
  an_lit(p, 10, 8.5, 5.5, 5, S);
  // 목도리
  p.hl(5, 12, 10, 'r3'); p.hl(5, 13, 10, 'r2'); p.px(5, 12, 'r4'); p.rect(12, 14, 3, 4, 'r2'); p.px(12, 14, 'r3'); p.hl(12, 17, 3, 'r1');
  // 얼굴
  p.px(8, 7, 'o'); p.px(11, 7, 'o'); p.hl(9, 9, 3, 'y2'); p.px(12, 9, 'y1'); p.px(10, 10, 'y1');
  p.px(7, 9, 'p4'); p.px(13, 9, 'p4');
  for (const y of [16, 19, 22]) p.px(10, y, 'o2');
  // 모자
  p.rect(6, 3, 9, 1, 'c1'); p.rect(7, 0, 7, 3, 'c2'); p.vl(7, 0, 3, 'c3'); p.hl(7, 2, 7, 'r3');
  p.outline('s1');
  // 나뭇가지 팔
  p.line(4, 15, 1, 12, 'w1'); p.px(0, 12, 'w1'); p.px(1, 11, 'w1'); p.line(16, 15, 19, 12, 'w1'); p.px(19, 11, 'w1');
  an_shadow(p, 11, 24, 8.5, 1.8, .22);
});
pxDef('deco:boat', 40, 20, 20, 18, p => {
  // 물웅덩이
  p.oval(20, 14.5, 19.5, 4.5, 'b3'); p.oval(20, 14, 18, 3.6, 'b4');
  const hh = (x, rx, ry) => { const t = Math.abs((x + .5 - 20) / rx); return t >= 1 ? -1 : ry * Math.pow(1 - Math.pow(t, 1.8), .6); };
  // 선체 옆면 (테두리 아래)
  for (let x = 3; x < 37; x++) { const h = hh(x, 17, 4.6); if (h < 0) continue; const yb = Math.round(7 + h), d = Math.round(3.4 * (1 - Math.pow(Math.abs((x + .5 - 20) / 17), 2))); for (let y = yb; y <= yb + d; y++) p.px(x, y, y === yb + d ? 'w1' : y === yb + 1 ? 'r3' : x < 10 ? 'w3' : 'w2'); }
  // 테두리 렌즈 + 안쪽
  for (let x = 3; x < 37; x++) { const h = hh(x, 17, 4.6); if (h < 0) continue; for (let y = Math.round(7 - h); y <= Math.round(7 + h); y++) p.px(x, y, 'w4'); }
  for (let x = 5; x < 35; x++) { const h = hh(x, 15, 3.4); if (h < 0) continue; for (let y = Math.round(7.4 - h); y <= Math.round(7.4 + h); y++) p.px(x, y, y <= Math.round(7.4 - h) + 1 ? 'w0' : 'w1'); }
  for (let x = 5; x < 35; x++) { const h = hh(x, 17, 4.6); if (h > 0) p.px(x, Math.round(7 + h), 'w3'); }
  // 가로 의자 · 노
  for (const x of [13, 25]) { p.rect(x, 4, 3, 7, 'w3'); p.vl(x, 4, 7, 'w4'); p.vl(x + 2, 4, 7, 'w2'); }
  p.line(9, 3, 31, 10, 'w5'); p.line(9, 4, 31, 11, 'w3'); p.rect(29, 9, 4, 3, 'w4'); p.px(32, 11, 'w2');
  p.outline('o');
  for (const [x, y] of [[2, 16], [37, 15], [4, 13], [35, 18]]) p.px(x, y, 'b6');
});
pxDef('deco:easel', 22, 32, 11, 30, p => {
  p.line(4, 30, 10, 1, 'w3'); p.line(5, 30, 11, 1, 'w2'); p.line(17, 30, 12, 1, 'w2'); p.line(12, 30, 11, 12, 'w1');
  // 캔버스 (하늘 그림)
  p.rect(3, 4, 16, 13, 'd6');
  p.rect(4, 5, 14, 11, 'b4'); p.rect(4, 5, 14, 3, 'b3'); p.rect(13, 6, 3, 3, 'y4'); p.px(13, 6, 'y5');
  p.hl(5, 9, 4, 'W'); p.hl(6, 8, 2, 'W'); p.hl(9, 10, 3, 'W');
  p.rect(4, 13, 14, 3, 'g4'); p.hl(4, 12, 6, 'g4'); p.hl(10, 13, 8, 'g3'); p.px(4, 15, 'g3');
  p.hl(2, 17, 18, 'w3'); p.hl(2, 18, 18, 'w1');
  // 팔레트
  p.oval(17, 23, 3.5, 2, 'd5'); p.px(16, 22, 'r3'); p.px(18, 22, 'c3'); p.px(17, 24, 'y3');
  p.outline('o');
  an_shadow(p, 11.5, 30, 8, 1.6);
});
pxDef('deco:herbpot', 16, 18, 8, 16, p => {
  // 허브 가지: 바질(둥근 잎) · 로즈마리(가는 잎) · 라벤더
  p.map([
    '..........v.....',
    '...l.....vV.....',
    '..lLl.r..vt.....',
    '.lLLgl.r.t......',
    '..lgg.rRrt.lL...',
    '.l.g.rR.tRlLLl..',
    'lLlg..r.t.lgLl..',
    '.lggl.r.tlgg....',
    '..lggg.rgtgl....',
  ], { l: 'g3', L: 'g4', g: 'g2', r: 't2', R: 't3', t: 'g1', v: 'v3', V: 'v4' }, 1, 0);
  p.px(3, 3, 'g5'); p.px(12, 5, 'g5');
  for (let y = 9; y <= 16; y++) { const i = (y - 9) >> 2; for (let x = 3 + i; x <= 12 - i; x++) p.px(x, y, x < 5 + i ? 'r4' : x > 10 - i ? 'r2' : 'r3'); }
  p.hl(2, 9, 12, 'r4'); p.hl(2, 10, 12, 'r3'); p.hl(2, 11, 12, 'r1'); p.hl(4, 16, 8, 'r1'); p.px(2, 9, 'r5');
  p.rect(5, 13, 4, 2, 'd6'); p.px(8, 14, 'd5');
  p.outline('o');
  an_shadow(p, 8.5, 16, 5.5, 1.4);
});
pxDef('deco:cafetable', 32, 36, 16, 34, p => {
  // 의자
  for (const [x, d] of [[1, 1], [26, -1]]) {
    p.rect(x, 19, 5, 1, 't3'); p.rect(x + (d > 0 ? 0 : 4), 12, 1, 8, 't2');
    for (let y = 13; y < 19; y += 2) p.hl(x + (d > 0 ? 0 : 1), y, 4, 't3');
    p.rect(x, 20, 5, 2, 't2'); p.vl(x, 22, 6, 't1'); p.vl(x + 4, 22, 6, 't1');
  }
  // 기둥 · 테이블
  for (let y = 4; y < 31; y++) { p.px(15, y, 's4'); p.px(16, y, 's2'); }
  p.hl(12, 31, 8, 's2'); p.hl(13, 30, 6, 's3');
  p.oval(16, 20, 9, 3, 'W'); p.oval(16, 20.5, 9, 2.6, 's5'); p.oval(15.5, 19.6, 7.5, 1.8, 'W');
  p.hl(8, 22, 17, 's3');
  // 컵 · 꽃병
  p.rect(10, 17, 3, 3, 'W'); p.hl(10, 17, 3, 'w1'); p.px(13, 18, 'W'); p.px(12, 19, 's4');
  p.rect(19, 16, 2, 3, 'c3'); p.px(19, 15, 'g3'); p.px(20, 14, 'p3'); p.px(19, 13, 'p4'); p.px(21, 14, 'y3');
  // 파라솔
  for (let y = 0; y <= 5; y++) { const hw = Math.round(4 + y * 2.3); for (let x = 16 - hw; x < 16 + hw; x++) { const seg = Math.floor(Math.atan2(x + .5 - 16, y + 3) * 2.6 + 20) % 2; p.px(x, y, y === 5 ? (seg ? 't1' : 's4') : seg ? (x < 12 ? 't4' : 't3') : (x > 20 ? 's5' : 'W')); } }
  p.px(15, 0, 'y3'); p.px(16, 0, 'y3');
  p.outline('o');
  an_shadow(p, 17, 33.5, 14, 2);
});
