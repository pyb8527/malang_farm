/* ===================================================================
   픽셀 아트 코어 (v6 "도트 마을")
   - 아트 해상도: 타일 1칸 = 16px. 월드 단위(TS=48)와의 배율 PXU=3
   - 스프라이트는 pxDef로 등록하고 pxS(name)으로 꺼냄 (blit 호환 {c,w,h,ax,ay})
   =================================================================== */
const PXU = 3;

/* 팔레트: 램프(어두움→밝음). 그림자는 보라/파랑 쪽, 하이라이트는 노랑 쪽으로 색상 이동 */
const PAL = {
  o: '#2B1D24',            // 외곽선 (따뜻한 검정)
  o2: '#45303A',           // 부드러운 외곽선
  // 풀 · 잎
  g0: '#1F3A33', g1: '#2C5A3D', g2: '#3F7D42', g3: '#5E9E48', g4: '#86BF52', g5: '#B4DB6A', g6: '#DDF09A',
  // 흙 · 밭
  d0: '#3A2427', d1: '#5A3730', d2: '#7D5139', d3: '#A36F48', d4: '#C6955E', d5: '#E2BC82', d6: '#F3DCA8',
  // 나무(목재)
  w0: '#3D2326', w1: '#5E3530', w2: '#87503A', w3: '#AE7048', w4: '#D19A62', w5: '#EBC28A',
  // 돌 · 회색
  s0: '#262634', s1: '#3D3F52', s2: '#5B5F75', s3: '#7F8599', s4: '#A8AEBE', s5: '#D2D6DE', s6: '#F2F3F5',
  // 물
  b0: '#1B2C4A', b1: '#22467A', b2: '#2C6AA6', b3: '#3E93C8', b4: '#69BEE0', b5: '#A8E4F2', b6: '#E4FAFF',
  // 빨강
  r0: '#4A1828', r1: '#7A2333', r2: '#AE3436', r3: '#D9533F', r4: '#F2805A', r5: '#FFB28C',
  // 주황 · 노랑
  y0: '#6E3A1E', y1: '#A65A22', y2: '#D9862C', y3: '#F2B33D', y4: '#FAD867', y5: '#FFF1A8', y6: '#FFFBE0',
  // 분홍
  p0: '#5C2340', p1: '#8E3A62', p2: '#C25A88', p3: '#EB86AA', p4: '#FFB8CC', p5: '#FFE0E8',
  // 보라
  v0: '#2A2048', v1: '#463774', v2: '#6852A6', v3: '#9079CF', v4: '#BBA6EE', v5: '#E2D8FF',
  // 파랑(채도)
  c0: '#1E2A5C', c1: '#2E4594', c2: '#4268C9', c3: '#6B95EA', c4: '#A2C2F7', c5: '#D6E6FF',
  // 청록
  t0: '#123B3E', t1: '#1D5E5A', t2: '#2E8A7C', t3: '#4FB59A', t4: '#86DABA', t5: '#C2F2DC',
  // 피부
  k0: '#5E3427', k1: '#8E5338', k2: '#C27C55', k3: '#E8A97C', k4: '#F7CFA6', k5: '#FFE6CC',
  W: '#FFFFFF', K: '#000000',
};

/* 색 → RGBA 32비트 (리틀엔디언 ABGR) */
const _pxCol = {};
function pxC(c) {
  if (c == null || c === '' || c === '.' || c === ' ') return 0;
  if (typeof c === 'number') return c;
  if (_pxCol[c] !== undefined) return _pxCol[c];
  let h = PAL[c] || c, a = 255;
  if (h[0] !== '#') throw new Error('pxC: 알 수 없는 색 ' + c);
  if (h.length === 9) a = parseInt(h.slice(7, 9), 16);
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  return (_pxCol[c] = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0);
}

/* 픽셀 페인터: 정수 좌표, 안티앨리어싱 없음 */
function pxPainter(w, h, seed) {
  const B = new Uint32Array(w * h);
  let sd = (seed || 7) >>> 0 || 7;
  const P = {
    w, h, B,
    rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; },
    px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; const v = pxC(c); if (v) B[y * w + x] = v; },
    clear(x, y) { if (x >= 0 && y >= 0 && x < w && y < h) B[y * w + x] = 0; },
    get(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : B[y * w + x]; },
    is(x, y, c) { return P.get(x, y) === pxC(c); },
    rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(x + i, y + j, c); },
    frame(x, y, rw, rh, c) { P.hl(x, y, rw, c); P.hl(x, y + rh - 1, rw, c); P.vl(x, y, rh, c); P.vl(x + rw - 1, y, rh, c); },
    hl(x, y, n, c) { for (let i = 0; i < n; i++) P.px(x + i, y, c); },
    vl(x, y, n, c) { for (let i = 0; i < n; i++) P.px(x, y + i, c); },
    line(x0, y0, x1, y1, c) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { P.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } },
    /* 채운 타원: 중심 cx,cy (0.5 단위 가능), 반지름 rx,ry */
    oval(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) P.px(x, y, c); } },
    disc(cx, cy, r, c) { P.oval(cx, cy, r, r, c); },
    /* 바둑판 디더: pat 0/1 */
    dith(x, y, rw, rh, c, pat) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) if (((x + i + y + j) & 1) === (pat || 0)) P.px(x + i, y + j, c); },
    /* 문자 그림: rows 배열, legend {문자:색}. '.'과 ' '은 투명 */
    map(rows, legend, ox, oy) { ox = ox || 0; oy = oy || 0; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.' || ch === ' ') continue; const c = legend && legend[ch] !== undefined ? legend[ch] : ch; P.px(ox + i, oy + j, c); } }); },
    /* 조건부 칠: 해당 색인 픽셀만 바꿈 */
    swap(a, b) { const A = pxC(a), Bc = pxC(b); for (let i = 0; i < B.length; i++) if (B[i] === A) B[i] = Bc; },
    /* 좌우 대칭: 왼쪽 절반을 오른쪽에 복사 */
    symX() { for (let y = 0; y < h; y++) for (let x = 0; x < (w >> 1); x++) B[y * w + (w - 1 - x)] = B[y * w + x]; },
    /* 바깥 외곽선: 불투명 픽셀에 4방향으로 닿은 투명 픽셀을 c로 */
    outline(c, diag) { const v = pxC(c || 'o'), m = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (B[y * w + x]) continue; const n = P.get(x - 1, y) || P.get(x + 1, y) || P.get(x, y - 1) || P.get(x, y + 1) || (diag && (P.get(x - 1, y - 1) || P.get(x + 1, y - 1) || P.get(x - 1, y + 1) || P.get(x + 1, y + 1))); if (n) m.push(y * w + x); } for (const i of m) B[i] = v; },
    /* 바닥 그림자 타원(반투명) */
    shadow(cx, cy, rx, ry, a) { const v = pxC('#1A1420' + Math.round((a || .28) * 255).toString(16).padStart(2, '0')); for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1 && x >= 0 && y >= 0 && x < w && y < h && !B[y * w + x]) B[y * w + x] = v; } },
  };
  return P;
}

/* 페인터 → 캔버스 */
function pxCanvas(P) {
  const c = document.createElement('canvas'); c.width = P.w; c.height = P.h;
  const g = c.getContext('2d'); const im = g.createImageData(P.w, P.h);
  new Uint32Array(im.data.buffer).set(P.B); g.putImageData(im, 0, 0); return c;
}

/* 등록 · 조회 */
const PXDEF = {}, PXCACHE = {};
function pxDef(name, w, h, ax, ay, fn, seed) { PXDEF[name] = { w, h, ax, ay, fn, seed }; delete PXCACHE[name]; }
function pxHas(name) { return !!PXDEF[name]; }
function pxS(name) {
  if (PXCACHE[name]) return PXCACHE[name];
  const d = PXDEF[name]; if (!d) return null;
  const P = pxPainter(d.w, d.h, d.seed || (name.length * 131 + name.charCodeAt(0)));
  d.fn(P);
  const c = pxCanvas(P);
  return (PXCACHE[name] = { c, w: d.w * PXU, h: d.h * PXU, ax: d.ax * PXU, ay: d.ay * PXU, pw: d.w, ph: d.h, pax: d.ax, pay: d.ay, px: 1, get label() { return PXDEF[name].label; } });
}
/* 아무 ctx에 월드 좌표로 그리기 (flip: -1이면 좌우 반전) */
function pxDraw(g, name, x, y, flip, sc) {
  const s = typeof name === 'string' ? pxS(name) : name; if (!s) return false;
  sc = sc || 1; const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  if (flip === -1) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(s.c, -s.ax * sc, -s.ay * sc, s.w * sc, s.h * sc); g.restore(); }
  else g.drawImage(s.c, x - s.ax * sc, y - s.ay * sc, s.w * sc, s.h * sc);
  g.imageSmoothingEnabled = sm; return true;
}
/* 이름판 위치 지정: 스프라이트 좌상단 기준 아트 픽셀 좌표(판의 가운데), 판 너비 w. 글자는 엔진이 화면 해상도로 씀 */
function pxLabel(name, x, y, w) { if (PXDEF[name]) PXDEF[name].label = { x, y, w: w || 0 }; }
