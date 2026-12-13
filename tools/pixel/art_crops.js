/* ===================================================================
   작물 · 수확물 픽셀 팩 (v6 "도트 마을")
   - crop:<id>:<0..3>  16 x h, 앵커 (8, h-3)  — 흙 타일은 엔진이 그림
   - item:<id>         16 x 16, 앵커 (8, 8)
   - 헬퍼는 모두 acr_ 접두어
   =================================================================== */

/* ---------- 램프 [어두움, 중간, 밝음, 하이라이트] ---------- */
const acr_LF = ['g2', 'g3', 'g4', 'g5'];          // 잎(앞)
const acr_LD = ['g1', 'g2', 'g3', 'g4'];          // 잎(뒤)
const acr_LY = ['g3', 'g4', 'g5', 'g6'];          // 연두 새잎
const acr_ST = ['g1', 'g2', 'g3', 'g4'];          // 줄기
const acr_WD = ['w1', 'w2', 'w3', 'w4'];          // 나무
const acr_RD = ['r1', 'r2', 'r3', 'r5'];
const acr_TM = ['r2', 'r3', 'r4', 'r5'];          // 토마토          // 빨강
const acr_RB = ['r2', 'r3', 'r4', 'r5'];          // 밝은 빨강(딸기)
const acr_OR = ['#A8481C', '#DD6A24', '#F5953A', '#FFD08A']; // 주황(당근·호박)
const acr_YL = ['y2', 'y3', 'y4', 'y6'];          // 노랑
const acr_GD = ['y1', 'y2', 'y3', 'y5'];          // 금빛
const acr_TN = ['d3', 'd4', 'd5', 'd6'];          // 감자 껍질
const acr_VP = ['v1', 'v2', 'v3', 'v5'];          // 포도
const acr_EG = ['v0', 'v1', 'v2', 'v4'];          // 가지
const acr_BL = ['c1', 'c2', 'c3', 'c5'];          // 블루베리
const acr_TL = ['t1', 't2', 't3', 't4'];          // 청록 잎(파인애플·양배추 겉잎)
const acr_SG = ['#4A6644', '#6E8C64', '#98B48E', '#C6DABC']; // 라벤더 잎(세이지)
const acr_CR = ['k2', 'k3', 'k4', 'k5'];          // 인삼 뿌리
const acr_CB = ['w0', 'w1', 'w2', 'w4'];          // 커피 원두
const acr_CF = ['g0', 'g1', 'g2', 'g4'];          // 커피 잎(짙은 광택)
const acr_PK = ['p1', 'p2', 'p3', 'p5'];          // 분홍

/* 날 색 → 외곽선 색 */
const acr_OLX = {
  '#A8481C': 'y0', '#DD6A24': 'y0', '#F5953A': 'y0', '#FFD08A': 'y0',
  '#4A6644': 'g0', '#6E8C64': 'g0', '#98B48E': 'g0', '#C6DABC': 'g0',
};

/* ---------- 마스크 ---------- */
function acr_pts(x0, y0, x1, y1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const r = [], dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { r.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  return r;
}
function acr_m() {
  const s = new Set();
  const M = {
    s,
    add(x, y) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < 16 && y < 40) s.add(y * 16 + x); return M; },
    del(x, y) { s.delete(y * 16 + x); return M; },
    has(x, y) { return x >= 0 && x < 16 && y >= 0 && s.has(y * 16 + x); },
    each(f) { for (const k of [...s]) f(k % 16, (k / 16) | 0); },
    oval(cx, cy, rx, ry) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b <= 1) M.add(x, y); } return M; },
    rect(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) M.add(x + i, y + j); return M; },
    line(x0, y0, x1, y1) { for (const [x, y] of acr_pts(x0, y0, x1, y1)) M.add(x, y); return M; },
    rows(r, ox, oy) { r.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.' && row[i] !== ' ') M.add(ox + i, oy + j); }); return M; },
    /* 잎: 가운데가 두꺼운 선 */
    leaf(x0, y0, x1, y1, w) {
      const P = acr_pts(x0, y0, x1, y1), n = P.length, hz = Math.abs(x1 - x0) > Math.abs(y1 - y0);
      const ox = hz ? 0 : (x1 >= x0 ? 1 : -1), oy = hz ? 1 : 0;
      P.forEach(([x, y], i) => {
        M.add(x, y); const t = i / Math.max(1, n - 1);
        if ((w || 2) >= 2 && t > .2 && t < .75) M.add(x + ox, y + oy);
        if ((w || 2) >= 3 && t > .3 && t < .6) M.add(x - ox, y - oy);
      });
      return M;
    },
    /* 2차 베지어 곡선 (w>1이면 가운데를 아래로 두껍게) */
    arc(x0, y0, cx, cy, x1, y1, w) {
      let lx = null, ly = null;
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, u = 1 - t, x = Math.round(u * u * x0 + 2 * u * t * cx + t * t * x1), y = Math.round(u * u * y0 + 2 * u * t * cy + t * t * y1);
        if (x === lx && y === ly) continue; lx = x; ly = y; M.add(x, y);
        if ((w || 1) > 1 && t > .12 && t < .72) M.add(x, y + 1);
      }
      return M;
    },
    /* 깃털 잎 (당근) */
    frond(x0, y0, x1, y1) {
      const P = acr_pts(x0, y0, x1, y1), hz = Math.abs(x1 - x0) > Math.abs(y1 - y0);
      P.forEach(([x, y], i) => { M.add(x, y); if (i > 0 && i < P.length - 1 && i % 2 === 0) { if (hz) M.add(x, y + ((i / 2) % 2 ? 1 : -1)); else M.add(x + ((i / 2) % 2 ? 1 : -1), y); } });
      return M;
    },
  };
  return M;
}

/* ---------- 칠하기 ---------- */
/* edge: 위/왼 가장자리 밝게, 아래/오른 어둡게.  ball: 왼위 광원 구 + 반사광 점 */
function acr_P(p, M, R, mode, spec) {
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1; M.each((x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, rx = Math.max(1, (x1 - x0 + 1) / 2), ry = Math.max(1, (y1 - y0 + 1) / 2);
  const out = [];
  M.each((x, y) => {
    const t = !M.has(x, y - 1), b = !M.has(x, y + 1), l = !M.has(x - 1, y), r = !M.has(x + 1, y); let c;
    if (mode === 'ball') {
      const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, v = nx * .8 + ny;
      c = v < -.6 ? R[2] : (v > .55 || (b && ny > .2) || (r && nx > .45)) ? R[0] : R[1];
    } else if (mode === 'flat') c = R[1];
    else {
      if (t && b) c = l ? R[2] : r ? R[0] : R[1];
      else if (t) c = R[2]; else if (b) c = R[0]; else if (l) c = R[2]; else if (r) c = R[0]; else c = R[1];
    }
    out.push([x, y, c]);
  });
  for (const [x, y, c] of out) p.px(x, y, c);
  if (mode === 'ball' && spec !== false && R[3]) {
    const sx = Math.floor(cx - rx * .5), sy = Math.floor(cy - ry * .5);
    if (M.has(sx, sy)) p.px(sx, sy, R[3]);
    if (rx >= 3 && ry >= 3 && M.has(sx + 1, sy)) p.px(sx + 1, sy, R[3]);
  }
  return M;
}
/* 이미 칠해진 픽셀 위에 마스크 둘레선(선택적 외곽선) */
function acr_ring(p, M, c) {
  const out = [];
  M.each((x, y) => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (!M.has(X, Y) && p.get(X, Y)) out.push([X, Y]); } });
  for (const [x, y] of out) p.px(x, y, c);
}
/* 둘레선 + 칠 */
function acr_F(p, M, R, mode, ring, spec) { acr_ring(p, M, ring || R[0]); return acr_P(p, M, R, mode, spec); }

/* ---------- 램프 외곽선 ---------- */
let acr_REV = null;
function acr_olc(v) {
  if (!acr_REV) { acr_REV = {}; for (const k in PAL) acr_REV[pxC(k)] = k; for (const k in acr_OLX) acr_REV[pxC(k)] = k; }
  const k = acr_REV[v]; if (!k) return 'o';
  if (acr_OLX[k]) return acr_OLX[k];
  const L = k.replace(/\d+$/, '');
  if (L === 'd') return 'd1';
  if (L === 'y') return 'y0';
  if (L === 'k') return 'k0';
  return PAL[L + '0'] ? L + '0' : 'o';
}
function acr_ol(p) {
  const out = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    if (p.get(x, y)) continue;
    // 얇은 틈(양옆 또는 위아래가 모두 차 있음)은 비워 둬서 줄기 사이가 뭉개지지 않게
    if ((p.get(x - 1, y) && p.get(x + 1, y)) || (p.get(x, y - 1) && p.get(x, y + 1))) continue;
    let best = 0;
    for (const [a, b] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) { const v = p.get(x + a, y + b); if (!v) continue; const c = acr_olc(v); if (!best || (best[1].charAt(0) === 'g' && c.charAt(0) !== 'g')) best = [v, c]; }
    if (best) out.push([x, y, best[1]]);
  }
  for (const [x, y, c] of out) p.px(x, y, c);
}

/* ---------- 공통 부품 ---------- */
function acr_mound(p, cx, B, rx) { acr_P(p, acr_m().oval(cx, B + .5, rx, 1.6), ['d2', 'd3', 'd4']); p.px(Math.floor(cx - rx * .4), B - 1, 'd5'); }
const acr_SPR = {
  dicot: ['.bb...bb.', 'baac.caab', '.cc.a.cc.', '....a....'],
  blade: ['....b..', '.b..a..', '..a.a.b', '..a.aa.', '...aa..'],
  frond: ['b..b..b', '.a.a.a.', '.ba.ab.', '..aaa..', '...a...'],
  spike: ['...b...', '.b.a.b.', '..aaa..', '.aaaaa.', '..aaa..'],
  twig: ['.bb.bb.', '.caaac.', '...a...', '...a...'],
  round: ['.bb.bb.', 'baabaab', 'caa.aac', '.c.a.c.', '...a...'],
};
function acr_s0(p, B, kind, R, seedC) {
  acr_mound(p, 7.5, B, 3.6);
  const rows = acr_SPR[kind], L = R || acr_LF, ox = 8 - Math.ceil(rows[0].length / 2), oy = B - rows.length;
  p.map(rows, { a: L[1], b: L[2], c: L[0] }, ox, oy);
  if (seedC) p.px(9, B - 1, seedC);
}
/* 꽃 (중심 + 4잎) */
function acr_flower(p, x, y, pet, mid) { p.px(x, y - 1, pet); p.px(x - 1, y, pet); p.px(x + 1, y, pet); p.px(x, y + 1, pet); p.px(x, y, mid); }
/* 반짝이 */
function acr_spark(p, x, y, c, big) { p.px(x, y, c || 'W'); if (big) { p.px(x - 1, y, 'y5'); p.px(x + 1, y, 'y5'); p.px(x, y - 1, 'y5'); p.px(x, y + 1, 'y5'); } }
/* 잎 뭉치: [cx,cy,rx,ry] 목록, 뒤(진한) → 앞(밝은) */
function acr_bush(p, back, front, RB, RF) {
  const Mb = acr_m(); for (const o of back) Mb.oval(...o); acr_P(p, Mb, RB || acr_LD);
  const Mf = acr_m(); for (const o of front) Mf.oval(...o); acr_F(p, Mf, RF || acr_LF, 'edge', (RB || acr_LD)[0]);
  return [Mb, Mf];
}
/* 잎사귀 결: 잎 덩어리 안에 밝은 점 몇 개 */
function acr_tuft(p, M, c, pts) { for (const [x, y] of pts) if (M.has(x, y)) p.px(x, y, c); }

/* ---------- 열매 부품 ---------- */
function acr_ball(p, cx, cy, rx, ry, R, ring) { return acr_F(p, acr_m().oval(cx, cy, rx, ry), R, 'ball', ring); }
/* 2x2 알 (블루베리·포도) */
function acr_bead(p, x, y, R) { p.px(x, y, R[2]); p.px(x + 1, y, R[1]); p.px(x, y + 1, R[1]); p.px(x + 1, y + 1, R[0]); }
/* 별 5x5 */
const acr_STAR = ['..x..', '.xxx.', 'xxxxx', '.xxx.', '.x.x.'];

/* ---------- 등록 ---------- */
function acr_crop(id, h, fn) {
  for (let st = 0; st < 4; st++) pxDef(`crop:${id}:${st}`, 16, h, 8, h - 3, p => {
    fn(p, st, h - 3);
    acr_ol(p);
    if (st > 0) p.shadow(9, h - 2.2, st === 3 ? 6.5 : 4.5, 1.6, .22);
  });
}
function acr_item(id, fn) { pxDef(`item:${id}`, 16, 16, 8, 8, p => { fn(p); p.outline('o'); }); }

/* ===================================================================
   작물
   =================================================================== */

/* 당근 */
acr_crop('carrot', 16, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'frond');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const M = acr_m().frond(7, B - 1, 4, B - 6).frond(8, B - 1, 8, B - 7).frond(8, B - 1, 11, B - 5); return acr_P(p, M, acr_LF); }
  if (st === 2) {
    acr_mound(p, 7.5, B, 3.5);
    const Mb = acr_m().frond(7, B - 1, 2, B - 7).frond(8, B - 1, 13, B - 7); acr_P(p, Mb, acr_LD);
    const M = acr_m().frond(7, B - 1, 5, B - 9).frond(8, B - 1, 8, B - 10).frond(8, B - 1, 11, B - 9); return acr_P(p, M, acr_LF);
  }
  acr_mound(p, 7.5, B, 5.5);
  const Mb = acr_m().frond(7, B - 3, 1, B - 9).frond(8, B - 3, 14, B - 9).frond(7, B - 3, 4, B - 12); acr_P(p, Mb, acr_LD);
  const M = acr_m().frond(7, B - 3, 6, B - 13).frond(8, B - 3, 10, B - 12).frond(8, B - 3, 12, B - 10).frond(7, B - 3, 3, B - 10); acr_P(p, M, acr_LF);
  acr_tuft(p, M, 'g5', [[6, B - 12], [10, B - 11], [3, B - 9]]);
  const C = acr_m().oval(7.5, B - .2, 3.6, 2.6); C.each((x, y) => { if (y > B) C.del(x, y); });
  acr_F(p, C, acr_OR, 'ball', 'y0');
  p.px(5, B - 1, acr_OR[0]); p.px(6, B - 1, acr_OR[0]); p.px(9, B, acr_OR[0]); p.px(10, B, acr_OR[0]);
  p.hl(4, B + 1, 8, 'd3'); p.px(3, B + 1, 'd4'); p.px(12, B, 'd4');
});

/* 토마토 (지지대) */
function acr_stake(p, x, top, B) { const M = acr_m().rect(x, top, 2, B - top + 1); acr_P(p, M, acr_WD); p.px(x, top, 'w5'); for (let y = top + 3; y < B; y += 4) p.px(x + 1, y, 'w1'); }
acr_crop('tomato', 24, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'dicot');
  if (st === 1) {
    acr_mound(p, 7.5, B, 3);
    const S = acr_m().line(7, B - 1, 7, B - 7); acr_P(p, S, acr_ST, 'flat');
    const M = acr_m().leaf(7, B - 3, 3, B - 5).leaf(8, B - 4, 11, B - 6).leaf(7, B - 7, 5, B - 10).leaf(8, B - 7, 10, B - 9);
    return acr_P(p, M, acr_LF);
  }
  acr_stake(p, 11, st === 2 ? B - 15 : B - 19, B);
  if (st === 2) {
    const S = acr_m().arc(7, B - 1, 6, B - 7, 9, B - 13); acr_P(p, S, acr_ST, 'flat');
    const [, Mf] = acr_bush(p, [[5, B - 6, 3, 2.5], [10, B - 9, 3, 2.2]], [[6, B - 9, 3, 2.5], [8, B - 13, 2.6, 2.2], [5, B - 3, 2.5, 1.8]]);
    acr_tuft(p, Mf, 'g5', [[5, B - 11], [7, B - 15]]);
    acr_flower(p, 4, B - 8, 'y4', 'y2'); acr_flower(p, 10, B - 12, 'y4', 'y2'); p.px(7, B - 5, 'y4');
    p.px(12, B - 11, 'g3'); p.px(12, B - 7, 'g3');
    return;
  }
  const S = acr_m().arc(7, B - 1, 5, B - 9, 9, B - 17); acr_P(p, S, acr_ST, 'flat');
  const [, Mf] = acr_bush(p, [[4.5, B - 7, 3.5, 3], [10.5, B - 11, 3.5, 3.2], [6, B - 15, 3.5, 2.6]], [[6.5, B - 10, 3.6, 3], [8, B - 16, 3, 2.4], [5, B - 3, 3, 2], [11, B - 5, 2.5, 2]]);
  acr_tuft(p, Mf, 'g5', [[5, B - 12], [7, B - 18], [4, B - 4]]);
  for (const [x, y, r] of [[4.5, B - 4.5, 2.6], [10.5, B - 8.5, 2.6], [5, B - 12.5, 2.4], [10, B - 15.5, 2.2]]) {
    acr_ball(p, x, y, r, r * .95, acr_TM, 'r1');
    p.px(Math.floor(x), Math.floor(y - r), 'g3'); p.px(Math.floor(x) - 1, Math.floor(y - r) + 1, 'g2'); p.px(Math.floor(x) + 1, Math.floor(y - r) + 1, 'g2');
  }
  acr_ball(p, 8, B - 6.5, 1.6, 1.5, acr_LY, 'g1');
});

/* 밀 */
function acr_ear(p, x, y, n, R, awn) {
  // x,y = 이삭 맨 위 왼쪽 (3픽셀 폭, n줄). R = [어두움, 중간, 밝음]
  p.px(x + 1, y, R[2]);
  for (let j = 1; j < n - 1; j++) { const e = j % 2; p.px(x, y + j, e ? R[2] : R[1]); p.px(x + 1, y + j, e ? R[1] : R[2]); p.px(x + 2, y + j, R[0]); }
  p.px(x + 1, y + n - 1, R[0]);
  if (awn) { p.px(x + 1, y - 1, awn); p.px(x + 1, y - 2, awn); p.px(x - 1, y - 1, awn); p.px(x + 3, y - 1, awn); }
}
acr_crop('wheat', 22, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'blade');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const M = acr_m().line(7, B - 1, 4, B - 7).line(7, B - 1, 7, B - 8).line(8, B - 1, 10, B - 9).line(8, B - 1, 12, B - 5).line(6, B - 1, 3, B - 4); return acr_P(p, M, acr_LF); }
  const gold = st === 3;
  const tops = gold ? [[0, B - 14], [4, B - 17], [8, B - 18], [12, B - 15]] : [[2, B - 11], [6, B - 13], [10, B - 12]];
  const n = gold ? 7 : 5;
  // 잎 (아래쪽)
  const L = acr_m().line(7, B - 1, 2, B - 6).line(8, B - 1, 13, B - 6).line(7, B - 2, 4, B - 9);
  acr_P(p, L, gold ? ['d3', 'd4', 'd5'] : acr_LD, 'flat');
  // 줄기
  const S = acr_m(); for (const [x, y] of tops) S.line(x + 1, y + n, x < 7 ? 7 : 8, B - 1);
  acr_P(p, S, gold ? ['d3', 'd5', 'd6'] : acr_ST, 'flat');
  const G = acr_m().line(7, B - 1, 5, B - 3).line(8, B - 1, 10, B - 3).line(7, B - 1, 7, B - 3); acr_P(p, G, acr_LF, 'flat');
  for (const [x, y] of tops) acr_ear(p, x, y, n, gold ? ['y2', 'y3', 'y5'] : ['g3', 'g4', 'g5'], gold ? 'y4' : null);
});

/* 옥수수 */
acr_crop('corn', 28, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'blade');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const M = acr_m().leaf(7, B - 1, 3, B - 7, 2).leaf(8, B - 1, 8, B - 9, 2).leaf(8, B - 2, 12, B - 6, 2); return acr_P(p, M, acr_LF); }
  const top = st === 2 ? B - 15 : B - 22;
  const S = acr_m().rect(7, top, 2, B - top); acr_P(p, S, acr_ST);
  const Lb = acr_m(), Lf = acr_m();
  if (st === 2) {
    Lb.arc(7, B - 4, 2, B - 9, 0, B - 5, 2).arc(8, B - 8, 13, B - 13, 15, B - 9, 2);
    Lf.arc(7, B - 11, 3, B - 16, 1, B - 14, 2).arc(8, B - 13, 11, B - 17, 13, B - 15, 2).leaf(8, top, 9, top - 3, 1);
  } else {
    Lb.arc(7, B - 4, 2, B - 10, 0, B - 6, 2).arc(8, B - 6, 13, B - 11, 15, B - 7, 2).arc(7, B - 13, 2, B - 19, 0, B - 17, 2);
    Lf.arc(7, B - 9, 3, B - 14, 1, B - 11, 2).arc(8, B - 17, 12, B - 21, 14, B - 19, 2).arc(7, B - 19, 4, B - 23, 3, B - 21, 1);
  }
  acr_P(p, Lb, acr_LD); acr_F(p, Lf, acr_LF, 'edge', 'g1');
  if (st === 2) return;
  // 수염꽃 (꼭대기)
  p.map(['.b.b.', 'b.a.b', '.aba.', '..a..'], { a: 'd4', b: 'y4' }, 5, top - 4);
  // 옥수수 자루 + 껍질
  const C = acr_m().oval(11, B - 12.5, 1.9, 4); acr_F(p, C, acr_YL, 'ball', 'y0');
  for (let y = B - 15; y <= B - 10; y += 2) p.px(11, y, 'y2');
  for (let y = B - 14; y <= B - 9; y += 2) p.px(12, y, 'y2');
  const H = acr_m().rows(['x...x', 'xx.xx', 'xx.xx', '.xxx.', '..x..'], 8.5, B - 11); acr_F(p, H, acr_LY, 'edge', 'g1');
  p.px(11, B - 17, 'r4'); p.px(10, B - 18, 'd4'); p.px(12, B - 18, 'r4');
});

/* 감자 */
acr_crop('potato', 16, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'round');
  if (st === 1) { acr_mound(p, 7.5, B, 3.5); acr_bush(p, [[5, B - 3, 2.2, 1.8], [10, B - 3, 2.2, 1.8]], [[7.5, B - 5, 2.3, 2]]); return; }
  if (st === 2) {
    acr_mound(p, 7.5, B, 5);
    const [, Mf] = acr_bush(p, [[4, B - 4, 3, 2.5], [11, B - 4, 3, 2.5]], [[7.5, B - 7, 3.5, 2.8], [4.5, B - 2, 2.5, 1.6], [11, B - 2, 2.5, 1.6]]);
    acr_tuft(p, Mf, 'g5', [[6, B - 8], [3, B - 3]]);
    p.px(8, B - 10, 'g4'); p.px(8, B - 11, 's5'); return;
  }
  const [, Mf] = acr_bush(p, [[3.5, B - 5, 3.4, 3], [12, B - 5, 3.4, 3], [7.5, B - 8, 4, 3]], [[7.5, B - 6, 4, 3.2]]);
  acr_tuft(p, Mf, 'g5', [[5, B - 8], [9, B - 7], [2, B - 6]]);
  // 꽃 (흰/연보라)
  acr_flower(p, 4, B - 8, 'v5', 'y4'); acr_flower(p, 9, B - 10, 's6', 'y4'); acr_flower(p, 12, B - 7, 'v4', 'y4');
  // 흙 위로 드러난 감자
  acr_mound(p, 7.5, B + .3, 7);
  for (const [x, y, w] of [[1, B - 1, 6], [9, B, 5]]) {
    const M = acr_m().rows(w === 6 ? ['.xxxx.', 'xxxxxx', 'xxxxx.'] : ['.xxx.', 'xxxxx', '.xxxx'], x, y); acr_F(p, M, acr_TN, 'ball', 'd1');
    p.px(x + 2, y + 1, 'd3'); p.px(x + w - 2, y + 2, 'd3'); p.px(x + 1, y, 'd6');
  }
  p.hl(2, B + 2, 3, 'd3'); p.hl(10, B + 2, 3, 'd3'); p.px(7, B + 1, 'd4');
});

/* 딸기 */
function acr_straw(p, x, y) {
  const M = acr_m().rows(['xxxx', 'xxxx', 'xxxx', '.xx.'], x, y); acr_F(p, M, acr_RB, 'ball', 'r1');
  p.px(x + 1, y + 1, 'y5'); p.px(x + 3, y + 2, 'y4'); p.px(x + 1, y + 3, 'y4'); p.px(x + 2, y + 2, 'y5');
  p.px(x, y - 1, 'g3'); p.px(x + 1, y - 1, 'g4'); p.px(x + 2, y - 1, 'g3'); p.px(x + 3, y - 1, 'g3'); p.px(x + 1, y - 2, 'g2');
}
acr_crop('berry', 16, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'round');
  const tri = (M, x, y, s) => { M.oval(x - 1.6 * s, y, 1.5 * s, 1.2 * s).oval(x + 1.6 * s, y, 1.5 * s, 1.2 * s).oval(x, y - 1.4 * s, 1.5 * s, 1.3 * s); return M; };
  if (st === 1) { acr_mound(p, 7.5, B, 3.5); const S = acr_m().line(7, B - 1, 5, B - 4).line(8, B - 1, 10, B - 5); acr_P(p, S, acr_ST, 'flat'); const M = acr_m(); tri(M, 4.5, B - 4.5, 1); tri(M, 10.5, B - 5.5, 1); return acr_P(p, M, acr_LF); }
  const Mb = acr_m(); tri(Mb, 3.5, B - 4.5, 1.15); tri(Mb, 11.5, B - 4.5, 1.15); acr_P(p, Mb, acr_LD);
  const Mf = acr_m(); tri(Mf, 7.5, B - 6, 1.25); Mf.oval(4, B - 1.5, 2.2, 1.4).oval(11, B - 1.5, 2.2, 1.4); acr_F(p, Mf, acr_LF, 'edge', 'g1');
  acr_tuft(p, Mf, 'g5', [[6, B - 9], [7, B - 8]]);
  if (st === 2) { acr_flower(p, 3, B - 6, 's6', 'y4'); acr_flower(p, 12, B - 7, 's6', 'y4'); acr_flower(p, 8, B - 3, 's6', 'y4'); return; }
  acr_straw(p, 1, B - 2); acr_straw(p, 10, B - 3); acr_straw(p, 6, B - 1);
  acr_flower(p, 12, B - 8, 's6', 'y4');
});

/* 호박 */
function acr_bigleaf(p, cx, cy, r, R) { const M = acr_m().oval(cx, cy, r, r * .8); M.add(Math.floor(cx), Math.floor(cy - r * .8) - 1); acr_F(p, M, R || acr_LF, 'edge', 'g1'); p.line(Math.floor(cx), Math.floor(cy + r * .5), Math.floor(cx - r * .4), Math.floor(cy - r * .4), (R || acr_LF)[0]); return M; }
acr_crop('pumpkin', 18, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'dicot');
  if (st === 1) { acr_mound(p, 7.5, B, 3); p.vl(7, B - 3, 3, 'g2'); acr_bigleaf(p, 5, B - 4, 2.6); acr_bigleaf(p, 10.5, B - 5, 2.8); return; }
  if (st === 2) {
    const V = acr_m().arc(1, B - 1, 7, B + 1, 14, B - 2); acr_P(p, V, acr_ST, 'flat');
    acr_bigleaf(p, 4, B - 5, 3.2, acr_LD); acr_bigleaf(p, 11, B - 6, 3.4); acr_bigleaf(p, 7.5, B - 3, 2.6);
    p.map(['.y.y.', '.yYy.', '..y..'], { y: 'y3', Y: 'y5' }, 11, B - 3); p.px(13, B - 1, 'g3');
    return;
  }
  const V = acr_m().arc(0, B - 2, 3, B + 1, 6, B); acr_P(p, V, acr_ST, 'flat');
  acr_bigleaf(p, 2.5, B - 7, 2.8, acr_LD); acr_bigleaf(p, 13, B - 6, 2.6, acr_LD);
  // 호박
  const M = acr_m().oval(7.5, B - 3.5, 6.5, 4.6); acr_F(p, M, acr_OR, 'ball', 'y0');
  for (const [x0, y0, x1, y1] of [[5, B - 7, 4, B - 1], [10, B - 7, 11, B - 1], [7, B - 7, 7, B - 1]]) p.line(x0, y0, x1, y1, x0 === 7 ? acr_OR[1] : acr_OR[0]);
  p.px(3, B - 6, acr_OR[3]); p.px(4, B - 6, acr_OR[2]); p.px(2, B - 5, acr_OR[2]);
  // 꼭지
  const T = acr_m().rect(7, B - 10, 2, 3); acr_F(p, T, ['w1', 'w2', 'w3'], 'edge', 'w0'); p.px(9, B - 10, 'g3'); p.px(10, B - 11, 'g3'); p.px(11, B - 10, 'g3');
  acr_bigleaf(p, 12.5, B - 1, 2, acr_LF);
});

/* 양배추 */
acr_crop('cabbage', 16, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'round', acr_TL);
  if (st === 1) { acr_mound(p, 7.5, B, 3.5); const M = acr_m().oval(5, B - 3, 2.3, 2).oval(10, B - 3.5, 2.3, 2).oval(7.5, B - 5, 2, 1.8); acr_P(p, M, acr_TL); return; }
  const Mb = acr_m().oval(3, B - 3.5, 3.2, 2.6).oval(12, B - 3.5, 3.2, 2.6).oval(7.5, B - 1, 6.5, 1.8); acr_P(p, Mb, acr_TL);
  for (const [x0, y0, x1, y1] of [[5, B - 2, 2, B - 4], [10, B - 2, 13, B - 4]]) p.line(x0, y0, x1, y1, 't4');
  if (st === 2) { const H = acr_m().oval(7.5, B - 4, 3.5, 3); acr_F(p, H, ['g3', 'g4', 'g5'], 'ball', 't1'); p.px(7, B - 6, 'g6'); return; }
  const H = acr_m().oval(7.5, B - 5, 5, 4.4); acr_F(p, H, ['g4', 'g5', 'g6', 'y6'], 'ball', 't1');
  // 잎맥 · 겹친 잎
  p.line(7, B - 1, 7, B - 7, 'g4'); p.line(7, B - 4, 4, B - 7, 'g4'); p.line(8, B - 3, 11, B - 6, 'g4');
  const W = acr_m().rows(['x......x', 'xx....xx', 'xxx..xxx', '.xxxxxx.'], 3.5, B - 4).oval(2.8, B - 3, 1.5, 2).oval(12.2, B - 3, 1.5, 2);
  acr_F(p, W, acr_TL, 'edge', 't0');
  p.px(4, B - 3, 't4'); p.px(11, B - 3, 't4');
});

/* 수박 / 황금 수박 */
/* 타원 몸통을 따라 휘는 줄무늬 */
function acr_stripes(p, M, cx, cy, rx, ry, c, c2) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = (y + .5 - cy) / ry; if (Math.abs(dy) >= 1) continue; const w = rx * Math.sqrt(1 - dy * dy);
    for (const k of [-.78, -.3, .2, .66]) {
      const x = Math.floor(cx + k * w + ((y & 1) && Math.abs(k) < .5 ? .5 : 0));
      if (!M.has(x, y) || (k < 0 && dy < -.35 && k < -.5)) continue;
      p.px(x, y, c); if (M.has(x + 1, y) && (Math.abs(k) < .5 || Math.abs(dy) < .6)) p.px(x + 1, y, c2 && dy < -.55 ? c2 : c);
    }
  }
}
function acr_melon(p, st, B, gold) {
  if (st === 0) return acr_s0(p, B, 'round');
  const R = gold ? ['y3', 'y4', 'y5', 'y6'] : ['g3', 'g4', 'g5', 'g6'], SC = gold ? 'y3' : 'g1', RG = gold ? 'y0' : 'g0';
  if (st === 1) { acr_mound(p, 7.5, B, 3); p.vl(7, B - 3, 3, 'g2'); acr_bigleaf(p, 4.5, B - 4, 2.4); acr_bigleaf(p, 10.5, B - 4.5, 2.6); p.px(12, B - 1, 'g3'); p.px(13, B - 2, 'g3'); return; }
  if (st === 2) {
    const V = acr_m().arc(1, B, 7, B - 3, 14, B - 1); acr_P(p, V, acr_ST, 'flat');
    acr_bigleaf(p, 4, B - 5, 2.9, acr_LD); acr_bigleaf(p, 11, B - 5.5, 3);
    const m = acr_m().oval(7.5, B - 1, 2.6, 1.8); acr_F(p, m, R, 'ball', RG); p.px(6, B - 1, SC); p.px(8, B - 1, SC);
    acr_flower(p, 13, B - 2, 'y4', 'y2'); return;
  }
  acr_bigleaf(p, 2, B - 3, 2, acr_LD);
  const V = acr_m().arc(10, B - 7, 12, B - 9, 14, B - 8).add(15, B - 9).add(15, B - 10); acr_P(p, V, acr_ST, 'flat');
  const M = acr_m().oval(7.5, B - 3.2, 7, 4.4); acr_F(p, M, R, 'ball', gold ? 'y1' : RG, false);
  acr_stripes(p, M, 7.5, B - 3.2, 7, 4.4, SC, R[1]);
  p.px(3, B - 6, R[3]); p.px(4, B - 6, R[3]); p.px(2, B - 5, R[2]);
  p.px(8, B - 8, 'g2'); p.px(8, B - 9, 'g3'); p.px(9, B - 10, 'g3');
  if (gold) { acr_spark(p, 1, B - 10, 'W', true); acr_spark(p, 14, B - 12, 'W', true); acr_spark(p, 11, B - 4, 'W'); }
}
acr_crop('melon', 18, (p, st, B) => acr_melon(p, st, B, false));
acr_crop('goldmelon', 18, (p, st, B) => acr_melon(p, st, B, true));

/* 고추 */
function acr_chili(p, x, y, R, curl) {
  const M = acr_m().rows(curl ? ['xx.', 'xx.', 'xx.', '.xx', '..x'] : ['.xx', '.xx', '.xx', 'xx.', 'x..'], x, y); acr_F(p, M, R, 'edge', R === acr_OR ? 'y0' : 'r0');
  const o = curl ? 0 : 1; p.px(x + o, y, R[3]); p.px(x + o, y + 1, R[2]); p.px(x + o, y - 1, 'g3'); p.px(x + o + 1, y - 1, 'g2'); p.px(x + o, y - 2, 'g2');
}
acr_crop('pepper', 22, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'twig');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().line(7, B - 1, 7, B - 7); acr_P(p, S, acr_ST, 'flat'); const M = acr_m().leaf(7, B - 3, 3, B - 5).leaf(8, B - 4, 12, B - 6).leaf(7, B - 7, 5, B - 9).leaf(8, B - 7, 10, B - 10); return acr_P(p, M, acr_LF); }
  const S = acr_m().line(7, B - 1, 7, B - (st === 2 ? 12 : 15)).line(7, B - 7, 3, B - 10).line(8, B - 9, 12, B - 12); acr_P(p, S, acr_ST, 'flat');
  if (st === 2) {
    const [, Mf] = acr_bush(p, [[4, B - 9, 2.8, 2.2], [11, B - 11, 2.8, 2.2]], [[7.5, B - 12, 3, 2.4], [5, B - 4, 2.6, 1.8], [10, B - 6, 2.6, 1.8]]);
    acr_tuft(p, Mf, 'g5', [[6, B - 13], [4, B - 5]]);
    acr_flower(p, 3, B - 12, 's6', 'y4'); acr_flower(p, 12, B - 9, 's6', 'y4'); return;
  }
  const [, Mf] = acr_bush(p, [[3.5, B - 11, 3, 2.4], [12, B - 13, 3, 2.4], [7.5, B - 7, 3, 2.5]], [[7.5, B - 15, 3.2, 2.6], [4, B - 5, 3, 2], [11, B - 7, 3, 2]]);
  acr_tuft(p, Mf, 'g5', [[6, B - 16], [3, B - 6], [10, B - 8]]);
  acr_chili(p, 2, B - 10, acr_TM, true); acr_chili(p, 11, B - 12, acr_TM, false); acr_chili(p, 6, B - 5, acr_OR, true); acr_chili(p, 11, B - 5, acr_TM, false);
});

/* 포도 (덕) */
function acr_trellis(p, B, top) { const M = acr_m().rect(1, top, 2, B - top + 1).rect(13, top, 2, B - top + 1).rect(0, top, 16, 2); acr_P(p, M, acr_WD); p.hl(1, top, 14, 'w4'); }
acr_crop('grape', 28, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'twig');
  const top = B - 21;
  acr_trellis(p, B, top);
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().arc(7, B - 1, 6, B - 5, 8, B - 8); acr_P(p, S, acr_WD, 'flat'); acr_bush(p, [[6, B - 4, 2, 1.6]], [[9, B - 6, 2.2, 1.8], [7, B - 8, 2, 1.6]]); return; }
  const S = acr_m().arc(7, B - 1, 4, B - 10, 2, top + 2).arc(8, B - 1, 11, B - 12, 13, top + 2).line(2, top + 2, 13, top + 2); acr_P(p, S, acr_WD);
  const L = st === 2 ? [[4, B - 8, 2.3, 2], [11, B - 12, 2.3, 2], [5, top + 3, 3, 2], [11, top + 3, 3, 2]] : [[3, top + 3.5, 3.2, 2.2], [8, top + 3.5, 3.2, 2.4], [13, top + 3.5, 3, 2.2], [4, B - 9, 2.2, 2], [11, B - 6, 2.2, 2]];
  const [, Mf] = acr_bush(p, L.map(o => [o[0] + 1, o[1] + 1, o[2] * .8, o[3] * .8]), L);
  acr_tuft(p, Mf, 'g5', [[2, top + 2], [7, top + 2], [12, top + 2]]);
  if (st === 2) { p.px(5, top + 6, 'g4'); p.px(6, top + 6, 'g4'); p.px(5, top + 7, 'g3'); p.px(10, top + 6, 'g4'); p.px(10, top + 7, 'g3'); return; }
  for (const [bx, by] of [[3, top + 5], [9, top + 6]]) {
    const M = acr_m().rows(['xxxxxx', 'xxxxxx', '.xxxx.', '.xxxx.', '..xx..', '..xx..'], bx, by); acr_ring(p, M, 'v0');
    for (const [i, j] of [[0, 0], [2, 0], [4, 0], [1, 2], [3, 2], [2, 4]]) acr_bead(p, bx + i, by + j, acr_VP);
    p.px(bx + 1, by, 'v5'); p.px(bx + 2, by + 2, 'v5');
  }
});

/* 블루베리 */
acr_crop('blueberry', 22, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'twig');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().line(7, B - 1, 7, B - 6).line(7, B - 4, 10, B - 7); acr_P(p, S, acr_WD, 'flat'); acr_bush(p, [[5, B - 6, 2, 1.6]], [[8, B - 8, 2.2, 1.8], [10.5, B - 7, 1.8, 1.4]]); return; }
  const S = acr_m().rect(7, B - 4, 2, 4).line(7, B - 4, 4, B - 7).line(8, B - 4, 11, B - 7); acr_P(p, S, acr_WD);
  if (st === 2) { const [, Mf] = acr_bush(p, [[5, B - 9, 3.6, 3.2], [10.5, B - 9, 3.6, 3.2]], [[7.5, B - 11, 4, 3.4], [5, B - 6, 2.6, 2]]); acr_tuft(p, Mf, 'g5', [[5, B - 13], [8, B - 13], [4, B - 7]]); p.px(6, B - 9, 'p5'); p.px(10, B - 11, 'p5'); p.px(11, B - 7, 'p5'); return; }
  const [, Mf] = acr_bush(p, [[3.5, B - 9, 3.6, 3.6], [12, B - 9, 3.6, 3.6], [7.5, B - 14, 4.5, 3.6]], [[7.5, B - 10, 5.6, 4.6], [6, B - 14, 3.4, 2.6]]);
  acr_tuft(p, Mf, 'g5', [[4, B - 13], [6, B - 16], [3, B - 10]]);
  for (const [x, y] of [[2, B - 10], [9, B - 14], [11, B - 8], [5, B - 6]]) {
    const M = acr_m().rows(['xx.', 'xxxx', '.xxx'], x, y).rows(['..xx', '...x'], x, y - 1); acr_ring(p, M, 'c0');
    acr_bead(p, x, y, acr_BL); acr_bead(p, x + 2, y - 1, acr_BL); acr_bead(p, x + 1, y + 1, acr_BL); p.px(x + 1, y + 2, 'c1'); p.px(x + 2, y + 2, 'c0');
    p.px(x, y, 'c4');
  }
});

/* 해바라기 */
acr_crop('sunflower', 28, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'dicot');
  if (st === 1) { acr_mound(p, 7.5, B, 3); p.vl(7, B - 5, 5, 'g2'); acr_bigleaf(p, 5, B - 6, 2.4); acr_bigleaf(p, 10, B - 7, 2.4); return; }
  const top = st === 2 ? B - 15 : 9;
  const S = acr_m().rect(7, top, 2, B - top); acr_P(p, S, acr_ST);
  acr_bigleaf(p, 4, B - 5, 3, acr_LD); acr_bigleaf(p, 11.5, B - 8, 3); acr_bigleaf(p, 4.5, B - 12, 2.6);
  if (st === 2) { acr_ball(p, 7.5, top - 1.5, 2.6, 2.2, acr_LF, 'g1'); p.px(6, top - 4, 'y4'); p.px(9, top - 4, 'y4'); p.px(5, top - 2, 'y4'); p.px(10, top - 2, 'y4'); return; }
  acr_bigleaf(p, 11, B - 15, 2.6, acr_LD);
  // 꽃 머리
  const Pm = acr_m().oval(7.5, 6.5, 7, 6.2); for (let a = 0; a < 12; a++) { const t = a / 12 * Math.PI * 2; Pm.add(7.5 + Math.cos(t) * 7.4, 6.5 + Math.sin(t) * 6.6); }
  // 꽃잎 홈
  for (let a = 0; a < 12; a++) { const t = (a + .5) / 12 * Math.PI * 2; Pm.del(Math.floor(7.5 + Math.cos(t) * 6.8), Math.floor(6.5 + Math.sin(t) * 6)); }
  acr_F(p, Pm, acr_YL, 'ball', 'y1', false);
  for (let a = 0; a < 12; a++) { const t = (a + .5) / 12 * Math.PI * 2; p.px(Math.floor(7.5 + Math.cos(t) * 5.3), Math.floor(6.5 + Math.sin(t) * 4.7), 'y2'); }
  const Cm = acr_m().oval(7.5, 6.5, 3.4, 3.2); acr_F(p, Cm, ['w0', 'w1', 'w2', 'w3'], 'ball', 'y0');
  for (const [x, y] of [[6, 5], [8, 6], [7, 8], [9, 4], [5, 7]]) p.px(x, y, 'w0');
  p.px(6, 4, 'w3'); p.px(3, 2, 'y6'); p.px(4, 2, 'y5');
});

/* 가지 */
function acr_egg(p, x, y) {
  const M = acr_m().rows(['.xx.', '.xx.', 'xxxx', 'xxxx', 'xxxx', 'xxxx', '.xx.'], x, y); acr_F(p, M, acr_EG, 'ball', 'o', false);
  p.px(x + 1, y + 3, 'v3'); p.px(x + 1, y + 4, 'v2');
  p.map(['g.gg.', '.ggg.', '..g..'], { g: 'g3' }, x - 1, y - 1); p.px(x + 2, y - 2, 'g2');
}
acr_crop('eggplant', 22, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'dicot');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().line(7, B - 1, 7, B - 6); acr_P(p, S, acr_ST, 'flat'); acr_bush(p, [[5, B - 4, 2.2, 1.6]], [[10, B - 5, 2.4, 1.7], [7, B - 7, 2.2, 1.7]]); return; }
  const S = acr_m().line(7, B - 1, 7, B - 15).line(7, B - 8, 3, B - 12).line(8, B - 10, 12, B - 14); acr_P(p, S, acr_ST, 'flat');
  const [, Mf] = acr_bush(p, [[3.5, B - 12, 3.2, 2.5], [12, B - 14, 3.2, 2.5], [7.5, B - 9, 3, 2.5]], [[7.5, B - 15, 3.3, 2.7], [4, B - 6, 3, 2.2], [11.5, B - 8, 3, 2.2]]);
  acr_tuft(p, Mf, 'g5', [[6, B - 16], [3, B - 7], [10, B - 9]]);
  if (st === 2) { acr_flower(p, 4, B - 9, 'v3', 'y4'); acr_flower(p, 11, B - 11, 'v3', 'y4'); acr_flower(p, 7, B - 4, 'v4', 'y4'); return; }
  acr_egg(p, 2, B - 10); acr_egg(p, 10, B - 12); acr_egg(p, 7, B - 6);
});

/* 파인애플 */
acr_crop('pineapple', 20, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'spike', acr_TL);
  const fan = (M, cx, y, n, h, w) => { for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1) * 2 - 1; M.leaf(cx, y, cx + t * w, y - h + Math.abs(t) * h * .45, 2); } return M; };
  if (st === 1) { acr_mound(p, 7.5, B, 3); const M = fan(acr_m(), 7.5, B - 1, 5, 6, 5); return acr_P(p, M, acr_TL); }
  if (st === 2) { const Mb = fan(acr_m(), 7.5, B - 1, 6, 9, 7.4); acr_P(p, Mb, ['t0', 't1', 't2']); const M = fan(acr_m(), 7.5, B - 1, 5, 10, 4); acr_P(p, M, acr_TL); p.px(7, B - 4, 'p3'); p.px(8, B - 5, 'r4'); return; }
  const Mb = fan(acr_m(), 7.5, B - 1, 6, 6, 7.4); acr_P(p, Mb, ['t0', 't1', 't2']);
  const Mf = fan(acr_m(), 7.5, B - 1, 4, 4, 5); acr_F(p, Mf, acr_TL, 'edge', 't0');
  // 열매
  const F = acr_m().oval(7.5, B - 7.5, 3.6, 4.6); acr_F(p, F, acr_GD, 'ball', 'y0', false);
  F.each((x, y) => { if ((x + y) % 3 === 0 && (x - y + 99) % 3 !== 0) p.px(x, y, 'y1'); });
  F.each((x, y) => { if ((x + y) % 3 === 1 && (x - y + 99) % 3 === 1) p.px(x, y, 'y4'); });
  p.px(5, B - 10, 'y5'); p.px(5, B - 9, 'y4');
  // 왕관
  const C = acr_m().leaf(7, B - 12, 4, B - 15, 1).leaf(7, B - 12, 7, B - 17, 2).leaf(8, B - 12, 11, B - 15, 1).leaf(8, B - 12, 9, B - 16, 1).leaf(7, B - 12, 5, B - 16, 1).rect(6, B - 13, 4, 2);
  acr_F(p, C, acr_TL, 'edge', 't0');
});

/* 벼 */
function acr_blades(B, tips, x0) { const M = acr_m(); for (const [x, y] of tips) M.line(x < 7.5 ? 7 : 8, B - 1, x, y); return M; }
function acr_panicle(p, x0, y0, cx, cy, x1, y1) {
  const pts = [], seen = new Set();
  for (let k = 0; k <= 48; k++) { const t = k / 48, u = 1 - t, x = Math.round(u * u * x0 + 2 * u * t * cx + t * t * x1), y = Math.round(u * u * y0 + 2 * u * t * cy + t * t * y1), key = x + ',' + y; if (!seen.has(key)) { seen.add(key); pts.push([x, y]); } }
  const dir = x1 < x0 ? -1 : 1, top = Math.min(...pts.map(q => q[1]));
  pts.forEach(([x, y]) => p.px(x, y, y > top + 4 ? 'g3' : 'd5'));
  // 낟알: 꼭대기를 넘어 숙인 부분에 매달림
  let i = 0, past = false;
  for (const [x, y] of pts) { if (y === top) past = true; if (!past && y > top + 2) continue; i++; p.px(x, y, i % 2 ? 'y4' : 'y3'); if (i % 2) p.px(x + dir, y + 1, 'y5'); else p.px(x - dir, y + 1, 'y3'); }
  p.px(x1, y1 + 1, 'y2');
}
acr_crop('rice', 22, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'blade', acr_LY);
  if (st === 1) { acr_mound(p, 7.5, B, 3); return acr_P(p, acr_blades(B, [[3, B - 5], [5, B - 8], [7, B - 9], [9, B - 8], [12, B - 6]]), acr_LY, 'flat'); }
  if (st === 2) {
    acr_P(p, acr_blades(B, [[0, B - 7], [3, B - 11], [12, B - 12], [15, B - 7]]), acr_LD, 'flat');
    acr_P(p, acr_blades(B, [[5, B - 10], [10, B - 9], [2, B - 4], [13, B - 4]]), acr_LF, 'flat');
    for (const [x0, cx, x1, y1] of [[7, 5, 4, B - 15], [8, 10, 11, B - 16]]) { const A = acr_m().arc(x0, B - 4, cx, B - 12, x1, y1); acr_P(p, A, ['g3', 'g4', 'g4'], 'flat'); p.px(x1, y1 - 1, 'g5'); p.px(x1 + (x1 < 7 ? -1 : 1), y1, 'g5'); p.px(x1, y1 + 2, 'g5'); }
    return;
  }
  acr_P(p, acr_blades(B, [[0, B - 7], [3, B - 11], [12, B - 12], [15, B - 7]]), ['g2', 'g3', 'g4'], 'flat');
  acr_P(p, acr_blades(B, [[5, B - 10], [10, B - 9], [2, B - 4], [13, B - 4]]), ['g3', 'g4', 'g4'], 'flat');
  acr_panicle(p, 7, B - 4, 4, B - 21, 1, B - 12);
  acr_panicle(p, 8, B - 4, 11, B - 21, 14, B - 13);
  acr_panicle(p, 7, B - 4, 7, B - 19, 9, B - 13);
});

/* 라벤더 */
acr_crop('lavender', 20, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'blade', acr_SG);
  const clump = (h, w) => { const M = acr_m(); for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1; M.line(7.5 + t, B - 1, 7.5 + t * w, B - h + Math.abs(t) * 2); } return M; };
  if (st === 1) { acr_mound(p, 7.5, B, 3); return acr_P(p, clump(6, 5), acr_SG); }
  acr_P(p, clump(6, 7), acr_SG);
  const tops = st === 2 ? [[3, B - 11], [6, B - 13], [9, B - 12], [12, B - 10]] : [[2, B - 11], [4, B - 14], [7, B - 16], [10, B - 15], [13, B - 12]];
  const S = acr_m(); for (const [x, y] of tops) S.line(x, y + 3, 7 + (x > 7 ? 1 : 0), B - 3); acr_P(p, S, acr_SG, 'flat');
  for (const [x, y] of tops) {
    const n = st === 2 ? 3 : 5, R = st === 2 ? ['#6E8C64', '#98B48E', '#C6DABC'] : ['v1', 'v2', 'v3', 'v4'];
    for (let j = 0; j < n; j++) { p.px(x - (j % 2), y + j, R[j % 2 ? 1 : 2]); p.px(x + 1 - (j % 2), y + j, R[0]); }
    p.px(x, y - 1, st === 2 ? R[2] : 'v4');
  }
});

/* 별사과 (작은 나무) */
function acr_star(p, x, y) { const M = acr_m().rows(acr_STAR, x, y); acr_F(p, M, ['y2', 'y3', 'y4', 'y6'], 'ball', 'y0'); p.px(x + 2, y + 1, 'y6'); }
acr_crop('starfruit', 26, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'twig');
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().rect(7, B - 7, 1, 7); acr_P(p, S, acr_WD, 'flat'); acr_bush(p, [[6, B - 7, 2, 1.6]], [[9, B - 8, 2.2, 1.8], [7, B - 10, 2.2, 1.7]]); return; }
  const big = st === 3, cy = big ? B - 14 : B - 11;
  const S = acr_m().rect(7, cy, 2, B - cy).line(6, B - 1, 5, B).line(9, B - 1, 10, B); acr_P(p, S, acr_WD);
  const back = big ? [[3, cy + 1, 3.2, 3], [12, cy + 1, 3.2, 3], [7.5, cy - 4, 5, 3.6]] : [[4, cy + 1, 2.8, 2.4], [11, cy + 1, 2.8, 2.4]];
  const front = big ? [[7.5, cy, 6.4, 5], [5, cy - 4, 3.6, 2.8], [3, cy + 3, 2.4, 1.8], [12.5, cy + 3, 2.4, 1.8]] : [[7.5, cy - 1, 4.6, 4], [5.5, cy - 4, 2.8, 2.2]];
  const [, Mf] = acr_bush(p, back, front);
  acr_tuft(p, Mf, 'g5', big ? [[4, cy - 5], [6, cy - 6], [2, cy], [9, cy - 2]] : [[5, cy - 5], [4, cy - 2]]);
  if (!big) { p.px(5, cy, 's6'); p.px(10, cy - 3, 's6'); p.px(9, cy + 1, 's6'); return; }
  acr_star(p, 1, cy); acr_star(p, 9, cy - 5); acr_star(p, 8, cy + 2);
});

/* 인삼 */
function acr_palm(M, cx, cy, s) { for (const [dx, dy] of [[-2, 0], [-1.5, -1.6], [0, -2.4], [1.5, -1.6], [2, 0]]) M.leaf(cx, cy, cx + dx * s, cy + dy * s, 2); return M; }
acr_crop('ginseng', 22, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'round');
  if (st === 1) { acr_mound(p, 7.5, B, 3); p.vl(7, B - 5, 5, 'g2'); acr_P(p, acr_palm(acr_m(), 7, B - 5, 1.4), acr_LF); return; }
  const top = st === 2 ? B - 11 : B - 14;
  if (st === 3) { acr_mound(p, 7.5, B, 5); }
  const S = acr_m().line(7, B - 1, 7, top).line(7, B - 8, 3, B - 10).line(8, B - 8, 12, B - 10); acr_P(p, S, acr_ST, 'flat');
  acr_P(p, acr_palm(acr_m(), 3, B - 10, 1.4), acr_LD);
  acr_P(p, acr_palm(acr_m(), 12, B - 10, 1.4), acr_LD);
  acr_F(p, acr_palm(acr_m(), 7, top + 1, 1.6), acr_LF, 'edge', 'g1');
  if (st === 2) { p.px(7, top - 2, 'g4'); p.px(8, top - 2, 'g4'); p.px(7, top - 3, 'g3'); return; }
  // 빨간 열매송이
  const M = acr_m().rows(['.xx.', 'xxxx', '.xx.'], 6, top - 6); acr_ring(p, M, 'r0');
  acr_bead(p, 6, top - 6, acr_RD); acr_bead(p, 8, top - 6, acr_RD); acr_bead(p, 7, top - 5, acr_RD);
  p.px(6, top - 6, 'r5'); p.px(8, top - 6, 'r4');
  // 흙 위로 드러난 뿌리 어깨
  const R = acr_m().oval(7.5, B, 3, 1.8); R.each((x, y) => { if (y > B) R.del(x, y); }); acr_F(p, R, acr_CR, 'ball', 'k1');
  p.hl(6, B, 3, 'k2');
});

/* 커피 */
acr_crop('coffee', 26, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'twig', acr_CF);
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().rect(7, B - 7, 1, 7); acr_P(p, S, acr_WD, 'flat'); const M = acr_m().leaf(7, B - 4, 3, B - 5).leaf(8, B - 4, 12, B - 5).leaf(7, B - 7, 4, B - 9).leaf(8, B - 7, 11, B - 9); return acr_P(p, M, acr_CF); }
  const big = st === 3, top = big ? 2 : 8;
  const S = acr_m().rect(7, top + 2, 2, B - top - 2); acr_P(p, S, acr_WD);
  // 층층이 늘어진 잎 덩어리
  const rows = big ? [[B - 5, 7], [B - 10, 6.4], [B - 15, 5.4], [B - 19, 4]] : [[B - 5, 6], [B - 9, 5], [B - 13, 3.6]];
  const back = [], front = [];
  for (const [y, w] of rows) { back.push([7.5, y - 1, w, 2.4]); front.push([7.5 - w * .5, y, w * .5, 1.8], [7.5 + w * .5, y, w * .5, 1.8]); }
  back.push([7.5, top + 3, 2.2, 2.4]);
  const [, Mf] = acr_bush(p, back, front, acr_CF, ['g1', 'g2', 'g3']);
  for (const [y, w] of rows) { acr_tuft(p, Mf, 'g4', [[Math.round(7.5 - w * .6), y - 1], [Math.round(7.5 + w * .3), y - 1]]); }
  if (!big) { for (const [x, y] of [[3, B - 4], [11, B - 5], [6, B - 8], [10, B - 12], [5, B - 12]]) { p.px(x, y, 's6'); p.px(x + 1, y, 's5'); } return; }
  // 빨간 커피 체리 송이
  let k = 0;
  for (const [x, y] of [[2, B - 4], [10, B - 4], [4, B - 9], [11, B - 10], [3, B - 14], [9, B - 14], [6, B - 18]]) {
    const R = k++ === 4 ? ['y1', 'y2', 'y3', 'y4'] : acr_RD;
    const M = acr_m().rows(['xx.', 'xxx', '.xx'], x, y); acr_ring(p, M, 'r0');
    acr_bead(p, x, y, R); acr_bead(p, x + 1, y + 1, R); p.px(x, y, R[3]); p.px(x + 1, y + 1, R[3] === 'r5' ? 'r4' : R[2]);
  }
});

/* 무지개 장미 */
function acr_rose(p, x, y, R, ring) {
  const M = acr_m().rows(['.xxx.', 'xxxxx', 'xxxxx', '.xxx.'], x, y); acr_F(p, M, R, 'ball', ring, false);
  p.px(x + 2, y + 1, R[0]); p.px(x + 1, y + 2, R[0]); p.px(x + 2, y + 2, R[3] || R[2]); p.px(x + 3, y + 1, R[2]); p.px(x + 1, y, R[3] || R[2]);
  p.px(x + 1, y + 4, 'g3'); p.px(x + 3, y + 4, 'g3'); p.px(x + 2, y + 4, 'g2');
}
acr_crop('rose', 24, (p, st, B) => {
  if (st === 0) return acr_s0(p, B, 'twig', acr_LD);
  if (st === 1) { acr_mound(p, 7.5, B, 3); const S = acr_m().line(7, B - 1, 7, B - 8); acr_P(p, S, acr_ST, 'flat'); p.px(6, B - 4, 'r2'); p.px(8, B - 6, 'r2'); const M = acr_m().leaf(7, B - 3, 4, B - 5).leaf(8, B - 5, 11, B - 7).leaf(7, B - 8, 5, B - 10); return acr_P(p, M, acr_LD); }
  const S = acr_m().arc(7, B - 1, 4, B - 7, 3, B - 12).arc(8, B - 1, 11, B - 9, 12, B - 14).line(7, B - 1, 7, B - 17); acr_P(p, S, acr_ST, 'flat');
  p.px(6, B - 9, 'r2'); p.px(8, B - 12, 'r2'); p.px(4, B - 6, 'r2'); p.px(11, B - 7, 'r2');
  const [, Mf] = acr_bush(p, [[3.5, B - 8, 2.4, 1.8], [11.5, B - 10, 2.4, 1.8]], [[5, B - 3, 2.8, 1.8], [10.5, B - 4, 2.8, 1.8], [8.5, B - 13, 2.4, 1.6]], acr_LD, ['g1', 'g2', 'g3']);
  acr_tuft(p, Mf, 'g4', [[4, B - 4], [9, B - 5]]);
  if (st === 2) { for (const [x, y, c] of [[3, B - 13, 'p3'], [12, B - 15, 'y4'], [7, B - 18, 'c3']]) { p.px(x, y, c); p.px(x, y + 1, 'g3'); p.px(x - 1, y + 1, 'g2'); p.px(x + 1, y + 1, 'g2'); } return; }
  acr_rose(p, 1, B - 16, ['r1', 'r3', 'r4', 'r5'], 'r0');
  acr_rose(p, 10, B - 18, ['y1', 'y3', 'y4', 'y6'], 'y0');
  acr_rose(p, 5, B - 21, ['v1', 'c2', 'c3', 'c5'], 'c0');
  acr_spark(p, 14, B - 11, 'W', true); acr_spark(p, 1, B - 20, 'y6');
});

/* ===================================================================
   수확물 아이콘 (16x16)
   =================================================================== */
acr_item('carrot', p => {
  const M = acr_m(); for (let i = 0; i <= 10; i++) { const t = i / 10; M.oval(3 + t * 6.5, 13 - t * 6.5, .6 + t * 2.4, .6 + t * 2.4); }
  acr_P(p, M, acr_OR, 'ball');
  for (const [x, y] of [[6, 10], [8, 9], [5, 12], [10, 6]]) { p.px(x, y, acr_OR[0]); p.px(x + 1, y + 1, acr_OR[0]); }
  p.px(7, 6, acr_OR[3]); p.px(8, 5, acr_OR[3]);
  const L = acr_m().leaf(10, 5, 13, 1, 2).leaf(11, 5, 15, 3, 2).leaf(10, 5, 9, 1, 2); acr_F(p, L, acr_LF, 'edge', 'g1');
});
acr_item('tomato', p => {
  acr_ball(p, 7.5, 9, 6.5, 5.6, acr_TM);
  p.px(4, 6, 'r4'); p.px(3, 7, 'r4'); p.px(4, 5, 'r5');
  p.map(['..g.g..', '.ggggg.', 'g..g..g'], { g: 'g3' }, 4, 3); p.px(7, 2, 'g2'); p.px(7, 1, 'g2'); p.px(8, 3, 'g4');
});
acr_item('wheat', p => {
  // 묶은 밀 다발: 위 이삭 3개 · 끈 · 아래 줄기 단
  const S = acr_m().line(4, 7, 6, 10).line(7, 7, 7, 10).line(10, 7, 8, 10); acr_P(p, S, ['d3', 'd4', 'd5'], 'flat');
  acr_ear(p, 3, 2, 6, ['y2', 'y3', 'y5'], 'y4'); acr_ear(p, 9, 2, 6, ['y2', 'y3', 'y5'], 'y4'); acr_ear(p, 6, 1, 7, ['y2', 'y3', 'y5'], 'y4');
  const Bn = acr_m().rows(['.xxxx.', 'xxxxxx', 'xxxxxx', 'xxxxxx'], 5, 12).rows(['xxxx'], 6, 11);
  Bn.each((x, y) => p.px(x, y, x % 2 ? 'd5' : 'd4')); Bn.each((x, y) => { if (y === 15) p.px(x, y, x % 2 ? 'd6' : 'd3'); });
  const T = acr_m().rect(5, 10, 6, 2); acr_F(p, T, ['w1', 'w3', 'w4'], 'edge', 'w0'); p.px(11, 12, 'w3'); p.px(12, 13, 'w3');
});
acr_item('corn', p => {
  const C = acr_m(); for (let i = 0; i <= 10; i++) { const t = i / 10; C.oval(4.5 + t * 7, 11.5 - t * 8, 2.6, 2.6); }
  acr_P(p, C, acr_YL, 'ball');
  C.each((x, y) => { if ((x + y) % 2 === 0 && (x - y) % 3 === 0) p.px(x, y, 'y2'); });
  p.px(7, 6, 'y6'); p.px(8, 5, 'y6');
  const H = acr_m().leaf(6, 12, 1, 9, 2).leaf(6, 13, 3, 15, 2).leaf(7, 13, 11, 14, 2).leaf(5, 11, 2, 5, 2); acr_F(p, H, acr_LY, 'edge', 'g2');
  p.px(13, 2, 'd4'); p.px(14, 1, 'y4'); p.px(13, 1, 'r4');
});
acr_item('potato', p => {
  const M = acr_m().oval(7.5, 8.5, 6.4, 5).oval(5, 6.5, 3.6, 3.2).oval(10.5, 10, 4, 3); acr_P(p, M, acr_TN, 'ball');
  for (const [x, y] of [[5, 7], [10, 9], [8, 12], [3, 10]]) { p.px(x, y, 'd2'); p.px(x + 1, y, 'd3'); }
  p.px(4, 5, 'd6'); p.px(5, 4, 'd6');
});
acr_item('berry', p => {
  const M = acr_m().rows(['.xxxxxxxxxx.', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.', '.xxxxxxxxxx.', '..xxxxxxxx..', '...xxxxxx...', '....xxxx....', '.....xx.....'], 2, 5);
  acr_P(p, M, acr_RB, 'ball');
  for (const [x, y] of [[4, 7], [7, 7], [10, 7], [5, 9], [9, 10], [6, 11], [12, 8], [8, 12], [3, 9], [11, 10]]) p.px(x, y, (x + y) % 2 ? 'y5' : 'y4');
  p.px(4, 6, 'r5'); p.px(5, 6, 'r5');
  p.map(['....g.......', '.gg.g.gg..', 'gggggggggg.', '.g.ggg..g.'], { g: 'g3' }, 3, 2); p.px(8, 1, 'g2'); p.px(8, 2, 'g2');
  p.px(5, 4, 'g4'); p.px(9, 4, 'g4');
});
acr_item('pumpkin', p => {
  const M = acr_m().oval(7.5, 9.5, 7.2, 5.4); acr_P(p, M, acr_OR, 'ball', false);
  for (const [x0, x1] of [[4, 3], [11, 12]]) p.line(x0, 5, x1, 14, acr_OR[0]); p.line(7, 5, 7, 14, acr_OR[1]); p.line(8, 6, 8, 13, acr_OR[0]);
  p.px(3, 7, acr_OR[3]); p.px(2, 8, acr_OR[3]); p.px(5, 6, acr_OR[3]);
  const T = acr_m().rect(7, 1, 2, 4).add(9, 1); acr_F(p, T, ['g1', 'g2', 'g3'], 'edge', 'g0'); p.px(10, 3, 'g3'); p.px(11, 2, 'g3');
});
acr_item('cabbage', p => {
  const W = acr_m().oval(3, 9, 3, 4.5).oval(12, 9, 3, 4.5).oval(7.5, 12, 6, 3); acr_P(p, W, acr_TL);
  const H = acr_m().oval(7.5, 7.5, 5.4, 5.4); acr_F(p, H, ['g4', 'g5', 'g6', 'y6'], 'ball', 't1');
  p.line(7, 12, 7, 4, 'g4'); p.line(7, 8, 4, 4, 'g4'); p.line(8, 8, 11, 5, 'g4');
  const F = acr_m().rows(['x..........x', 'xx........xx', 'xxx......xxx', '.xxxx..xxxx.', '..xxxxxxxx..'], 2, 9); acr_F(p, F, acr_TL, 'edge', 't0');
  p.px(3, 10, 't4'); p.px(12, 10, 't4'); p.px(5, 12, 't4');
});
acr_item('melon', p => {
  // 수박 조각 (반달)
  const M = acr_m(); for (let y = 4; y <= 14; y++) for (let x = 0; x < 16; x++) { const a = (x + .5 - 8) / 7.6, b = (y + .5 - 4) / 10.4; if (a * a + b * b <= 1) M.add(x, y); }
  acr_P(p, M, ['g1', 'g2', 'g3'], 'flat');
  const I = acr_m(); M.each((x, y) => { const a = (x + .5 - 8) / 6.2, b = (y + .5 - 4) / 8.8; if (a * a + b * b <= 1) I.add(x, y); });
  acr_P(p, I, ['g5', 'g6', 'y6'], 'flat');
  const R = acr_m(); M.each((x, y) => { const a = (x + .5 - 8) / 5.4, b = (y + .5 - 4) / 7.8; if (a * a + b * b <= 1) R.add(x, y); });
  acr_P(p, R, ['r2', 'r3', 'r4']); p.hl(4, 4, 8, 'r4');
  for (const [x, y] of [[5, 6], [9, 6], [7, 8], [4, 9]  , [11, 8], [8, 10]]) { p.px(x, y, 'o'); }
  p.px(5, 5, 'r5'); p.px(6, 5, 'r5');
  M.each((x, y) => { if (!I.has(x, y) && (x % 3 === 0)) p.px(x, y, 'g0'); });
});
acr_item('pepper', p => {
  const M = acr_m(); for (let i = 0; i <= 12; i++) { const t = i / 12, r = 2.6 - t * 2.1; M.oval(5 + t * 6 + Math.sin(t * 3) * 1.4, 5 + t * 9.2, r, r); }
  acr_P(p, M, acr_TM, 'ball'); p.px(4, 5, 'r5'); p.px(4, 6, 'r4'); p.px(5, 4, 'r4');
  const C = acr_m().rows(['.xxx.', 'xxxxx'], 3, 2); acr_F(p, C, acr_LF, 'edge', 'g1');
  const S = acr_m().line(5, 1, 7, 0).line(5, 2, 5, 1); acr_P(p, S, acr_ST, 'flat');
});
acr_item('grape', p => {
  const M = acr_m().rows(['xxxxxxxxxx', 'xxxxxxxxxx', 'xxxxxxxxxx', '.xxxxxxxx.', '.xxxxxxxx.', '..xxxxxx..', '..xxxxxx..', '...xxxx...', '....xx....'], 3, 5);
  acr_P(p, M, ['v0', 'v0', 'v0'], 'flat');
  for (const [i, j] of [[0, 0], [3, 0], [6, 0], [1, 2], [4, 2], [7, 2], [2, 4], [5, 4], [3, 6], [6, 6]  , [4, 7]]) { const x = 3 + i, y = 5 + j; p.px(x, y, 'v3'); p.px(x + 1, y, 'v2'); p.px(x + 2, y, 'v1'); p.px(x, y + 1, 'v2'); p.px(x + 1, y + 1, 'v2'); p.px(x + 2, y + 1, 'v1'); p.px(x + 1, y + 2, 'v1'); }
  for (const [x, y] of [[3, 5], [6, 5], [4, 7], [9, 5], [5, 9]]) p.px(x, y, 'v5');
  const L = acr_m().oval(11, 3, 3, 2.2).add(13, 1); acr_F(p, L, acr_LF, 'edge', 'g1'); p.line(9, 4, 12, 2, 'g2');
  p.line(7, 4, 8, 1, 'w2'); p.px(8, 0, 'w2');
});
acr_item('blueberry', p => {
  for (const [x, y, r] of [[5, 6, 3.4], [11, 7.5, 3.2], [7.5, 11, 3.6]]) { acr_ball(p, x, y, r, r, ['c1', 'c2', 'c3', 'c5'], 'c0'); p.px(Math.floor(x), Math.floor(y - r * .3), 'c0'); p.px(Math.floor(x) + 1, Math.floor(y - r * .3), 'c0'); p.px(Math.floor(x), Math.floor(y - r * .3) - 1, 'c1'); }
  const L = acr_m().leaf(8, 4, 13, 1, 2); acr_F(p, L, acr_LF, 'edge', 'g1');
});
acr_item('sunflower', p => {
  const Pm = acr_m().oval(7.5, 7.5, 7, 7); for (let a = 0; a < 12; a++) { const t = (a + .5) / 12 * Math.PI * 2; Pm.del(Math.floor(7.5 + Math.cos(t) * 6.8), Math.floor(7.5 + Math.sin(t) * 6.8)); Pm.del(Math.floor(7.5 + Math.cos(t) * 6), Math.floor(7.5 + Math.sin(t) * 6)); }
  acr_P(p, Pm, acr_YL, 'ball', false);
  for (let a = 0; a < 12; a++) { const t = (a + .5) / 12 * Math.PI * 2; p.px(Math.floor(7.5 + Math.cos(t) * 5), Math.floor(7.5 + Math.sin(t) * 5), 'y2'); }
  const C = acr_m().oval(7.5, 7.5, 3.6, 3.6); acr_F(p, C, ['w0', 'w1', 'w2', 'w3'], 'ball', 'y0');
  for (const [x, y] of [[6, 7], [8, 6], [9, 8], [7, 9], [5, 8]]) p.px(x, y, 'w0'); p.px(6, 5, 'w4');
  p.px(3, 3, 'y6'); p.px(4, 2, 'y6');
});
acr_item('eggplant', p => {
  const M = acr_m(); for (let i = 0; i <= 10; i++) { const t = i / 10, r = 1.8 + t * 2.8; M.oval(5 + t * 4.5, 4.5 + t * 6, r, r); }
  acr_P(p, M, acr_EG, 'ball', false); p.px(6, 8, 'v4'); p.px(7, 9, 'v3'); p.px(6, 9, 'v3'); p.px(8, 11, 'v2');
  const C = acr_m().rows(['..x..', 'xxxxx', 'x.x.x'], 3, 2).rows(['xx'], 3, 5).add(7, 5); acr_F(p, C, acr_LF, 'edge', 'g1');
  const S = acr_m().line(5, 1, 4, 0).add(5, 2); acr_P(p, S, ['g1', 'g2', 'g3'], 'flat');
});
acr_item('pineapple', p => {
  const F = acr_m().oval(7.5, 10.5, 4.6, 5); acr_P(p, F, acr_GD, 'ball', false);
  F.each((x, y) => { if ((x + y) % 3 === 0) p.px(x, y, 'y1'); else if ((x - y + 99) % 3 === 0 && (x + y) % 3 === 1) p.px(x, y, 'y4'); });
  p.px(5, 8, 'y5'); p.px(4, 9, 'y5');
  const C = acr_m().leaf(7, 6, 4, 1, 2).leaf(8, 6, 8, 0, 2).leaf(8, 6, 12, 1, 2).leaf(7, 6, 2, 4, 1).leaf(8, 6, 13, 4, 1).rect(5, 5, 6, 2);
  acr_F(p, C, acr_TL, 'edge', 't0');
});
acr_item('rice', p => {
  // 고개 숙인 벼 이삭 하나
  const L = acr_m().leaf(5, 15, 1, 8, 2); acr_F(p, L, acr_LF, 'edge', 'g1');
  const S = acr_m().arc(5, 15, 6, 0, 13, 6); acr_P(p, S, ['g2', 'g3', 'g4'], 'flat');
  const pts = []; S.each((x, y) => pts.push([x, y])); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const G = acr_m(); for (const [x, y] of pts) if (x >= 6 && y <= 9) { G.add(x, y - 1).add(x, y + 1).add(x + 1, y + 1); }
  G.add(13, 7).add(13, 8).add(12, 8); acr_P(p, G, ['y2', 'y3', 'y5'], 'flat');
  G.each((x, y) => { if ((x + y) % 2 === 0) p.px(x, y, 'y4'); else if (!G.has(x, y + 1)) p.px(x, y, 'y2'); });
  p.px(7, 2, 'y6'); p.px(9, 2, 'y6');
});
acr_item('lavender', p => {
  const S = acr_m().line(8, 11, 4, 6).line(8, 11, 8, 5).line(8, 11, 12, 6).line(8, 11, 6, 15).line(8, 11, 8, 15).line(8, 11, 10, 15); acr_P(p, S, acr_SG, 'flat');
  for (const [x, y] of [[3, 1], [7, 0], [11, 1], [5, 3], [9, 3]]) for (let j = 0; j < 5; j++) { p.px(x - (j % 2), y + j, j % 2 ? 'v2' : 'v4'); p.px(x + 1 - (j % 2), y + j, j % 2 ? 'v1' : 'v2'); }
  const R = acr_m().rows(['xx.xx', '.xxx.', 'x...x'], 6, 10); acr_F(p, R, acr_PK, 'edge', 'p0'); p.px(8, 11, 'p4');
});
acr_item('starfruit', p => {
  const M = acr_m().rows(['......xx......', '.....xxxx.....', '.....xxxx.....', 'xxxxxxxxxxxxxx', '.xxxxxxxxxxxx.', '..xxxxxxxxxx..', '...xxxxxxxx...', '...xxxxxxxx...', '..xxxxxxxxxx..', '..xxxx..xxxx..', '.xxx......xxx.'], 1, 3);
  acr_P(p, M, ['y2', 'y3', 'y4', 'y6'], 'ball');
  p.line(7, 5, 7, 10, 'y2'); p.line(4, 7, 6, 9, 'y2'); p.line(11, 7, 9, 9, 'y2');
  p.px(6, 4, 'y6'); p.px(4, 6, 'y6'); p.px(6, 5, 'y5');
  const L = acr_m().leaf(8, 3, 12, 0, 2); acr_F(p, L, acr_LF, 'edge', 'g1'); p.px(7, 2, 'w2'); p.px(8, 2, 'w2');
});
acr_item('ginseng', p => {
  const M = acr_m().oval(7.5, 7.5, 3, 3.5).rows(['.xxxx.', 'xx..xx', 'x....x', 'x....x'], 5, 10).line(6, 10, 3, 13).line(9, 10, 12, 13).line(5, 12, 4, 15).line(10, 12, 11, 15);
  acr_P(p, M, acr_CR, 'ball');
  for (const y of [6, 8, 10]) { p.px(6, y, 'k2'); p.px(7, y, 'k2'); }
  const L = acr_m().leaf(7, 4, 4, 1, 2).leaf(8, 4, 11, 1, 2).rect(7, 3, 2, 2); acr_F(p, L, acr_LF, 'edge', 'g1');
  acr_bead(p, 7, 0, acr_RD); acr_bead(p, 12, 0, acr_RD);
});
acr_item('coffee', p => {
  for (const [x, y, rx, ry, sl] of [[5.5, 7, 4, 5.4, 1], [11, 9.5, 3.6, 4.8, -1]]) {
    const M = acr_m().oval(x, y, rx, ry); acr_P(p, M, acr_CB, 'ball');
    const cx = Math.floor(x); for (let j = -3; j <= 3; j++) { const xx = cx + (j * sl > 1 ? 1 : j * sl < -1 ? -1 : 0); p.px(xx, Math.floor(y) + j, 'w0'); p.px(xx - 1, Math.floor(y) + j, 'w3'); }
  }
  p.px(3, 4, 'w4'); p.px(9, 6, 'w4');
});
acr_item('rose', p => {
  const S = acr_m().line(8, 15, 8, 9); acr_P(p, S, acr_ST, 'flat');
  const L = acr_m().leaf(8, 13, 12, 11, 2).leaf(7, 12, 3, 11, 2); acr_F(p, L, acr_LF, 'edge', 'g1');
  const C = ['#FF6B8B', '#FFA24A', '#FFD84D', '#7DD87A', '#6FB8FF', '#B48CFF'];
  const D = ['r2', 'y1', 'y2', 'g2', 'c2', 'v2'];
  const M = acr_m().oval(7.5, 5.5, 5.4, 4.6); acr_P(p, M, ['p1', 'p2', 'p3'], 'flat');
  // 무지개 꽃잎 (바깥 고리)
  M.each((x, y) => { const a = Math.atan2(y + .5 - 5.5, x + .5 - 7.5); let k = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 6 + 3.5) % 6; const r = Math.hypot((x + .5 - 7.5) / 5.4, (y + .5 - 5.5) / 4.6); p.px(x, y, r > .62 ? C[k] : D[k]); });
  const I = acr_m().oval(7.5, 5.5, 2.4, 2.1); acr_P(p, I, ['p1', 'p3', 'p4']); p.px(7, 5, 'p1'); p.px(8, 6, 'p1'); p.px(7, 4, 'p5');
  p.px(4, 2, 'W'); p.px(5, 2, 'p5');
});
acr_item('goldmelon', p => {
  const M = acr_m().oval(7.5, 9, 7.2, 5.6); acr_P(p, M, ['y3', 'y4', 'y5', 'y6'], 'ball', false);
  acr_stripes(p, M, 7.5, 9, 7.2, 5.6, 'y3', 'y4');
  p.px(3, 6, 'y6'); p.px(4, 5, 'y6'); p.px(5, 5, 'y5'); p.px(2, 7, 'y5');
  const T = acr_m().rect(7, 2, 2, 2); acr_F(p, T, ['g1', 'g2', 'g3'], 'edge', 'g0'); p.px(9, 1, 'g3'); p.px(10, 1, 'g3');
  p.px(13, 1, 'W'); p.px(12, 1, 'y5'); p.px(14, 1, 'y5'); p.px(13, 0, 'y5'); p.px(13, 2, 'y5'); p.px(1, 2, 'W');
});
