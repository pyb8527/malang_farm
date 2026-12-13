/* ===================================================================
   v6 "도트 마을" 건물 · 랜드마크 픽셀 팩
   - 빛: 왼쪽 위. 그림자는 보라/파랑 쪽, 하이라이트는 노랑 쪽
   - 이름판은 빈 나무판 + pxLabel (글자는 엔진이 씀)
   - 도우미 함수는 모두 ab_ 접두어
   =================================================================== */

/* ---------- 재질 램프 [0 선 · 1 어둠 · 2 중간 · 3 밝음 · 4 하이라이트] ---------- */
const AB_R = {
  wood: ['w0', 'w1', 'w2', 'w3', 'w4'],
  tan: ['w1', 'w2', 'w3', 'w4', 'w5'],
  stone: ['s1', 's2', 's3', 's4', 's5'],
  stoneL: ['s2', 's3', 's4', 's5', 's6'],
  sand: ['d2', 'd3', 'd4', 'd5', 'd6'],
  cream: ['d3', 'd4', 'd5', 'd6', 'y6'],
  red: ['r0', 'r1', 'r2', 'r3', 'r4'],
  green: ['g0', 'g1', 'g2', 'g3', 'g4'],
  slate: ['s0', 's1', 's2', 's3', 's4'],
  blue: ['b0', 'b1', 'b2', 'b3', 'b4'],
  // 집마다 고유색이 필요한 지붕/벽 (벡터 원본 색에서 추출한 램프)
  steel: ['#26304A', '#3A4A68', '#55698A', '#7489A8', '#9DB0C8'],   // 순자 할머니 집 지붕 #5E7590
  sage: ['#1F3028', '#33493A', '#4E6A52', '#6F8C68', '#98B287'],    // 공방 지붕 #5E7A5A
  rust: ['#4A1C20', '#77302A', '#A2483A', '#C4664A', '#E08E64'],    // 우체국 지붕 #B4553F
  mahog: ['#331A1E', '#55291F', '#7C4232', '#9E5C44', '#BF7C5A'],   // 카페 지붕 #8A4A3A
  fishB: ['#33424E', '#4E6470', '#718A96', '#98AEB8', '#C4D4DA'],   // 덕배네 벽 #8FA3AE
  barn: ['#3E1418', '#6A2226', '#93362F', '#B4503C', '#D07454'],    // 창고 #A2473A
};

/* ---------- 기본 도구 ---------- */
function ab_inPoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
  }
  return c;
}
/* 다각형 칠: c가 함수면 c(x,y)로 색 결정 */
function ab_poly(p, pts, c) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const q of pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++)
    if (ab_inPoly(pts, x + .5, y + .5)) { const v = typeof c === 'function' ? c(x, y) : c; if (v) p.px(x, y, v); }
}
/* 영역 안의 램프 색을 d단계 밝게(+)/어둡게(-) */
function ab_shift(p, x, y, w, h, d, ramps, test) {
  const m = new Map();
  for (const R of ramps) for (let i = 0; i < R.length; i++) {
    const j = Math.max(0, Math.min(R.length - 1, i + d)); if (!m.has(pxC(R[i]))) m.set(pxC(R[i]), pxC(R[j]));
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x + i, Y = y + j; if (test && !test(X, Y)) continue;
    const v = p.get(X, Y); if (v && m.has(v)) p.B[Y * p.w + X] = m.get(v);
  }
}
/* 이름판 (빈 나무판). 가운데 cx,cy */
function ab_plate(p, cx, cy, w, h, R) {
  R = R || AB_R.tan;
  const x0 = cx - (w >> 1), y0 = cy - (h >> 1);
  p.rect(x0, y0, w, h, R[0]);
  p.rect(x0 + 1, y0 + 1, w - 2, h - 2, R[3]);
  p.hl(x0 + 1, y0 + 1, w - 2, R[4]);
  p.hl(x0 + 1, y0 + h - 2, w - 2, R[2]);
  p.vl(x0 + w - 2, y0 + 2, h - 3, R[2]);
  p.px(x0 + 1, y0 + 1, R[3]);
  p.px(x0 + 2, cy, R[1]); p.px(x0 + w - 3, cy, R[1]);
}
/* 가로 판자벽 (3px 판) */
function ab_clap(p, x, y, w, h, R, seed) {
  for (let j = 0; j < h; j++) {
    const k = j % 3, row = (j / 3) | 0;
    p.hl(x, y + j, w, k === 0 ? R[3] : k === 1 ? R[2] : R[1]);
    if (k < 2) for (let s = ((row * 7 + (seed || 0)) % 9); s < w; s += 11) p.px(x + s, y + j, R[1]);
  }
  for (let i = 0; i < w * h / 40; i++) { const xx = x + ((p.rnd() * w) | 0), yy = y + ((p.rnd() * h) | 0); if ((yy - y) % 3 === 1) p.px(xx, yy, R[1]); }
}
/* 세로 판자 (bw 폭) */
function ab_vplank(p, x, y, w, h, R, bw) {
  bw = bw || 4;
  for (let i = 0; i < w; i++) {
    const k = i % bw; p.vl(x + i, y, h, k === 0 ? R[1] : k === 1 ? R[3] : R[2]);
  }
  for (let b = 0; b * bw < w; b++) {
    const jy = y + 2 + ((p.rnd() * (h - 4)) | 0); for (let i = 1; i < bw && b * bw + i < w; i++) p.px(x + b * bw + i, jy, R[1]);
    if (p.rnd() < .7) p.px(x + b * bw + 2, y + 1 + ((p.rnd() * (h - 2)) | 0), R[1]);
  }
}
/* 돌쌓기 */
function ab_stone(p, x, y, w, h, R, bh) {
  bh = bh || 4;
  for (let j = 0; j < h; j += bh) {
    let i = -(((j / bh) | 0) % 2) * 3 - ((p.rnd() * 2) | 0);
    while (i < w) {
      const bw = 4 + ((p.rnd() * 4) | 0), lite = p.rnd() < .3;
      for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) {
        const X = x + i + xx, Y = y + j + yy; if (X < x || X >= x + w || Y >= y + h) continue;
        let c = lite ? R[3] : R[2];
        if (yy === bh - 1 || xx === bw - 1) c = R[1];
        else if (yy === 0 || xx === 0) c = lite ? R[4] : R[3];
        else if (xx === bw - 2 && yy === bh - 2) c = lite ? R[2] : R[1];
        p.px(X, Y, c);
      }
      i += bw;
    }
  }
}
/* 회벽 */
function ab_plaster(p, x, y, w, h, R) {
  p.rect(x, y, w, h, R[3]);
  for (let i = 0; i < w * h / 34; i++) { const xx = x + ((p.rnd() * w) | 0), yy = y + ((p.rnd() * h) | 0); p.px(xx, yy, R[2]); if (p.rnd() < .4) p.px(xx + 1, yy, R[2]); }
  for (let i = 0; i < w * h / 90; i++) p.px(x + ((p.rnd() * w) | 0), y + ((p.rnd() * h) | 0), R[4]);
}
/* 벽돌 굴뚝 x0,y0 좌상단, 너비 w, 높이 h */
function ab_chimney(p, x0, y0, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const row = (j / 2) | 0, mort = j % 2 === 1 || ((i + (row % 2) * 2) % 4 === 3);
    p.px(x0 + i, y0 + j, mort ? 'r1' : (i === 0 ? 'r4' : i >= w - 2 ? 'r2' : 'r3'));
  }
  p.rect(x0 - 1, y0 - 2, w + 2, 2, 's2'); p.hl(x0 - 1, y0 - 2, w + 1, 's4'); p.px(x0 + w, y0 - 1, 's1');
  p.hl(x0 + 1, y0 - 3, w - 2, 's0');
}
/* 지붕 (정면 사다리꼴 + 양옆 모임 지붕면), 가로대칭축 cx-0.5 */
function ab_roof(p, cx, yE, yR, hE, hR, R, o) {
  o = o || {};
  const H = yE - yR, tw = o.tile ? 3 : 5;
  for (let y = yR; y <= yE; y++) {
    const t = (y - yR) / H, hw = Math.round(hR + (hE - hR) * t), k = yE - y, wi = k % 3, row = (k / 3) | 0;
    const hipL = cx - hR + Math.round(3 * t), hipR = cx + hR - 1 - Math.round(3 * t);
    for (let x = cx - hw; x <= cx + hw - 1; x++) {
      let i = wi === 2 ? 1 : wi === 1 ? 3 : 2;
      if (wi < 2 && ((x - cx + 64 + row * (tw === 3 ? 1 : 2)) % tw === 0)) i = 1;
      else if (wi === 0 && ((((x - cx + 64 + row * 2) / tw | 0) * 7 + row * 13) % 11 === 0)) i = 3;
      if (x < hipL) i = Math.min(4, i + 1); else if (x > hipR) i = Math.max(0, i - 1);
      if (x === hipL && y > yR + 1) i = 4; if (x === hipR && y > yR + 1) i = 0;
      if (y === yE) i = 0;
      if (y === yE - 1) i = Math.min(i, 1);
      p.px(x, y, R[i]);
    }
  }
  // 용마루
  const cap = o.cap || [R[1], R[3]];
  p.hl(cx - hR, yR, hR * 2, cap[1]); p.hl(cx - hR, yR + 1, hR * 2, cap[0]);
  for (let x = cx - hR + 2; x < cx + hR; x += 4) p.px(x, yR + 1, cap[1]);
}
/* 창문: x0,y0 좌상단, 9x9 + 화단. o: trim [어둠,밝음], shut 램프, box 꽃색, night, curt */
function ab_window(p, x0, y0, o) {
  const T = o.trim || ['d4', 'y6'], n = o.night, W = o.w || 9, Hh = o.h || 9;
  if (o.shut) {
    const S = o.shut;
    for (const sx of [x0 - 2, x0 + W]) {
      p.rect(sx, y0, 2, Hh, S[2]); p.vl(sx, y0, Hh, S[3]);
      for (let j = 1; j < Hh; j += 2) p.hl(sx, y0 + j, 2, S[1]);
    }
  }
  p.rect(x0, y0, W, Hh, T[1]);
  p.vl(x0 + W - 1, y0 + 1, Hh - 1, T[0]);
  const gx = x0 + 1, gy = y0 + 1, gw = W - 2, gh = Hh - 2, mx = x0 + (W >> 1), my = y0 + (Hh >> 1);
  const G = n ? ['y3', 'y4', 'y5', 'y6'] : ['b0', 'b1', 'b4', 'b5'];
  p.rect(gx, gy, gw, gh, G[1]);
  p.hl(gx, gy, gw, G[0]); p.hl(gx, my + 1, gw, G[0]);
  // 반사광
  p.px(mx - 1, gy + 1, G[2]); p.px(mx - 2, gy + 2, G[2]); p.px(gx, gy + 3, G[2]);
  p.px(x0 + W - 3, my + 2, G[2]); if (!n) p.px(mx - 1, gy + 1, G[3]); else p.px(mx + 2, gy + 2, G[3]);
  // 커튼
  const C = n ? ['y1', 'y2'] : (o.curt || ['p2', 'p4']);
  for (const [cx, d] of [[gx, 1], [gx + gw - 1, -1]]) {
    p.vl(cx, gy, my - gy, C[1]); p.px(cx + d, gy, C[1]); p.px(cx, my - 1, C[0]);
    p.vl(cx, my + 1, 2, C[1]);
  }
  // 창살
  p.vl(mx, gy, gh, T[1]); p.hl(gx, my, gw, T[1]); p.px(mx, my, T[0] === 'd4' ? 'd5' : T[0]);
  // 창턱
  p.hl(x0 - 1, y0 + Hh - 1, W + 2, T[1]); p.hl(x0, y0 + Hh, W, T[0]);
  if (n) ab_glow(p, x0 - 1, y0 - 1, W + 2, Hh + 1);
  // 화단
  if (o.box) {
    const by = y0 + Hh + 1;
    p.hl(x0 - 1, by, W + 2, 'w3'); p.hl(x0 - 1, by + 1, W + 2, 'w2'); p.px(x0 + W, by, 'w2'); p.px(x0 - 1, by + 1, 'w3');
    for (let i = 0; i < W + 2; i++) p.px(x0 - 1 + i, by - 1, i % 2 ? 'g2' : 'g3');
    for (let i = 0; i < W; i += 2) { p.px(x0 + i, by - 2, o.box[(i >> 1) % o.box.length]); p.px(x0 + i + 1, by - 1, 'g4'); }
  }
}
/* 밤: 창 둘레 1px 불빛 테두리 (투명이 아닌 벽 위에만) */
function ab_glow(p, x, y, w, h) {
  for (let i = 0; i < w; i++) for (const yy of [y, y + h]) if (p.get(x + i, yy)) p.px(x + i, yy, 'y3');
  for (let j = 1; j < h; j++) for (const xx of [x - 1, x + w]) if (p.get(xx, y + j)) p.px(xx, y + j, 'y3');
}
/* 아치 문: x0 좌상단, 폭 w(짝수), 높이 h. R 문 램프 */
function ab_door(p, x0, y0, w, h, R, o) {
  o = o || {}; const T = o.trim || ['w1', 'w3'];
  // 문틀
  p.rect(x0, y0 + 1, w, h - 1, T[1]); p.hl(x0 + 2, y0, w - 4, T[1]); p.px(x0 + 1, y0 + 1, T[1]);
  p.vl(x0 + w - 1, y0 + 2, h - 2, T[0]);
  p.clear(x0, y0 + 1); p.clear(x0 + w - 1, y0 + 1);
  // 문짝
  const ix = x0 + 1, iy = y0 + 1, iw = w - 2, ih = h - 1;
  for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) {
    if (j === 0 && (i === 0 || i === iw - 1)) continue;
    const k = i % 3; p.px(ix + i, iy + j, k === 2 ? R[1] : k === 0 ? R[3] : R[2]);
  }
  p.hl(ix + 1, iy, iw - 2, R[1]);
  for (const sy of [iy + 3, iy + ih - 4]) p.hl(ix, sy, iw, 's1');
  if (o.win !== 0) {
    const wx = ix + (iw >> 1) - 2, wy = iy + 5; const G = o.night ? ['y4', 'y6'] : ['b1', 'b4'];
    p.rect(wx, wy, 4, 3, R[0]); p.rect(wx + 1, wy, 2, 2, G[0]); p.px(wx + 1, wy, G[1]);
  }
  p.px(ix + iw - 2, iy + (ih >> 1) + 1, 'y4'); p.px(ix + iw - 2, iy + (ih >> 1) + 2, 'y1');
  // 발판 돌
  p.hl(x0 - 1, y0 + h, w + 2, 's4'); p.hl(x0 - 1, y0 + h + 1, w + 2, 's2'); p.px(x0 - 1, y0 + h, 's5');
}
/* 벽 등불: 위 꼭지 x,y */
function ab_lantern(p, x, y, on) {
  p.hl(x - 2, y + 1, 3, 's1');
  p.px(x + 1, y, 's0'); p.hl(x, y + 1, 3, 's1');
  p.rect(x, y + 2, 3, 3, on ? 'y5' : 's4'); p.px(x, y + 2, on ? 'y6' : 's6'); p.vl(x + 2, y + 2, 3, on ? 'y4' : 's3'); p.px(x + 1, y + 3, on ? 'y6' : 'y3');
  p.hl(x, y + 5, 3, 's1'); p.px(x + 1, y + 6, 's0');
  if (on) ab_glow(p, x, y + 1, 3, 5);
}
/* ---------- 소품 (x,y = 바닥 가운데) ---------- */
function ab_barrel(p, x, y) {
  const C = ['w2', 'w4', 'w3', 'w3', 'w3', 'w2', 'w1'], H = ['s2', 's5', 's4', 's4', 's3', 's2', 's1'];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) {
    if ((j === 0 || j === 7) && (i === 0 || i === 6)) continue;
    p.px(x - 3 + i, y - 8 + j, (j === 2 || j === 6) ? H[i] : C[i]);
  }
  p.hl(x - 2, y - 9, 5, 'w3'); p.hl(x - 1, y - 9, 3, 'w2'); p.px(x - 2, y - 9, 'w4');
  p.px(x - 1, y - 5, 'w1'); p.px(x + 1, y - 4, 'w2');
}
function ab_crate(p, x, y) {
  const x0 = x - 4, y0 = y - 7;
  p.rect(x0, y0, 8, 7, 'w2');
  p.hl(x0, y0, 8, 'w4'); p.vl(x0, y0, 7, 'w3');
  for (let j = 1; j < 6; j++) for (let i = 1; i < 7; i++) p.px(x0 + i, y0 + j, j % 2 ? 'w3' : 'w4');
  p.line(x0 + 1, y0 + 5, x0 + 6, y0 + 1, 'w2');
  p.vl(x0 + 7, y0 + 1, 6, 'w1'); p.hl(x0 + 1, y0 + 6, 7, 'w1');
}
function ab_pot(p, x, y, fl) {
  fl = fl || ['p3', 'y4'];
  p.oval(x + .5, y - 6, 3, 2.5, 'g2'); p.oval(x, y - 6.5, 2.2, 1.8, 'g3'); p.px(x - 1, y - 8, 'g4');
  p.px(x - 1, y - 7, fl[0]); p.px(x + 2, y - 6, fl[1] || fl[0]); p.px(x, y - 9, fl[0]);
  p.hl(x - 2, y - 4, 5, 'k3'); p.px(x - 2, y - 4, 'k4');
  p.hl(x - 2, y - 3, 5, 'k2'); p.hl(x - 1, y - 2, 3, 'k2'); p.hl(x - 1, y - 1, 3, 'k1');
  p.px(x + 2, y - 3, 'k1'); p.px(x - 2, y - 3, 'k3');
}
function ab_mailbox(p, x, y) {
  p.vl(x, y - 6, 6, 'w2'); p.vl(x + 1, y - 6, 6, 'w1');
  p.rect(x - 3, y - 12, 8, 6, 'r2'); p.hl(x - 2, y - 13, 6, 'r3');
  p.vl(x - 3, y - 12, 6, 'r3'); p.vl(x + 4, y - 12, 6, 'r1'); p.px(x - 2, y - 13, 'r4');
  p.hl(x - 2, y - 10, 5, 'r0'); p.hl(x - 1, y - 8, 3, 'y4');
  p.vl(x + 5, y - 14, 4, 's2'); p.rect(x + 5, y - 15, 2, 2, 'y3');
}
function ab_sack(p, x, y) {
  p.oval(x, y - 3, 3.5, 3, 'd4'); p.oval(x - .5, y - 4, 2.5, 2, 'd5'); p.px(x - 1, y - 5, 'd6');
  p.hl(x - 1, y - 7, 3, 'd4'); p.px(x, y - 8, 'd3'); p.hl(x - 1, y - 6, 3, 'd2');
  p.px(x + 2, y - 2, 'd3'); p.px(x + 1, y - 1, 'd3');
}
function ab_logs(p, x, y) {
  for (const [dx, dy] of [[-3, -2], [0, -2], [3, -2], [-1.5, -5], [1.5, -5]]) {
    p.disc(x + dx + .5, y + dy, 1.6, 'w2'); p.px(x + dx, y + dy - 1, 'd5'); p.px(x + dx - 1 + 1, y + dy, 'd4');
  }
}
function ab_flowers(p, x, y, c) {
  for (let i = 0; i < 4; i++) {
    const xx = x - 3 + i * 2, t = 3 + (i % 2);
    p.vl(xx, y - t, t, 'g2'); p.px(xx, y - 1, 'g1'); p.px(xx + 1, y - 2, 'g3'); p.px(xx + 1, y - 1, 'g2');
    p.px(xx, y - t - 1, c[i % c.length]); p.px(xx, y - t - 2, c[(i + 1) % c.length]);
  }
}
function ab_shadow(p, cx, cy, rx, ry) { p.shadow(cx + 1.5, cy + .5, rx, ry, .3); }

/* ---------- 오두막 공통 (가운데 X, 바닥 Y) ---------- */
function ab_cottage(p, X, Y, o) {
  const n = !!o.night, W = o.W, R = o.R;
  // 굴뚝 (지붕 뒤)
  const chx = X + (o.chx || 12);
  ab_chimney(p, chx - 3, Y - 56, 6, 16);
  // 벽
  const wx = X - 23, wy = Y - 30, ww = 46, wh = 30;
  if (o.wt === 'plank') ab_clap(p, wx, wy, ww, wh, W, 3);
  else if (o.wt === 'stone') ab_stone(p, wx, wy, ww, wh, W, 4);
  else ab_plaster(p, wx, wy, ww, wh, W);
  const T = o.trim;
  if (o.wt === 'timber') {
    // 반목조: 기둥 · 가로보 · 버팀대
    for (const x of [wx, wx + ww - 2, X - 8, X + 6]) { p.rect(x, wy, 2, wh, T[1]); p.vl(x, wy, wh, T[2]); }
    p.rect(wx, Y - 13, ww, 2, T[1]); p.hl(wx, Y - 13, ww, T[2]);
    for (const [a, b] of [[wx + 2, X - 9], [X + 8, wx + ww - 3]]) { p.line(a, Y - 26, b, Y - 26, T[1]); }
    p.line(wx + 2, Y - 14, wx + 5, Y - 25, T[1]); p.line(wx + ww - 3, Y - 14, wx + ww - 6, Y - 25, T[1]);
  } else {
    for (const x of [wx, wx + ww - 2]) { p.rect(x, wy, 2, wh, T[1]); p.vl(x, wy, wh, T[2]); }
    if (o.wt === 'plaster') { p.hl(wx, Y - 13, ww, T[1]); p.hl(wx, Y - 12, ww, T[0]); }
  }
  // 오른쪽 그늘 · 왼쪽 빛
  ab_shift(p, wx + ww - 5, wy, 5, wh, -1, [W, T]);
  // 담쟁이
  if (o.ivy) for (const [ax, dir] of [[wx + 1, 1], [wx + ww - 3, -1]]) {
    let x = ax;
    for (let y = Y - 4; y > wy + 2; y -= 2) {
      x += (p.rnd() < .5 ? 0 : dir) * (y > Y - 16 ? 1 : 0); if (Math.abs(x - ax) > 3) x -= dir;
      p.px(x, y, 'g1'); p.px(x, y + 1, 'g1');
      if (((Y - y) / 2) % 2 === 0) { const lx = x + dir; p.px(lx, y, 'g2'); p.px(lx + dir, y, 'g3'); p.px(lx, y - 1, 'g4'); p.px(lx + dir, y + 1, 'g2'); }
      else { p.px(x, y - 1, 'g3'); p.px(x - dir, y - 1, 'g4'); p.px(x - dir, y, 'g2'); }
    }
  }
  // 주춧돌
  ab_stone(p, wx - 1, Y - 4, ww + 2, 4, o.F || AB_R.stone, 4);
  // 창문
  const wtrim = o.wtrim || ['d4', 'y6'];
  const wl = o.winL !== false, wr = o.winR !== false;
  if (wl) ab_window(p, X - 19, Y - 23, { trim: wtrim, shut: o.shut, box: o.flowers, night: n, curt: o.curt });
  if (wr) ab_window(p, X + 10, Y - 23, { trim: wtrim, shut: o.shut, box: o.flowers, night: n, curt: o.curt });
  // 문
  ab_door(p, X - 5, Y - 18, 10, 16, o.D || AB_R.wood, { night: n, trim: o.dtrim });
  if (o.lamp) ab_lantern(p, X + 6, Y - 22, n);
  // 지붕
  ab_roof(p, X, Y - 28, Y - 49, 31, 21, R, { tile: o.tile, cap: o.cap });
  // 처마 그림자
  ab_shift(p, wx, Y - 27, ww, 2, -1, [W, T, o.awning || []], (x, y) => y === Y - 27 || (x + y) % 2 === 0);
  // 차양 (창 윗부분을 덮음)
  if (o.awning) {
    const A = o.awning;
    for (let x = wx + 2; x < wx + ww - 2; x++) {
      const q = (x - wx - 2) % 6, k = ((x - wx - 2) / 6 | 0) % 2;
      for (let y = Y - 27; y <= Y - 23; y++) p.px(x, y, k ? A[1] : A[0]);
      if (q > 0 && q < 5) p.px(x, Y - 22, k ? A[1] : A[0]);
      p.px(x, Y - 26, k ? A[2] : A[3]);
      p.px(x, Y - 27, k ? A[0] : A[4] || A[0]);
      if (q === 5) p.vl(x, Y - 25, 3, k ? A[4] || A[0] : A[0]);
    }
    for (let x = wx + 2; x < wx + ww - 2; x++) if (p.get(x, Y - 21) && (x - wx - 2) % 6 > 0 && (x - wx - 2) % 6 < 5) ab_shift(p, x, Y - 21, 1, 1, -1, [W, T, o.wtrim || ['d4', 'y6'], AB_R.wood, o.shut || []]);
  }
  // 지붕창
  if (o.dormer) {
    const dx = X - 12, by = Y - 35;
    ab_clap(p, dx - 4, by - 5, 8, 6, W, 1); p.vl(dx + 3, by - 5, 6, W[1]);
    p.rect(dx - 2, by - 4, 4, 4, wtrim[1]); p.rect(dx - 1, by - 3, 2, 2, n ? 'y4' : 'b1'); p.px(dx - 1, by - 3, n ? 'y6' : 'b4'); p.vl(dx + 1, by - 3, 3, wtrim[0]);
    if (n) ab_glow(p, dx - 2, by - 4, 4, 4);
    for (let j = 0; j < 7; j++) for (let i = -j - 1; i <= j; i++) p.px(dx + i, by - 12 + j, i <= -j ? R[3] : i >= j ? R[0] : (j % 3 === 1 ? R[1] : R[2]));
    p.hl(dx - 7, by - 5, 14, R[0]); p.hl(dx - 6, by - 4, 12, 0);
  }
  // 이름판
  if (o.sign !== false) ab_plate(p, X + (o.signx || 0), Y - 34, o.signw || 26, 7, o.plate);
}

/* 오두막 정의: 일반 + 밤(:n) */
function ab_defHouse(name, w, h, ax, ay, opt, extra, signw) {
  for (const n of [0, 1]) {
    const nm = name + (n ? ':n' : '');
    pxDef(nm, w, h, ax, ay, p => {
      const o = Object.assign({}, opt, { night: !!n });
      if (extra && extra.back) extra.back(p, ax, ay, !!n);
      ab_cottage(p, ax, ay, o);
      if (extra && extra.front) extra.front(p, ax, ay, !!n);
      p.outline('o');
      ab_shadow(p, ax, ay, (w >> 1) - 1, 3.5);
    });
    if (opt.sign !== false) pxLabel(nm, ax + (opt.signx || 0), ay - 34, signw || opt.signw || 26);
  }
}

/* =========================== 우체국 (집) =========================== */
ab_defHouse('b:home', 68, 62, 34, 59, {
  wt: 'timber', W: AB_R.cream, trim: ['w0', 'w1', 'w2'], R: AB_R.rust, tile: 1, chx: -12,
  flowers: ['r3', 'y6', 'y3'], lamp: 1, D: AB_R.wood, signw: 30,
}, {
  front(p, X, Y) {
    ab_mailbox(p, X + 28, Y);
    ab_pot(p, X - 26, Y); ab_pot(p, X - 30, Y + 1, ['y4', 'r3']);
    // 문 위 편지 문양
    p.map(['wwwwww', 'wrwwrw', 'wwrrww', 'dddddd'], { w: 'y6', r: 'r2', d: 'd3' }, X - 3, Y - 23);
  },
}, 30);

/* 톱니바퀴 문양 */
function ab_gear(p, cx, cy, r, R) {
  for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d <= r || (d <= r + 1.6 && Math.cos(8 * a) > .3)) {
      let c = R[2]; if (dx + dy < -r * .6) c = R[3]; else if (dx + dy > r * .6) c = R[1];
      if (d < 1.6) c = R[0]; else if (d < 2.4) c = R[1];
      p.px(x, y, c);
    }
  }
}

/* =========================== 주민 집 A · B · C =========================== */
ab_defHouse('b:houseA', 68, 62, 34, 59, {
  wt: 'plank', W: AB_R.tan, trim: ['w0', 'w1', 'w2'], R: AB_R.steel, chx: 12, dormer: 1,
  shut: AB_R.steel, flowers: ['y4', 'r3', 'y6'], curt: ['v2', 'v4'], signx: 6, signw: 22,
}, {
  front(p, X, Y) { ab_logs(p, X - 28, Y); ab_barrel(p, X + 28, Y); },
}, 22);
ab_defHouse('b:houseB', 68, 62, 34, 59, {
  wt: 'stone', W: AB_R.stoneL, trim: ['w0', 'w1', 'w2'], R: AB_R.green, chx: -12, ivy: 1,
  flowers: ['p3', 'y6', 'v4'], curt: ['y2', 'y4'], D: AB_R.sage, signw: 26,
}, {
  front(p, X, Y) { ab_crate(p, X + 28, Y); ab_pot(p, X - 28, Y, ['p3', 'y5']); },
});
ab_defHouse('b:houseC', 68, 62, 34, 59, {
  wt: 'plaster', W: AB_R.cream, trim: ['w0', 'w1', 'w2'], R: AB_R.wood, chx: 12,
  awning: ['r2', 'd6', 'y6', 'r3'], lamp: 1, flowers: ['r3', 'y6', 'y3'], curt: ['r2', 'r4'], signw: 28,
}, {
  front(p, X, Y) { ab_sack(p, X - 27, Y); ab_sack(p, X - 31, Y + 1); ab_barrel(p, X + 28, Y); },
}, 28);

/* =========================== 로봇 정비소 · 우체국 별관 =========================== */
ab_defHouse('b:shop', 68, 62, 34, 59, {
  wt: 'stone', W: AB_R.stone, trim: ['s0', 's1', 's2'], R: AB_R.slate, chx: -12,
  flowers: ['y3', 'c3', 'y5'], curt: ['s2', 's4'], D: AB_R.steel, signw: 28,
}, {
  front(p, X, Y) {
    ab_gear(p, X, Y - 43, 4, ['s0', 's2', 's4', 's5']);
    ab_crate(p, X + 28, Y); ab_barrel(p, X - 28, Y);
    // 기름통
    p.rect(X + 22, Y - 4, 3, 4, 'y2'); p.vl(X + 22, Y - 4, 4, 'y3'); p.hl(X + 22, Y - 3, 3, 's1'); p.px(X + 23, Y - 5, 's2');
  },
}, 28);
ab_defHouse('b:annex', 68, 62, 34, 59, {
  wt: 'plaster', W: AB_R.cream, trim: ['w0', 'w1', 'w2'], R: AB_R.red, tile: 1, chx: 12,
  awning: ['b2', 'd6', 'y6', 'b3'], lamp: 1, flowers: ['c3', 'y6', 'r3'], curt: ['b2', 'b4'], signw: 28,
}, {
  front(p, X, Y) { ab_mailbox(p, X + 28, Y); ab_pot(p, X - 28, Y, ['c3', 'y5']); },
}, 28);

/* =========================== 말랑 공방 =========================== */
ab_defHouse('b:workshop', 92, 62, 46, 59, {
  wt: 'plank', W: AB_R.tan, trim: ['w0', 'w1', 'w2'], R: AB_R.sage, chx: 12,
  shut: AB_R.sage, flowers: ['y3', 'y6', 'r3'], curt: ['y2', 'y4'], signw: 28,
}, {
  front(p, X, Y) {
    ab_gear(p, X, Y - 43, 4, ['y0', 'y1', 'y2', 'y4']);
    ab_barrel(p, X - 28, Y); ab_crate(p, X + 28, Y);
    // 작업대 (오른쪽)
    const bx = X + 39;
    for (const lx of [bx - 6, bx + 5]) { p.vl(lx, Y - 7, 7, 'w2'); p.vl(lx + 1, Y - 7, 7, 'w1'); }
    p.hl(bx - 7, Y - 3, 14, 'w2');
    p.hl(bx - 8, Y - 9, 16, 'w4'); p.hl(bx - 8, Y - 8, 16, 'w3'); p.hl(bx - 8, Y - 7, 16, 'w1');
    p.rect(bx - 6, Y - 12, 4, 3, 's2'); p.hl(bx - 6, Y - 12, 4, 's4'); p.px(bx - 2, Y - 11, 's1'); p.hl(bx - 2, Y - 11, 3, 's3');
    p.line(bx + 1, Y - 10, bx + 4, Y - 13, 'w2'); p.hl(bx + 3, Y - 14, 3, 's2'); p.px(bx + 3, Y - 14, 's4');
    // 장작 + 톱
    ab_logs(p, X - 38, Y);
    // 톱 (작업대 다리에 기대어)
    p.line(bx + 8, Y - 1, bx + 10, Y - 8, 's4'); p.line(bx + 9, Y - 1, bx + 11, Y - 8, 's3'); p.rect(bx + 10, Y - 10, 2, 3, 'w2');
  },
}, 28);

/* =========================== 덕배네 오두막 (어부) =========================== */
ab_defHouse('b:house4', 92, 62, 46, 59, {
  wt: 'plank', W: AB_R.fishB, trim: ['s0', 's1', 's2'], R: AB_R.slate, chx: -12,
  shut: AB_R.blue, wtrim: ['s4', 's6'], flowers: ['y6', 'c3', 'y3'], curt: ['b2', 'b4'], signw: 22,
}, {
  front(p, X, Y) {
    // 구명 튜브
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
      const d = Math.hypot(x + .5 - .5, y + .5 - .5); if (d > 4.2 || d < 2) continue;
      const q = (x <= 0) === (y <= 0); p.px(X - 1 + x, Y - 43 + y, q ? (x + y < 0 ? 'r3' : 'r2') : (x + y < 0 ? 'y6' : 'd5'));
    }
    p.px(X - 1, Y - 43, 0);
    ab_barrel(p, X + 28, Y);
    // 기댄 낚싯대 2개
    p.line(X + 23, Y - 1, X + 15, Y - 38, 'w3'); p.line(X + 25, Y - 1, X + 20, Y - 36, 'w2');
    p.rect(X + 22, Y - 7, 2, 2, 's1'); p.rect(X + 24, Y - 7, 2, 2, 's1');
    // 양동이
    const bx = X + 37; p.hl(bx - 3, Y - 6, 7, 's4'); p.hl(bx - 3, Y - 5, 7, 's3'); p.hl(bx - 2, Y - 4, 5, 's3'); p.hl(bx - 2, Y - 3, 5, 's2'); p.hl(bx - 2, Y - 2, 5, 's2'); p.hl(bx - 2, Y - 1, 5, 's1');
    p.hl(bx - 2, Y - 6, 5, 'b3'); p.px(bx - 1, Y - 6, 'd5'); p.px(bx, Y - 6, 'd4');
    p.px(bx - 3, Y - 8, 's2'); p.px(bx + 3, Y - 8, 's2'); p.hl(bx - 2, Y - 9, 5, 's2');
    // 생선 건조대 + 그물
    const rx = X - 38;
    for (const lx of [rx - 7, rx + 6]) { p.vl(lx, Y - 19, 19, 'w3'); p.vl(lx + 1, Y - 19, 19, 'w1'); }
    p.hl(rx - 8, Y - 19, 17, 'w4'); p.hl(rx - 8, Y - 18, 17, 'w2');
    for (const fx of [rx - 4, rx, rx + 4]) {
      p.px(fx, Y - 17, 's4');
      p.map(['.t.', 'ttt', '.b.', 'bBb', 'bBb', 'bBb', '.b.', '.e.'], { t: 'd3', b: 's3', B: 's4', e: 's2' }, fx - 1, Y - 16);
    }
    // 그물 (아래로 처진)
    for (let x = rx - 6; x <= rx + 5; x++) { const sag = Math.round(2 - Math.abs(x - rx + .5) / 3); p.px(x, Y - 7 + sag, 'd4'); if ((x - rx) % 2 === 0) { p.px(x, Y - 6 + sag, 'd3'); p.px(x, Y - 5 + sag, 'd4'); } }
    for (const [fx, fy] of [[rx - 4, Y - 5], [rx + 3, Y - 4]]) { p.hl(fx, fy, 2, 'y6'); p.hl(fx, fy + 1, 2, 'r3'); }
  },
}, 22);

/* =========================== 하늘 화실 (화가) =========================== */
ab_defHouse('b:house5', 92, 62, 46, 59, {
  wt: 'plaster', W: ['d4', 'd5', 'd6', 'y6', 'W'], trim: ['v0', 'v1', 'v2'], R: ['#1E3A4E', '#2C5872', '#3F7896', '#5C9AB4', '#8CC0D2'], chx: 12, winL: false,
  wtrim: ['s4', 'W'], flowers: ['p3', 'y4', 'c3'], curt: ['p2', 'p4'], D: AB_R.blue, signx: 4, signw: 26,
}, {
  front(p, X, Y, n) {
    // 큰 아틀리에 창
    const x0 = X - 21, y0 = Y - 26;
    ab_window(p, x0, y0, { trim: ['s4', 'W'], night: n, w: 13, h: 13, curt: ['v2', 'v4'] });
    p.vl(x0 + 3, y0 + 1, 11, 'W'); p.vl(x0 + 9, y0 + 1, 11, 'W');
    if (!n) { p.rect(x0 + 5, y0 + 8, 3, 4, 'W'); p.rect(x0 + 5, y0 + 8, 3, 2, 'p4'); p.rect(x0 + 5, y0 + 10, 3, 2, 'c4'); }
    // 물감 얼룩
    for (const [x, y, c] of [[-17, -2, 'p3'], [-14, -3, 'y4'], [8, -6, 'c3'], [17, -4, 'g4'], [19, -8, 'v3'], [-6, -1, 'y2']]) { p.px(X + x, Y + y, c); p.px(X + x + 1, Y + y, c); p.px(X + x + 1, Y + y + 1, c); }
    ab_pot(p, X - 28, Y, ['p3', 'y4']); ab_pot(p, X - 32, Y + 1, ['c3', 'y5']);
    // 이젤
    const ex = X + 38;
    p.line(ex - 5, Y - 1, ex - 2, Y - 19, 'w2'); p.line(ex + 5, Y - 1, ex + 2, Y - 19, 'w2'); p.line(ex, Y - 1, ex, Y - 8, 'w1');
    p.rect(ex - 5, Y - 18, 11, 9, 'y6'); p.rect(ex - 4, Y - 17, 9, 7, 'k4'); p.hl(ex - 4, Y - 17, 9, 'c4'); p.hl(ex - 4, Y - 16, 9, 'c4');
    p.disc(ex + 2, Y - 15, 1.5, 'r4'); p.oval(ex - 1, Y - 10.5, 6, 2.2, 't3'); p.hl(ex - 4, Y - 11, 4, 't4');
    p.vl(ex + 5, Y - 17, 8, 'd4');
    p.hl(ex - 6, Y - 9, 13, 'w2'); p.hl(ex - 6, Y - 8, 13, 'w1');
    // 물감통
    for (const [x, c] of [[X + 26, 'p3'], [X + 30, 'c3']]) { p.rect(x - 1, Y - 4, 3, 4, 's4'); p.vl(x + 1, Y - 4, 4, 's2'); p.hl(x - 1, Y - 4, 3, c); }
  },
}, 26);

/* =========================== 은비 약초방 =========================== */
ab_defHouse('b:house6', 92, 62, 46, 59, {
  wt: 'stone', W: AB_R.sand, trim: ['g0', 'g1', 'w1'], R: ['#23301E', '#3A4C2A', '#56693A', '#77894C', '#9CAD68'], chx: -12, ivy: 1,
  shut: AB_R.green, flowers: ['v3', 'y6', 'v4'], curt: ['v2', 'v4'], D: AB_R.wood, signw: 30,
}, {
  front(p, X, Y) {
    // 처마 밑 말린 약초 다발
    for (const [x, c] of [[-20, ['g2', 'g3']], [-8, ['v2', 'v3']], [7, ['d3', 'd4']], [19, ['g1', 'g2']]]) {
      p.px(X + x, Y - 26, 'w1'); p.hl(X + x - 1, Y - 25, 3, 'y3');
      p.hl(X + x - 1, Y - 24, 3, c[1]); p.hl(X + x - 2, Y - 23, 5, c[0]); p.px(X + x - 1, Y - 23, c[1]); p.px(X + x + 1, Y - 23, c[1]);
      p.hl(X + x - 2, Y - 22, 5, c[1]); p.px(X + x, Y - 22, c[0]); p.px(X + x - 1, Y - 21, c[0]); p.px(X + x + 1, Y - 21, c[0]);
    }
    ab_pot(p, X - 28, Y, ['v3', 'v4']); ab_pot(p, X - 32, Y + 1, ['y6', 'g5']); ab_pot(p, X + 29, Y, ['v4', 'y6']);
    // 약초 바구니 선반 (왼쪽)
    const rx = X - 39;
    for (const lx of [rx - 6, rx + 5]) { p.vl(lx, Y - 13, 13, 'w2'); p.vl(lx + 1, Y - 13, 13, 'w1'); }
    for (const sy of [Y - 12, Y - 6]) {
      p.hl(rx - 6, sy, 13, 'd4'); p.hl(rx - 5, sy + 1, 11, 'd3'); p.hl(rx - 5, sy + 2, 11, 'd2');
      for (let k = 0; k < 6; k++) p.px(rx - 5 + k * 2, sy - 1, ['g3', 'v3', 'd4', 'y3', 'g4', 'v4'][k]);
      for (let k = 0; k < 5; k++) p.px(rx - 4 + k * 2, sy, ['g2', 'v2', 'g3', 'y2', 'g2'][k]);
    }
    // 절구
    const mx = X + 38;
    p.hl(mx - 3, Y - 5, 7, 's5'); p.hl(mx - 3, Y - 4, 7, 's4'); p.hl(mx - 2, Y - 3, 5, 's3'); p.hl(mx - 2, Y - 2, 5, 's3'); p.hl(mx - 1, Y - 1, 3, 's2');
    p.hl(mx - 2, Y - 5, 5, 's2'); p.px(mx - 3, Y - 4, 's5');
    p.line(mx + 1, Y - 5, mx + 4, Y - 11, 'w3'); p.px(mx + 4, Y - 11, 'w4');
  },
}, 30);

/* =========================== 카페 루이 =========================== */
ab_defHouse('b:house7', 92, 62, 46, 59, {
  wt: 'plaster', W: AB_R.cream, trim: ['w0', 'w1', 'w2'], R: AB_R.mahog, chx: 12,
  awning: ['t1', 'd6', 'y6', 't2'], lamp: 1, flowers: ['y6', 'r3', 'y3'], curt: ['t1', 't3'], D: AB_R.wood, signw: 28,
}, {
  front(p, X, Y, n) {
    // 커피잔 돌출 간판
    const sx = X - 29, sy = Y - 23;
    p.hl(sx, sy - 5, 7, 's1'); p.px(sx + 1, sy - 4, 's2'); p.px(sx + 5, sy - 4, 's2');
    p.disc(sx + 3.5, sy + .5, 3.6, 'y6'); p.px(sx + 1, sy - 2, 'W'); p.px(sx + 5, sy + 2, 'd5');
    p.rect(sx + 2, sy - 1, 3, 3, 'w1'); p.px(sx + 5, sy, 'w1'); p.hl(sx + 2, sy - 1, 3, 'w2');
    // 메뉴 칠판
    const mx = X - 39;
    p.line(mx - 4, Y - 1, mx - 2, Y - 12, 'w2'); p.line(mx + 4, Y - 1, mx + 2, Y - 12, 'w2');
    p.rect(mx - 4, Y - 12, 9, 9, 'w2'); p.rect(mx - 3, Y - 11, 7, 7, 'g0');
    p.hl(mx - 2, Y - 10, 4, 'y6'); p.hl(mx - 2, Y - 8, 5, 's4'); p.hl(mx - 2, Y - 6, 3, 'p4'); p.hl(mx - 4, Y - 12, 9, 'w3');
    // 테라스 파라솔 테이블
    const tx = X + 38;
    p.vl(tx, Y - 21, 21, 's2'); p.vl(tx + 1, Y - 21, 21, 's1');
    for (let j = 0; j < 6; j++) for (let i = -2 - j * 2; i <= 3 + j * 2; i++) {
      const k = Math.floor((i + 13) / 3 + 0) % 2; p.px(tx + i, Y - 27 + j, j === 5 && (i & 1) ? 0 : (k ? 't1' : 'd6'));
    }
    p.hl(tx - 1, Y - 28, 4, 'y3');
    p.hl(tx - 6, Y - 8, 14, 'd6'); p.hl(tx - 6, Y - 7, 14, 'd4'); p.vl(tx - 4, Y - 6, 6, 's1'); p.vl(tx + 5, Y - 6, 6, 's1');
    p.rect(tx - 4, Y - 10, 2, 2, 'W'); p.px(tx - 2, Y - 10, 's4'); p.rect(tx + 3, Y - 10, 2, 2, 'd5');
    for (const [cx, d] of [[tx - 9, -1], [tx + 11, 1]]) { p.vl(cx, Y - 9, 9, 's1'); p.hl(cx - (d < 0 ? 0 : 2), Y - 5, 3, 'w3'); p.vl(cx - d * 2, Y - 4, 4, 's1'); }
  },
}, 28);

/* =========================== 창고 (붉은 헛간) =========================== */
pxDef('b:shed', 64, 50, 32, 47, p => {
  const X = 32, Y = 47, R = AB_R.barn;
  const fac = [[X - 21, Y], [X - 21, Y - 25], [X - 16, Y - 35], [X, Y - 43], [X + 16, Y - 35], [X + 21, Y - 25], [X + 21, Y]];
  ab_poly(p, fac, (x, y) => { const k = (x - X + 21) % 4; return k === 0 ? R[1] : k === 1 ? R[3] : R[2]; });
  for (let i = 0; i < 12; i++) { const x = X - 20 + ((p.rnd() * 40) | 0), y = Y - 30 + ((p.rnd() * 26) | 0); if ((x - X + 21) % 4 > 1) p.px(x, y, R[1]); }
  ab_shift(p, X - 21, Y - 44, 42, 4, -1, [R], (x, y) => ab_inPoly(fac, x + .5, y + .5));
  ab_shift(p, X + 16, Y - 40, 5, 40, -1, [R], (x, y) => ab_inPoly(fac, x + .5, y + .5));
  // 흰 모서리 기둥
  for (const x of [X - 21, X + 19]) { p.rect(x, Y - 25, 2, 25, 'd6'); p.vl(x, Y - 25, 25, 'y6'); }
  p.vl(X + 20, Y - 25, 25, 'd4');
  ab_stone(p, X - 22, Y - 3, 44, 3, AB_R.stone, 3);
  // 지붕 가장자리 (두꺼운 판)
  const L = [[X - 25, Y - 23], [X - 18, Y - 37], [X - 1, Y - 46]], Rr = [[X, Y - 46], [X + 17, Y - 37], [X + 24, Y - 23]];
  const band = (pts, cols) => { for (let k = 0; k < cols.length; k++) for (let i = 0; i < pts.length - 1; i++) { p.line(pts[i][0], pts[i][1] + k, pts[i + 1][0], pts[i + 1][1] + k, cols[k]); p.line(pts[i][0] + (pts === L ? 1 : -1), pts[i][1] + k, pts[i + 1][0] + (pts === L ? 1 : -1), pts[i + 1][1] + k, cols[k]); } };
  band(L, ['s4', 's3', 's3', 's1']); band(Rr, ['s3', 's2', 's2', 's0']);
  p.hl(X - 2, Y - 46, 4, 's4');
  // 다락문 + 건초
  p.rect(X - 6, Y - 36, 12, 10, 'd6'); p.vl(X + 5, Y - 35, 9, 'd4');
  p.rect(X - 5, Y - 35, 10, 8, 'o2');
  p.hl(X - 5, Y - 28, 10, 'y3'); p.hl(X - 5, Y - 29, 10, 'y4'); for (const x of [X - 4, X - 1, X + 2]) { p.px(x, Y - 30, 'y4'); p.px(x + 1, Y - 31, 'y3'); }
  p.line(X - 5, Y - 35, X + 4, Y - 28, 'd6');
  // 큰 문
  p.rect(X - 13, Y - 21, 26, 19, 'd6'); p.vl(X + 12, Y - 21, 19, 'd4');
  for (const x0 of [X - 12, X + 1]) {
    for (let i = 0; i < 11; i++) { const k = i % 4; p.vl(x0 + i, Y - 20, 17, k === 0 ? R[0] : k === 1 ? R[2] : R[1]); }
    p.line(x0, Y - 20, x0 + 10, Y - 4, 'd6'); p.line(x0 + 10, Y - 20, x0, Y - 4, 'd6');
    p.hl(x0, Y - 20, 11, 'd5');
  }
  p.vl(X, Y - 20, 17, 'd5');
  p.rect(X - 2, Y - 12, 1, 3, 's1'); p.rect(X + 1, Y - 12, 1, 3, 's1');
  // 이름판
  ab_plate(p, X, Y - 24, 16, 5);
  // 건초 더미 + 쇠스랑
  const hx = X - 27;
  p.rect(hx - 4, Y - 7, 9, 7, 'y3'); p.hl(hx - 3, Y - 8, 7, 'y4'); p.hl(hx - 3, Y - 7, 7, 'y5'); p.vl(hx - 4, Y - 6, 5, 'y4');
  p.vl(hx + 4, Y - 7, 7, 'y2'); p.hl(hx - 4, Y - 1, 9, 'y2');
  for (const y of [Y - 5, Y - 2]) p.hl(hx - 4, y, 9, 'y1');
  for (let i = 0; i < 6; i++) p.px(hx - 3 + ((p.rnd() * 7) | 0), Y - 6 + ((p.rnd() * 4) | 0), p.rnd() < .5 ? 'y5' : 'y2');
  p.line(X - 22, Y - 1, X - 19, Y - 16, 'w3'); p.line(X - 21, Y - 1, X - 18, Y - 16, 'w2');
  p.hl(X - 21, Y - 17, 5, 's2'); for (const x of [X - 21, X - 19, X - 17]) p.vl(x, Y - 20, 3, 's3');
  p.outline('o');
  ab_shadow(p, X, Y, 26, 3.5);
});
pxLabel('b:shed', 32, 47 - 24, 16);

/* =========================== 뽑기 기계 =========================== */
pxDef('b:gacha', 30, 44, 15, 41, p => {
  const X = 15, Y = 41;
  // 받침 · 몸통
  p.hl(X - 8, Y - 2, 16, 'y3'); p.hl(X - 8, Y - 1, 16, 'y1'); p.px(X - 8, Y - 2, 'y4');
  ab_poly(p, [[X - 7, Y - 2], [X - 6, Y - 14], [X + 6, Y - 14], [X + 7, Y - 2]], (x) => x <= X - 6 ? 'r4' : x === X - 5 ? 'r3' : x >= X + 5 ? 'r1' : 'r2');
  p.rect(X - 4, Y - 13, 8, 5, 'r1'); p.rect(X - 4, Y - 13, 7, 4, 'r3'); p.rect(X - 3, Y - 12, 6, 3, 'r2');
  p.disc(X, Y - 11, 2.3, 'y1'); p.disc(X - .3, Y - 11.3, 1.8, 'y3'); p.px(X - 2, Y - 12, 'y5'); p.hl(X - 2, Y - 11, 4, 'y0'); p.px(X - 2, Y - 11, 'y2');
  p.rect(X - 3, Y - 7, 6, 4, 'o2'); p.hl(X - 3, Y - 7, 6, 's1'); p.hl(X - 2, Y - 4, 4, 's0'); p.px(X + 1, Y - 5, 'p3');
  p.hl(X - 7, Y - 16, 14, 'y3'); p.hl(X - 7, Y - 15, 14, 'y1'); p.hl(X - 7, Y - 16, 3, 'y5');
  // 유리 돔
  const cx = X, cy = Y - 24.5, r = 8.6, caps = ['r3', 'c3', 'y4', 'g4', 'v3', 'p3', 't3'], dk = { r3: 'r2', c3: 'c2', y4: 'y2', g4: 'g3', v3: 'v2', p3: 'p2', t3: 't2' };
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy; if (dx * dx + dy * dy > r * r) continue;
    let c = 'b5';
    if (y >= Y - 29) {
      const row = Math.floor((y - (Y - 29)) / 4), sh = row % 2 ? 2 : 0, col = Math.floor((x - X + 12 + sh) / 4), i = (x - X + 12 + sh) % 4, j = (y - (Y - 29)) % 4;
      const cc = caps[(col * 3 + row * 5) % caps.length];
      c = (i === 3 || j === 3) ? 'b4' : j === 2 ? (i === 1 ? 'd6' : 'b4') : (i === 2 ? dk[cc] : cc);
      if (i === 0 && j === 0) c = 'y6';
    } else if (y === Y - 30) c = 'b4';
    if (dx > r * .55) c = c === 'b5' ? 'b4' : (dk[c] || c);
    p.px(x, y, c);
  }
  p.line(X - 6, Y - 27, X - 4, Y - 31, 'W'); p.px(X - 5, Y - 26, 'b6'); p.px(X - 3, Y - 32, 'b6');
  // 뚜껑
  p.oval(cx, Y - 33, 5, 1.8, 'r2'); p.hl(X - 4, Y - 34, 6, 'r3'); p.hl(X - 5, Y - 33, 2, 'r4');
  p.rect(X - 1, Y - 36, 2, 2, 'y3'); p.px(X - 1, Y - 36, 'y5');
  // 위 이름판
  p.px(X - 6, Y - 35, 's1'); p.px(X + 5, Y - 35, 's1');
  ab_plate(p, X, Y - 38, 20, 5, ['w1', 'd4', 'd5', 'd6', 'y6']);
  p.outline('o');
  ab_shadow(p, X, Y, 9, 2.5);
});
pxLabel('b:gacha', 15, 41 - 38, 20);

/* =========================== 출하 상자 =========================== */
pxDef('b:ship', 22, 16, 11, 13, p => {
  const X = 11, Y = 13;
  ab_clap(p, X - 8, Y - 8, 16, 8, AB_R.tan, 2);
  for (const x of [X - 8, X + 6]) { p.rect(x, Y - 8, 2, 8, 's2'); p.vl(x, Y - 8, 8, 's3'); p.px(x + 1, Y - 6, 's4'); p.px(x + 1, Y - 3, 's4'); }
  ab_poly(p, [[X - 9, Y - 8], [X - 8, Y - 12], [X + 8, Y - 12], [X + 9, Y - 8]], 'w2');
  p.hl(X - 8, Y - 12, 16, 'w4'); p.hl(X - 8, Y - 11, 16, 'w3'); p.hl(X - 9, Y - 9, 18, 'w1');
  for (const x of [X - 8, X + 6]) { p.rect(x, Y - 12, 2, 3, 's2'); p.px(x, Y - 12, 's4'); }
  p.rect(X - 4, Y - 7, 8, 5, 'd6'); p.hl(X - 4, Y - 3, 8, 'd4'); p.vl(X + 3, Y - 7, 5, 'd4');
  p.outline('o');
  ab_shadow(p, X, Y, 9, 2);
});
pxLabel('b:ship', 11, 13 - 5, 8);

/* =========================== 물탱크 (급수탑) 0~4 =========================== */
for (let lv = 0; lv <= 4; lv++) pxDef('b:tank:' + lv, 40, 64, 20, 61, p => {
  const X = 20, Y = 61;
  // 뒷다리 · 다리 · 가새
  for (const x of [X - 6, X + 5]) p.vl(x, Y - 25, 22, 'w1');
  for (const x of [X - 10, X + 8]) { p.rect(x, Y - 25, 2, 25, 'w3'); p.vl(x, Y - 25, 25, 'w4'); p.px(x + 1, Y - 1, 'w2'); }
  p.vl(X + 9, Y - 25, 25, 'w2');
  p.line(X - 8, Y - 5, X + 7, Y - 18, 'w2'); p.line(X + 7, Y - 5, X - 8, Y - 18, 'w2');
  p.line(X - 8, Y - 4, X + 7, Y - 17, 'w1');
  p.px(X - 1, Y - 12, 's1'); p.px(X, Y - 12, 's2');
  // 데크
  p.hl(X - 13, Y - 28, 26, 'w4'); p.hl(X - 13, Y - 27, 26, 'w3'); p.hl(X - 13, Y - 26, 26, 'w1');
  for (let x = X - 11; x < X + 13; x += 5) p.px(x, Y - 27, 'w2');
  // 통
  ab_vplank(p, X - 11, Y - 48, 22, 20, AB_R.tan, 3);
  ab_shift(p, X - 11, Y - 48, 3, 20, 1, [AB_R.tan]); ab_shift(p, X + 6, Y - 48, 5, 20, -1, [AB_R.tan]); ab_shift(p, X + 9, Y - 48, 2, 20, -1, [AB_R.tan]);
  for (const hy of [Y - 46, Y - 38, Y - 31]) {
    p.hl(X - 11, hy, 22, 's1'); p.hl(X - 11, hy - 1, 22, 's3'); p.px(X - 11, hy - 1, 's4');
    for (let x = X - 9; x < X + 10; x += 4) p.px(x, hy, 's4');
  }
  // 수위 게이지
  const gy0 = Y - 45, gh = 13, fill = Math.round(gh * lv / 4);
  p.rect(X - 2, gy0 - 1, 4, gh + 2, 's0'); p.vl(X - 2, gy0 - 1, gh + 2, 's2');
  for (let j = 0; j < gh; j++) {
    const yy = gy0 + j, wet = j >= gh - fill;
    p.px(X - 1, yy, wet ? 'b4' : 'b0'); p.px(X, yy, wet ? 'b3' : 'b1');
    if (wet && j === gh - fill) { p.px(X - 1, yy, 'b6'); p.px(X, yy, 'b5'); }
  }
  if (fill < gh) p.px(X - 1, gy0 + 1, 'b2');
  for (let j = 2; j < gh; j += 3) p.px(X + 2, gy0 + j, 'd6');
  // 원뿔 지붕
  ab_roof(p, X, Y - 49, Y - 58, 14, 1, AB_R.steel);
  p.vl(X - 1, Y - 61, 3, 's1'); p.px(X, Y - 61, 's2'); p.px(X - 1, Y - 61, 's3');
  // 사다리 (왼쪽)
  p.line(X - 17, Y - 1, X - 14, Y - 29, 'w2'); p.line(X - 14, Y - 1, X - 11, Y - 29, 'w2');
  for (let y = Y - 4; y > Y - 29; y -= 3) { const t = (Y - y) / 28; const xl = Math.round(X - 17 + t * 3); p.hl(xl + 1, y, 2, 'w4'); }
  // 펌프 (오른쪽)
  p.rect(X + 9, Y - 25, 2, 12, 's2'); p.vl(X + 9, Y - 25, 12, 's3');
  p.hl(X + 9, Y - 14, 5, 's2');
  p.rect(X + 12, Y - 13, 4, 12, 's2'); p.vl(X + 12, Y - 13, 12, 's4'); p.vl(X + 15, Y - 13, 12, 's1');
  p.hl(X + 11, Y - 14, 6, 's1'); p.hl(X + 11, Y - 1, 6, 's1'); p.hl(X + 12, Y - 9, 4, 'r2');
  p.hl(X + 16, Y - 10, 2, 's2'); p.px(X + 17, Y - 9, 's1');
  p.line(X + 14, Y - 15, X + 18, Y - 19, 's1'); p.rect(X + 18, Y - 21, 2, 2, 'w2');
  // 이름판
  ab_plate(p, X, Y - 21, 14, 5);
  p.outline('o');
  if (lv > 0) p.px(X + 17, Y - 7, 'b4');
  ab_shadow(p, X, Y, 13, 2.5);
});
for (let lv = 0; lv <= 4; lv++) pxLabel('b:tank:' + lv, 20, 61 - 21, 14);

/* =========================== 충전소 (태양광 · 도크 3) =========================== */
for (const on of [0, 1]) pxDef('b:charger' + (on ? ':on' : ''), 76, 54, 38, 50, p => {
  const X = 38, Y = 50;
  // 뒤 기둥
  for (const x of [X - 24, X + 23]) { p.rect(x, Y - 36, 2, 30, 'w1'); p.vl(x, Y - 36, 30, 'w2'); }
  // 콘크리트 바닥
  ab_poly(p, [[X - 30, Y - 8], [X - 29, Y - 9], [X + 29, Y - 9], [X + 30, Y - 8], [X + 30, Y + 1], [X - 30, Y + 1]], 's4');
  for (let i = 0; i < 40; i++) p.px(X - 29 + ((p.rnd() * 58) | 0), Y - 8 + ((p.rnd() * 8) | 0), p.rnd() < .6 ? 's3' : 's5');
  p.hl(X - 29, Y - 9, 58, 's5');
  for (const x of [X - 10, X + 9]) p.vl(x, Y - 8, 8, 's3');
  p.hl(X - 30, Y, 60, 's2'); p.hl(X - 30, Y + 1, 60, 's1');
  // 도크 3개
  for (const cx of [X - 19, X - 1, X + 17]) {
    p.oval(cx + .5, Y - 4, 7.5, 2.8, 's2'); p.oval(cx + .5, Y - 4.5, 6.5, 2.2, on ? 't2' : 's3'); p.oval(cx + .5, Y - 4.5, 4, 1.2, on ? 't4' : 's4');
    if (on) { p.px(cx - 3, Y - 5, 't5'); p.px(cx + 4, Y - 4, 't5'); }
    p.rect(cx - 2, Y - 21, 5, 16, 's2'); p.vl(cx - 2, Y - 21, 16, 's4'); p.vl(cx + 2, Y - 21, 16, 's1');
    p.hl(cx - 1, Y - 22, 3, 's3'); p.hl(cx - 2, Y - 11, 5, 'y3'); p.px(cx + 2, Y - 11, 'y1');
    p.rect(cx - 1, Y - 19, 3, 3, 's0'); if (on) { p.hl(cx - 1, Y - 18, 3, 'g5'); p.px(cx - 1, Y - 19, 'g6'); } else p.px(cx - 1, Y - 19, 's2');
    p.px(cx, Y - 15, on ? 'g5' : 'g1');
    p.px(cx + 3, Y - 14, 's0'); p.px(cx + 4, Y - 13, 's0'); p.vl(cx + 4, Y - 12, 4, 's0'); p.px(cx + 3, Y - 8, 's0');
  }
  // 배터리 함 (왼쪽)
  const bx = X - 34;
  p.rect(bx - 2, Y - 12, 6, 12, 's2'); p.vl(bx - 2, Y - 12, 12, 's4'); p.vl(bx + 3, Y - 12, 12, 's1'); p.hl(bx - 2, Y - 12, 6, 's3');
  p.map(['.Y', 'Y.', 'YY', '.Y', 'Y.'], { Y: on ? 'y5' : 'y3' }, bx, Y - 10);
  // 앞 기둥 · 보
  for (const x of [X - 29, X + 27]) { p.rect(x, Y - 35, 3, 35, 'w3'); p.vl(x, Y - 35, 35, 'w4'); p.vl(x + 2, Y - 35, 35, 'w1'); p.hl(x - 1, Y - 2, 5, 'w1'); p.hl(x - 1, Y - 1, 5, 'w0'); }
  p.line(X - 26, Y - 26, X - 20, Y - 33, 'w2'); p.line(X + 26, Y - 26, X + 20, Y - 33, 'w2');
  p.hl(X - 31, Y - 36, 62, 'w4'); p.hl(X - 31, Y - 35, 62, 'w3'); p.hl(X - 31, Y - 34, 62, 'w1');
  // 함석 지붕 + 태양광
  ab_poly(p, [[X - 35, Y - 36], [X - 31, Y - 47], [X + 31, Y - 47], [X + 35, Y - 36]], (x) => ['s4', 's3', 's3', 's2'][(x + 40) % 4]);
  p.hl(X - 35, Y - 37, 70, 's1'); p.hl(X - 31, Y - 47, 62, 's5');
  for (const [x0, x1] of [[X - 29, X - 3], [X + 2, X + 28]]) {
    ab_poly(p, [[x0, Y - 38], [x0 + 2, Y - 46], [x1 - 2, Y - 46], [x1, Y - 38]], 's5');
    ab_poly(p, [[x0 + 1, Y - 39], [x0 + 3, Y - 45], [x1 - 3, Y - 45], [x1 - 1, Y - 39]], (x, y) => ((x - x0) % 4 === 0 || y === Y - 42) ? 'c2' : 'c0');
    p.line(x0 + 7, Y - 39, x0 + 9, Y - 45, 'c3'); p.line(x0 + 8, Y - 39, x0 + 10, Y - 45, 'c4');
  }
  // 간판
  p.px(X - 8, Y - 33, 's1'); p.px(X + 7, Y - 33, 's1');
  ab_plate(p, X, Y - 29, 22, 6);
  p.outline('o');
  ab_shadow(p, X, Y + 1, 31, 3);
});
for (const on of [0, 1]) pxLabel('b:charger' + (on ? ':on' : ''), 38, 50 - 29, 22);

/* =========================== 마을 게시판 + 우체통 =========================== */
pxDef('b:board', 34, 32, 20, 30, p => {
  const X = 20, Y = 30;
  for (const x of [X - 16, X - 5]) { p.vl(x, Y - 22, 22, 'w3'); p.vl(x + 1, Y - 22, 22, 'w1'); }
  p.rect(X - 19, Y - 23, 19, 12, 'w1');
  ab_clap(p, X - 18, Y - 22, 17, 10, ['w2', 'w3', 'w4', 'w5', 'd6'], 4);
  p.hl(X - 18, Y - 22, 17, 'w2');
  for (const [x, y] of [[X - 15, Y - 19], [X - 6, Y - 20], [X - 11, Y - 15]]) p.px(x, y, 'w2');
  ab_roof(p, X - 9, Y - 24, Y - 29, 12, 2, AB_R.steel);
  ab_mailbox(p, X + 7, Y);
  p.outline('o');
  ab_shadow(p, X - 4, Y, 14, 2.5);
});

/* =========================== 풍차 (날개 4프레임, 22.5° 간격) =========================== */
function ab_millBody(p, X, Y) {
  const body = [[X - 12, Y], [X - 8, Y - 39], [X + 8, Y - 39], [X + 12, Y]];
  const inB = (x, y) => ab_inPoly(body, x + .5, y + .5);
  const SR = ['s1', 's2', 's3', 's4', 's5'], CR = ['d3', 'd4', 'd5', 'd6', 'y6'];
  for (let y = Y - 39; y < Y; y++) for (let x = X - 13; x <= X + 12; x++) if (inB(x, y)) p.px(x, y, 'd5');
  // 아래 돌 · 위 판자
  const tmp = pxPainter(26, 40, 9); ab_stone(tmp, 0, 23, 26, 17, SR, 4); ab_clap(tmp, 0, 0, 26, 23, CR, 1);
  for (let y = Y - 39; y < Y; y++) for (let x = X - 13; x <= X + 12; x++) if (inB(x, y)) { const v = tmp.get(x - X + 13, y - Y + 40); if (v) p.B[y * p.w + x] = v; }
  ab_shift(p, X - 13, Y - 40, 4, 40, 1, [SR, CR], (x, y) => inB(x, y) && x < X - 8 + (y - Y + 39) * 0 + ((y - (Y - 39)) / 10 | 0) * 0 + 3 - (Y - y) / 10);
  ab_shift(p, X + 5, Y - 40, 8, 40, -1, [SR, CR], (x, y) => inB(x, y) && x > X + 4 + (y - (Y - 39)) / 10);
  p.hl(X - 11, Y - 17, 22, 'w3'); p.hl(X - 11, Y - 16, 22, 'w1');
  ab_door(p, X - 3, Y - 12, 6, 11, AB_R.wood, { win: 0 });
  p.rect(X - 2, Y - 31, 4, 5, 'd6'); p.rect(X - 1, Y - 30, 2, 3, 'b1'); p.px(X - 1, Y - 30, 'b4'); p.hl(X - 2, Y - 26, 4, 'd4');
  // 둥근 지붕
  const cy = Y - 38, R = AB_R.mahog;
  for (let y = Y - 54; y <= cy; y++) for (let x = X - 13; x <= X + 12; x++) {
    const dx = (x + .5 - X) / 12, dy = (y + .5 - cy) / 16; if (dx * dx + dy * dy > 1) continue;
    const k = cy - y, wi = k % 3; let i = wi === 2 ? 1 : wi === 1 ? 3 : 2;
    if (wi < 2 && (x + (k / 3 | 0) * 2) % 4 === 0) i = 1;
    if (dx < -.55) i = Math.min(4, i + 1); else if (dx > .45) i = Math.max(0, i - 1);
    p.px(x, y, R[i]);
  }
  p.hl(X - 12, Y - 38, 24, 's1'); p.hl(X - 12, Y - 39, 24, 's2'); p.hl(X - 12, Y - 39, 6, 's3');
  p.px(X - 1, Y - 55, 's1'); p.px(X, Y - 55, 's1'); p.px(X - 1, Y - 56, 's2');
  ab_sack(p, X - 15, Y); ab_sack(p, X - 19, Y + 1);
}
function ab_millBlades(p, hx, hy, a0) {
  for (let b = 0; b < 4; b++) {
    const t = a0 + b * Math.PI / 2, ux = Math.sin(t), uy = -Math.cos(t), vx = Math.cos(t), vy = Math.sin(t);
    for (let y = Math.floor(hy - 29); y <= hy + 29; y++) for (let x = Math.floor(hx - 29); x <= hx + 29; x++) {
      const dx = x + .5 - hx, dy = y + .5 - hy, r = dx * ux + dy * uy, s = dx * vx + dy * vy;
      if (r < 1 || r > 27.5) continue;
      if (Math.abs(s) < .85) { p.px(x, y, r > 26 ? 'w1' : 'w2'); continue; }
      if (r >= 8 && r <= 26.5 && s > .85 && s < 6.6) {
        const edge = s > 5.7 || r > 25.6 || r < 8.9, bar = Math.abs(((r - 8) % 4.6) - 2.3) > 1.75;
        p.px(x, y, edge ? 'w2' : bar ? 'w3' : (s < 3.2 ? 'y6' : 'd6'));
      }
    }
  }
  p.disc(hx, hy, 2.6, 's1'); p.disc(hx - .3, hy - .3, 1.5, 's3'); p.px(Math.floor(hx) - 1, Math.floor(hy) - 1, 's5');
}
for (let f = 0; f < 4; f++) pxDef('b:mill:' + f, 60, 72, 30, 69, p => {
  const X = 30, Y = 69;
  ab_millBody(p, X, Y);
  ab_millBlades(p, X, Y - 41.5, f * Math.PI / 8);
  p.outline('o');
  ab_shadow(p, X, Y, 14, 3);
});

/* =========================== 유리 온실 =========================== */
pxDef('b:gh', 68, 46, 34, 43, p => {
  const X = 34, Y = 43;
  ab_stone(p, X - 27, Y - 5, 54, 5, ['s1', 's2', 's3', 's4', 's5'], 5);
  const body = [[X - 25, Y - 5], [X - 25, Y - 22], [X, Y - 36], [X + 25, Y - 22], [X + 25, Y - 5]];
  ab_poly(p, body, (x, y) => y < Y - 22 ? 'b5' : 'b4');
  // 안쪽: 덩굴 · 선반 · 화분
  for (const vx of [X - 17, X, X + 15]) {
    for (let y = Y - 12; y > Y - 31; y--) {
      const x = vx + Math.round(Math.sin(y * .45) * 1.5); if (!ab_inPoly(body, x + .5, y + .5)) continue;
      p.px(x, y, 'g2'); if (y % 3 === 0) { p.px(x + 1, y, 'g3'); p.px(x + 2, y - 1, 'g4'); } if (y % 5 === 1) p.px(x - 1, y, 'r3');
    }
  }
  p.hl(X - 24, Y - 11, 48, 'w3'); p.hl(X - 24, Y - 10, 48, 'w1');
  for (let i = 0; i < 9; i++) {
    const x = X - 22 + i * 5 + (i > 3 ? 2 : 0); if (Math.abs(x - X) < 6) continue;
    p.oval(x + .5, Y - 14.5, 2.4, 2, ['g3', 'g2', 'g3'][i % 3]); p.px(x, Y - 16, 'g4'); p.px(x + 1, Y - 15, ['r3', 'y4', 'p3'][i % 3]);
    p.hl(x - 1, Y - 13, 3, 'k3'); p.hl(x - 1, Y - 12, 3, 'k2');
  }
  // 반사광
  for (const sx of [X - 21, X + 4]) for (let k = 0; k < 14; k++) { const x = sx + k, y = Y - 6 - k * 1.6 | 0; if (ab_inPoly(body, x + .5, y + .5)) { p.px(x, y, 'b6'); p.px(x + 1, y, 'W'); } }
  // 틀
  const F = ['s4', 's6'];
  for (let x = X - 25; x <= X + 24; x++) if ((x - X + 25) % 8 === 0 || x === X + 24) for (let y = Y - 36; y < Y - 5; y++) if (ab_inPoly(body, x + .5, y + .5)) p.px(x, y, x === X + 24 ? F[0] : F[1]);
  p.hl(X - 25, Y - 22, 50, F[1]); p.hl(X - 25, Y - 21, 50, F[0]); p.hl(X - 25, Y - 14, 50, F[0]);
  p.line(X - 25, Y - 22, X - 1, Y - 36, F[1]); p.line(X - 25, Y - 23, X - 1, Y - 37, F[1]);
  p.line(X + 24, Y - 22, X, Y - 36, F[0]); p.line(X + 24, Y - 23, X, Y - 37, F[0]);
  for (const yy of [Y - 27, Y - 32]) for (let x = X - 25; x < X + 25; x++) if (ab_inPoly(body, x + .5, yy + .5)) p.px(x, yy, F[0]);
  p.rect(X - 4, Y - 38, 8, 2, 's3'); p.hl(X - 4, Y - 38, 8, 's4');
  // 문
  p.rect(X - 5, Y - 18, 10, 13, F[1]); p.vl(X + 4, Y - 18, 13, F[0]);
  p.rect(X - 4, Y - 17, 3, 11, 'b4'); p.rect(X + 1, Y - 17, 3, 11, 'b4'); p.px(X - 4, Y - 16, 'W'); p.px(X + 1, Y - 16, 'W');
  p.px(X - 1, Y - 11, 'y3'); p.px(X, Y - 11, 'y3');
  // 바깥 꽃
  p.outline('o');
  ab_flowers(p, X - 29, Y, ['v3', 'v4']); ab_flowers(p, X + 30, Y, ['y3', 'y4']);
  ab_shadow(p, X, Y, 28, 3);
});

/* =========================== 분수 (물 3프레임) =========================== */
function ab_arc(p, x0, y0, x1, y1, h, ph, cols) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 6;
  let last = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t - h * 4 * t * (1 - t)), k = x + ',' + y;
    if (k === last) continue; last = k;
    const d = (Math.round(t * 12) + ph) % 3; if (d === 0) continue;
    p.px(x, y, d === 1 ? cols[0] : cols[1]);
  }
}
for (let f = 0; f < 3; f++) pxDef('b:fount:' + f, 56, 38, 28, 33, p => {
  const X = 28, Y = 33, cx = X - .5;
  // 수반 바깥벽
  const SR = ['s2', 's3', 's4', 's5', 's6'];
  const tmp = pxPainter(48, 16, 5); ab_stone(tmp, 0, 0, 48, 16, SR, 4);
  for (let y = Y - 12; y <= Y + 1; y++) for (let x = X - 24; x <= X + 23; x++) {
    const dx = (x + .5 - cx) / 22.5, dy = (y + .5 - (Y - 2)) / 7.5; if (dx * dx + dy * dy > 1) continue;
    p.px(x, y, 0); const v = tmp.get(x - X + 24, (y - Y + 13) % 16); if (v) p.B[y * p.w + x] = v;
  }
  ab_shift(p, X + 12, Y - 10, 12, 12, -1, [SR]);
  // 테두리 · 물
  p.oval(cx, Y - 5, 22.5, 6.5, 's5'); p.oval(cx, Y - 4.6, 22, 6, 's4'); p.oval(cx, Y - 5.4, 21.5, 5.8, 's5');
  p.hl(X - 14, Y - 11, 10, 's6');
  p.oval(cx, Y - 5, 19.5, 4.6, 'b2'); p.oval(cx, Y - 4.6, 19, 4, 'b3'); p.oval(cx - 2, Y - 4, 13, 2.6, 'b4');
  for (const [x, y] of [[-9, -4], [6, -3], [12, -5], [-4, -2]]) p.px(X + x, Y + y, 'y3');
  // 기둥 · 윗 그릇
  p.rect(X - 3, Y - 17, 6, 12, 's4'); p.vl(X - 3, Y - 17, 12, 's5'); p.vl(X + 2, Y - 17, 12, 's2'); p.vl(X + 1, Y - 17, 12, 's3');
  p.hl(X - 3, Y - 11, 6, 's3');
  p.oval(cx, Y - 16, 8.5, 2.6, 's2'); p.oval(cx, Y - 17, 8.5, 2.4, 's5'); p.oval(cx, Y - 17, 6.5, 1.4, 'b3'); p.hl(X - 4, Y - 18, 4, 'b4');
  p.rect(X - 1, Y - 21, 2, 3, 's4'); p.px(X - 1, Y - 21, 's6'); p.px(X, Y - 20, 's2'); p.hl(X - 1, Y - 22, 2, 's5');
  p.outline('o');
  ab_shadow(p, X, Y + 1, 23, 3);
  // 물줄기 (외곽선 없음)
  const C1 = ['b5', 'b6'];
  for (const s of [-1, 1]) {
    ab_arc(p, X - (s < 0 ? 1 : 0), Y - 22, X + s * 7 - (s < 0 ? 1 : 0), Y - 18, 4, f, C1);
    ab_arc(p, X + s * 8 - (s < 0 ? 1 : 0), Y - 16, X + s * 16 - (s < 0 ? 1 : 0), Y - 6, 2, f + 1, C1);
  }
  p.px(X - 1, Y - 24 - (f % 2), 'b6'); p.px(X, Y - 25 + (f % 2), 'W');
  // 물결 고리
  const rr = 5 + f * 4;
  for (let a = 0; a < 64; a++) {
    const th = a / 64 * Math.PI * 2, x = Math.round(cx + Math.cos(th) * rr), y = Math.round(Y - 4.6 + Math.sin(th) * rr * .28);
    const v = p.get(x, y); if (v === pxC('b3') || v === pxC('b4') || v === pxC('b2')) p.px(x, y, f === 2 ? 'b4' : 'b5');
  }
  for (const s of [-1, 1]) { const x = X + s * 16 - (s < 0 ? 1 : 0) + (f - 1) * s; p.px(x, Y - 7 - (f === 1 ? 1 : 0), 'W'); p.px(x - s * 2, Y - 6, 'b5'); }
});

/* =========================== 양봉장 =========================== */
pxDef('b:bee', 50, 32, 25, 29, p => {
  const X = 25, Y = 29;
  const CR = ['d3', 'd4', 'd5', 'd6', 'y6'], HR = ['y1', 'y2', 'y3', 'y4', 'y5'];
  for (const [cx, n] of [[X - 9, 3], [X + 9, 2]]) {
    for (const lx of [cx - 5, cx + 4]) p.vl(lx, Y - 4, 4, 'w1');
    p.hl(cx - 6, Y - 5, 12, 'w3'); p.hl(cx - 6, Y - 4, 12, 'w2');
    for (let k = 0; k < n; k++) {
      const R = k % 2 ? HR : CR, yT = Y - 5 - 6 * (k + 1);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) {
        let c = j === 0 ? R[4] : j === 5 ? R[1] : R[3];
        if (i === 0 && j < 5) c = R[4]; if (i >= 10 && j > 0) c = R[2]; if (i === 11) c = R[1];
        p.px(cx - 6 + i, yT + j, c);
      }
      p.hl(cx - 2, yT + 2, 4, R[1]); p.hl(cx - 2, yT + 3, 4, R[0]);
    }
    p.hl(cx - 3, Y - 6, 6, 'o2');
    const top = Y - 5 - 6 * n;
    p.hl(cx - 5, top - 2, 10, 's4'); p.hl(cx - 7, top - 1, 14, 's3'); p.px(cx - 7, top - 1, 's5'); p.px(cx + 6, top - 1, 's1'); p.hl(cx - 6, top - 2, 2, 's5');
  }
  p.outline('o');
  for (const [x, c] of [[X - 21, 'v3'], [X - 17, 'v4'], [X + 19, 'v3'], [X + 23, 'v4']]) ab_flowers(p, x, Y, [c, 'v2']);
  ab_shadow(p, X, Y, 18, 2.5);
});

/* =========================== 시계탑 (바늘은 엔진이 그림) =========================== */
pxDef('b:clock', 30, 84, 15, 81, p => {
  const X = 15, Y = 81, SR = AB_R.sand;
  ab_stone(p, X - 9, Y - 50, 18, 50, SR, 4);
  ab_shift(p, X - 9, Y - 50, 2, 50, 1, [SR]); ab_shift(p, X + 5, Y - 50, 4, 50, -1, [SR]);
  for (const by of [Y - 51, Y - 31]) { p.hl(X - 10, by, 20, 'w4'); p.hl(X - 10, by + 1, 20, 'w3'); p.hl(X - 10, by + 2, 20, 'w1'); }
  ab_door(p, X - 4, Y - 12, 8, 11, AB_R.wood, { win: 0 });
  p.rect(X - 2, Y - 25, 4, 6, 'd6'); p.hl(X - 1, Y - 26, 2, 'd6'); p.rect(X - 1, Y - 24, 2, 4, 'b1'); p.px(X - 1, Y - 24, 'b4'); p.hl(X - 2, Y - 19, 4, 'd4');
  // 시계판
  const fx = X - .5, fy = Y - 40.5;
  p.disc(fx, fy, 7.6, 's1'); p.disc(fx, fy, 6.6, 'y6'); p.disc(fx + .6, fy + .6, 5.4, 'd6'); p.disc(fx - .4, fy - .4, 5, 'y6');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.round(fx + Math.cos(a) * 5.2 - .5), y = Math.round(fy + Math.sin(a) * 5.2 - .5); p.px(x, y, i % 3 ? 's3' : 's0'); }
  p.rect(X - 1, Y - 42, 2, 2, 's1'); p.px(X - 1, Y - 42, 'y3');
  // 종루
  ab_stone(p, X - 8, Y - 62, 16, 11, SR, 4); ab_shift(p, X + 5, Y - 62, 3, 11, -1, [SR]);
  p.rect(X - 4, Y - 59, 8, 7, 'o2'); p.hl(X - 3, Y - 60, 6, 'o2');
  p.hl(X - 2, Y - 58, 4, 'y2'); p.rect(X - 3, Y - 57, 6, 3, 'y3'); p.vl(X - 3, Y - 57, 3, 'y4'); p.vl(X + 2, Y - 57, 3, 'y1'); p.hl(X - 4, Y - 54, 8, 'y2'); p.px(X - 1, Y - 53, 'y1');
  // 첨탑
  ab_roof(p, X, Y - 62, Y - 76, 11, 1, AB_R.slate);
  p.vl(X - 1, Y - 81, 5, 's1');
  p.map(['rrrr.', 'RRRRR', 'rr...'], { r: 'r3', R: 'r2' }, X, Y - 81);
  p.outline('o');
  ab_shadow(p, X, Y, 11, 2.5);
});

/* =========================== 강변 낚시터 (기준점 = 강가 쪽 끝) =========================== */
pxDef('b:dock', 42, 52, 21, 8, p => {
  const X = 21, O = 25; // O: 판자길 중간(옛 원점), 강가 끝 = O-17
  // 물속 말뚝 (판 아래로 보이는 부분)
  for (const x of [X - 16, X - 6, X + 5, X + 15]) { p.rect(x - 1, O + 20, 3, 5, 'w2'); p.vl(x - 1, O + 20, 5, 'w3'); p.vl(x + 1, O + 20, 5, 'w1'); }
  for (const [x, y] of [[X - 9, O - 6], [X + 8, O - 6], [X - 9, O + 6], [X + 8, O + 6]]) { p.rect(x - 1, y, 3, 4, 'w1'); p.px(x - 1, y, 'w2'); }
  // 판자길 (가로 판)
  p.vl(X - 8, O - 17, 31, 'w1'); p.vl(X + 7, O - 17, 31, 'w0');
  for (let y = O - 17, k = 0; y < O + 13; y += 3, k++) {
    const b = p.rnd() < .5 ? ['w4', 'w3'] : ['w5', 'w4'];
    p.hl(X - 7, y, 14, b[0]); p.hl(X - 7, y + 1, 14, b[1]); p.hl(X - 7, y + 2, 14, 'w1');
    p.px(X - 6, y + 1, 's2'); p.px(X + 5, y + 1, 's2'); if (p.rnd() < .6) p.px(X - 4 + ((p.rnd() * 9) | 0), y + 1, 'w2');
  }
  // 끝 플랫폼 (세로 판)
  ab_vplank(p, X - 17, O + 13, 34, 7, ['w1', 'w2', 'w3', 'w4', 'w5'], 3);
  p.hl(X - 17, O + 13, 34, 'w4');
  p.hl(X - 17, O + 20, 34, 'w2'); p.hl(X - 17, O + 21, 34, 'w0');
  // 난간 기둥 + 밧줄
  const posts = [[X - 9, O - 17], [X + 8, O - 17], [X - 9, O + 1], [X + 8, O + 1], [X - 18, O + 13], [X + 17, O + 13]];
  for (const x of [X - 9, X + 8]) { p.vl(x, O - 21, 17, 'd5'); p.vl(x, O - 3, 14, 'd5'); }
  for (const [x, y] of posts) { p.rect(x - 1, y - 5, 2, 6, 'w2'); p.vl(x - 1, y - 5, 6, 'w3'); p.hl(x - 1, y - 6, 2, 'w4'); }
  // 양동이 · 상자
  const bx = X - 12, by = O + 19;
  p.hl(bx - 2, by - 5, 6, 's4'); p.hl(bx - 2, by - 4, 6, 'b3'); p.hl(bx - 1, by - 4, 2, 'd4'); p.rect(bx - 2, by - 3, 6, 3, 's3'); p.vl(bx + 3, by - 3, 3, 's2'); p.hl(bx - 1, by, 4, 's2');
  ab_crate(p, X + 12, O + 20);
  // 간판
  p.vl(X - 12, O - 22, 9, 'w2'); p.vl(X - 11, O - 22, 9, 'w1');
  ab_plate(p, X - 11, O - 22, 16, 5);
  p.outline('o');
  p.shadow(X + 1, O + 23, 18, 2.2, .3);
  // 말뚝 물결
  for (const x of [X - 16, X - 6, X + 5, X + 15]) { p.hl(x - 2, O + 25, 2, 'b5'); p.hl(x + 2, O + 25, 2, 'b5'); p.px(x + 4, O + 24, 'b6'); }
});
pxLabel('b:dock', 10, 3, 16);

/* =========================== 하늘 우편 열기구장 =========================== */
pxDef('b:balloon', 66, 40, 31, 37, p => {
  const X = 31, Y = 37;
  // 계류 말뚝
  for (const x of [X - 26, X + 25]) { p.rect(x - 1, Y - 5, 3, 5, 'w1'); p.vl(x - 1, Y - 5, 5, 'w2'); p.hl(x - 2, Y - 3, 5, 's3'); }
  // 기둥 · 가새
  for (const x of [X - 18, X - 7, X + 6, X + 17]) { p.rect(x - 1, Y - 17, 3, 17, 'w2'); p.vl(x - 1, Y - 17, 17, 'w3'); p.vl(x + 1, Y - 17, 17, 'w1'); }
  for (const [a, b] of [[X - 17, X - 8], [X + 7, X + 16]]) { p.line(a, Y - 3, b, Y - 14, 'w1'); p.line(b, Y - 3, a, Y - 14, 'w1'); }
  // 데크 윗면 + 앞면
  for (let y = Y - 23; y <= Y - 20; y++) for (let x = X - 21; x <= X + 20; x++) p.px(x, y, (x - X + 40) % 6 === 0 ? 'w2' : y === Y - 23 ? 'w5' : 'w4');
  p.hl(X - 21, Y - 19, 42, 'w3'); p.hl(X - 21, Y - 18, 42, 'w2'); p.hl(X - 21, Y - 17, 42, 'w1');
  // 난간 (가운데 입구)
  for (const [a, b] of [[X - 21, X - 7], [X + 6, X + 20]]) { p.hl(a, Y - 28, b - a + 1, 'w3'); p.hl(a, Y - 27, b - a + 1, 'w1'); for (let x = a; x <= b; x += 3) p.vl(x, Y - 26, 3, 'w2'); }
  // 계단 (오른쪽)
  p.line(X + 21, Y - 19, X + 32, Y - 1, 'w1');
  for (let i = 0; i < 6; i++) { const sx = X + 21 + i * 2, sy = Y - 19 + i * 3; p.hl(sx, sy, 4, 'w4'); p.hl(sx, sy + 1, 4, 'w2'); }
  p.line(X + 22, Y - 17, X + 33, Y + 1, 'w0');
  // 우편 자루 · 상자 · 깃발
  ab_sack(p, X - 13, Y - 21); ab_sack(p, X - 9, Y - 20); ab_crate(p, X + 12, Y - 20);
  p.vl(X - 20, Y - 35, 13, 's1'); p.map(['rrrrr', 'RRR..', 'R....'], { r: 'r3', R: 'r2' }, X - 19, Y - 35); p.px(X - 20, Y - 36, 'y3');
  // 이름판
  ab_plate(p, X, Y - 10, 18, 5);
  p.outline('o');
  ab_shadow(p, X, Y, 26, 3);
});
pxLabel('b:balloon', 31, 37 - 10, 18);

/* 열기구 (따로 출렁임). 기준점 = 바구니 바닥 */
pxDef('b:balloon:bal', 40, 52, 20, 50, p => {
  const X = 20, Y = 50, cx = X - .5;
  // 밧줄
  for (const [a, b] of [[X - 5, X - 8], [X - 2, X - 4], [X + 1, X + 3], [X + 4, X + 7]]) p.line(a, Y - 6, b, Y - 16, 'w1');
  // 바구니
  for (let y = Y - 5; y < Y; y++) for (let x = X - 4; x <= X + 3; x++) p.px(x, y, (x + y) % 2 ? 'd4' : 'd3');
  p.vl(X - 4, Y - 5, 5, 'd5'); p.vl(X + 3, Y - 5, 5, 'd2'); p.hl(X - 5, Y - 6, 10, 'w3'); p.hl(X - 4, Y - 1, 8, 'w1');
  p.rect(X - 3, Y - 9, 3, 3, 'y6'); p.px(X - 2, Y - 8, 'r3'); p.rect(X + 1, Y - 8, 2, 2, 'd4');
  p.rect(X - 1, Y - 11, 2, 2, 's1'); p.px(X - 1, Y - 12, 'y4');
  // 풍선 (세로 줄무늬 · 공 모양 명암)
  const RAMP = { r: ['r1', 'r2', 'r3', 'r4'], y: ['y2', 'y3', 'y4', 'y5'], b: ['c1', 'c2', 'c3', 'c4'], w: ['d4', 'd5', 'd6', 'y6'], g: ['g2', 'g3', 'g4', 'g5'], p: ['p1', 'p2', 'p3', 'p4'] };
  const order = ['r', 'y', 'b', 'w', 'g', 'p', 'r', 'y'];
  const hwAt = y => { const yy = y + .5; if (yy <= Y - 32) { const d = (yy - (Y - 32.5)) / 16.5; return Math.max(0, Math.sqrt(Math.max(0, 1 - d * d)) * 17); } const t = (yy - (Y - 32.5)) / 16; return 7 + 10 * Math.pow(1 - t, 1.2); };
  for (let y = Y - 49; y <= Y - 17; y++) {
    const hw = hwAt(y); if (hw < .5) continue;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const u = (x + .5 - cx) / hw; if (Math.abs(u) > 1) continue;
      const g = Math.min(7, Math.floor((Math.asin(u) / Math.PI + .5) * 8)), gl = Math.min(7, Math.floor((Math.asin(Math.max(-1, (x - .5 - cx) / hw)) / Math.PI + .5) * 8));
      let L = 2; if (u < -.55) L = 3; else if (u > .72) L = 0; else if (u > .38) L = 1;
      if (y < Y - 44 && u < .2) L = Math.min(3, L + 1);
      if (y > Y - 22) L = Math.max(0, L - 1);
      if (g !== gl && L > 0) L--;
      p.px(x, y, RAMP[order[g]][L]);
    }
  }
  // 흰 띠
  for (const y of [Y - 29]) for (let x = Math.floor(cx - hwAt(y)); x <= cx + hwAt(y); x++) { const u = (x + .5 - cx) / hwAt(y); if (Math.abs(u) <= 1) p.px(x, y, u > .55 ? 'd5' : 'y6'); }
  // 편지 문양
  p.rect(X - 5, Y - 40, 10, 7, 'r2'); p.rect(X - 4, Y - 39, 8, 5, 'y6'); p.hl(X - 4, Y - 35, 8, 'd5');
  p.line(X - 4, Y - 39, X - 1, Y - 36, 'r2'); p.line(X + 3, Y - 39, X, Y - 36, 'r2'); p.rect(X - 1, Y - 36, 2, 2, 'r3');
  // 아래 고리
  p.hl(X - 8, Y - 17, 16, 'w3'); p.hl(X - 8, Y - 16, 16, 'w1'); p.px(X - 8, Y - 17, 'w4');
  p.outline('o');
});

/* =========================== 가로등 =========================== */
for (const on of [0, 1]) pxDef('b:lamp' + (on ? ':on' : ''), 12, 34, 6, 32, p => {
  const X = 6, Y = 32;
  p.rect(X - 3, Y - 3, 6, 3, 's1'); p.hl(X - 3, Y - 3, 6, 's2'); p.px(X - 3, Y - 3, 's3');
  p.rect(X - 1, Y - 21, 2, 18, 's1'); p.vl(X - 1, Y - 21, 18, 's3');
  p.hl(X - 2, Y - 12, 4, 's2'); p.hl(X - 2, Y - 22, 4, 's1'); p.hl(X - 3, Y - 23, 6, 's2');
  // 등
  const G = on ? ['y4', 'y5', 'y6'] : ['s4', 's5', 's6'];
  p.rect(X - 2, Y - 28, 4, 5, G[1]); p.vl(X - 2, Y - 28, 5, G[2]); p.vl(X + 1, Y - 28, 5, G[0]);
  p.vl(X - 3, Y - 28, 5, 's1'); p.vl(X + 2, Y - 28, 5, 's1');
  if (!on) { p.px(X - 1, Y - 25, 'y3'); p.px(X, Y - 25, 'y2'); } else { p.px(X - 1, Y - 26, 'W'); p.px(X, Y - 25, 'y6'); }
  p.hl(X - 4, Y - 29, 8, 's1'); p.hl(X - 3, Y - 30, 6, 's2'); p.hl(X - 2, Y - 31, 4, 's1'); p.hl(X - 1, Y - 32, 2, 's2');
  p.outline('o');
  if (on) { ab_glow(p, X - 4, Y - 29, 8, 7); }
  ab_shadow(p, X, Y, 4, 1.5);
});

/* =========================== 공사 비계 =========================== */
pxDef('b:scaffold', 72, 60, 36, 56, p => {
  const X = 36, Y = 56;
  for (const x of [X - 29, X - 1, X + 26]) { p.rect(x, Y - 47, 3, 47, 'w3'); p.vl(x, Y - 47, 47, 'w4'); p.vl(x + 2, Y - 47, 47, 'w2'); p.hl(x, Y - 47, 3, 'w5'); }
  p.line(X - 26, Y - 16, X - 2, Y - 30, 'w2'); p.line(X - 26, Y - 15, X - 2, Y - 29, 'w1');
  p.line(X + 2, Y - 31, X + 25, Y - 45, 'w2'); p.line(X + 2, Y - 30, X + 25, Y - 44, 'w1');
  for (const py of [Y - 15, Y - 30, Y - 45]) {
    p.hl(X - 32, py, 64, 'w5'); p.hl(X - 32, py + 1, 64, 'w4'); p.hl(X - 32, py + 2, 64, 'w2');
    for (let x = X - 30; x < X + 31; x += 9) p.px(x + ((p.rnd() * 4) | 0), py + 1, 'w3');
    for (const x of [X - 28, X, X + 27]) p.px(x, py + 1, 's2');
  }
  // 사다리
  p.line(X + 13, Y - 1, X + 17, Y - 31, 'w3'); p.line(X + 18, Y - 1, X + 22, Y - 31, 'w3');
  for (let y = Y - 4; y > Y - 31; y -= 3) { const t = (Y - y) / 30; p.hl(Math.round(X + 14 + t * 4), y, 4, 'w2'); }
  // 벽돌 더미 · 양동이 · 고깔
  const bx = X - 18;
  for (const [dx, dy] of [[-4, -2], [0, -2], [4, -2], [-2, -4], [2, -4], [0, -6]]) { p.hl(bx + dx - 2, Y + dy, 4, 'r2'); p.hl(bx + dx - 2, Y + dy - 1, 4, 'r3'); p.px(bx + dx + 1, Y + dy, 'r1'); }
  const mx = X - 9; p.hl(mx - 3, Y - 6, 7, 's4'); p.hl(mx - 2, Y - 6, 5, 's5'); p.rect(mx - 3, Y - 5, 7, 4, 's3'); p.vl(mx + 3, Y - 5, 4, 's2'); p.hl(mx - 2, Y - 1, 5, 's2');
  p.line(mx, Y - 6, mx + 3, Y - 10, 'w2');
  const cx = X + 31;
  p.px(cx, Y - 9, 'r4'); p.hl(cx - 1, Y - 8, 2, 'r3'); p.hl(cx - 1, Y - 7, 3, 'y6'); p.hl(cx - 1, Y - 6, 3, 'r3'); p.hl(cx - 2, Y - 5, 4, 'r3'); p.hl(cx - 2, Y - 4, 4, 'y6'); p.hl(cx - 2, Y - 3, 5, 'r2'); p.hl(cx - 3, Y - 2, 7, 's1'); p.px(cx + 1, Y - 6, 'r2'); p.px(cx + 1, Y - 3, 'r1');
  p.outline('o');
  ab_shadow(p, X, Y, 32, 3);
});

/* =========================== 빈 건설 부지 =========================== */
pxDef('b:site', 40, 28, 20, 24, p => {
  const X = 20, Y = 24;
  const C = [[X - 15, Y - 4], [X + 14, Y - 4], [X + 17, Y + 2], [X - 18, Y + 2]];
  for (const [x, y] of C) { p.vl(x, y - 4, 5, 'w2'); p.px(x, y - 4, 'r3'); p.px(x, y - 3, 'y6'); }
  p.vl(X - 1, Y - 15, 15, 'w3'); p.vl(X, Y - 15, 15, 'w1');
  ab_plate(p, X, Y - 18, 30, 7);
  p.outline('o');
  ab_shadow(p, X, Y, 4, 1.5);
  // 흙 표시 · 점선 (외곽선 없음)
  for (let i = 0; i < 18; i++) { const x = X - 14 + ((p.rnd() * 29) | 0), y = Y - 3 + ((p.rnd() * 5) | 0); if (!p.get(x, y)) p.px(x, y, p.rnd() < .5 ? 'd4' : 'g2'); }
  for (let e = 0; e < 4; e++) {
    const a = C[e], b = C[(e + 1) % 4], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    for (let i = 1; i < n; i++) { if (i % 4 >= 2) continue; const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n); if (!p.get(x, y) || p.is(x, y, 'd4') || p.is(x, y, 'g2')) p.px(x, y, 'd2'); }
  }
});
pxLabel('b:site', 20, 24 - 18, 30);

/* =========================== 화살표 이정표 =========================== */
pxDef('b:signpost', 28, 28, 8, 25, p => {
  const X = 8, Y = 25;
  p.rect(X - 1, Y - 23, 3, 23, 'w2'); p.vl(X - 1, Y - 23, 23, 'w3'); p.vl(X + 1, Y - 23, 23, 'w1'); p.hl(X - 1, Y - 24, 3, 'w4');
  // 화살표 판
  const x0 = X - 6, x1 = X + 14, y0 = Y - 20;
  for (let j = 0; j < 7; j++) {
    const tip = 3 - Math.abs(j - 3);
    for (let x = x0; x <= x1 + tip; x++) {
      let c = j === 0 ? 'w5' : j === 6 ? 'w2' : j === 5 ? 'w3' : 'w4';
      if (x === x0) c = j === 6 ? 'w2' : 'w5'; if (x === x1 + tip && j > 0) c = j >= 3 ? 'w2' : 'w3';
      p.px(x, y0 + j, c);
    }
  }
  p.px(X, y0 + 3, 'w1'); p.px(x0 + 2, y0 + 2, 'w3'); p.px(x1 - 3, y0 + 4, 'w3');
  p.px(X - 3, Y - 1, 's3'); p.px(X + 3, Y - 1, 's4'); p.px(X + 2, Y - 2, 'g3'); p.px(X - 2, Y - 2, 'g4'); p.px(X - 3, Y - 2, 'g3');
  p.outline('o');
  ab_shadow(p, X, Y, 4, 1.5);
});
pxLabel('b:signpost', 8 + 5, 25 - 17, 18);
