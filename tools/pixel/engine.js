/* ===================================================================
   v6 픽셀 엔진: 월드를 저해상도 버퍼(타일=16px)에 그린 뒤 정수배 확대
   - 기존 draw()의 월드 그리기 코드는 그대로 두고 ctx를 버퍼로 바꿔 끼움
   - 글자는 버퍼 대신 화면 해상도로 다시 씀 (픽셀 폰트)
   - 스프라이트가 없는 대상은 기존 벡터 그림으로 대체
   =================================================================== */
let PXCV = null, PXCTX = null, SCTX = null, PXK = 4, PXDX = 0, PXDY = 0, PXBW = 0, PXBH = 0, PXON = false;
const PXTXT = [];
const PXFONT = "'Galmuri11','Galmuri9','Jua',sans-serif";

function pxBegin() {
  /* 확대 배율: 아트 픽셀 1개 = 화면 기기 픽셀 PXK개 (정수) */
  if (cam._zs !== cam.z) cam._zc = cam._zs ? (cam._zc || cam.z) * (cam.z / cam._zs) : cam.z;
  const lo = Math.max(2, Math.ceil(DPR * 3 * .4)), hi = Math.max(lo + 1, Math.round(DPR * 3 * 2.4));
  cam._zc = Math.max(lo / (3 * DPR), Math.min(hi / (3 * DPR), cam._zc));
  PXK = Math.max(lo, Math.min(hi, Math.round(DPR * 3 * cam._zc)));
  cam.z = cam._zs = PXK / (3 * DPR);
  clampCam();
  const bw = Math.ceil(cv.width / PXK) + 3, bh = Math.ceil(cv.height / PXK) + 3;
  if (!PXCV) { PXCV = document.createElement('canvas'); PXCTX = PXCV.getContext('2d'); pxHookText(PXCTX); }
  if (PXCV.width !== bw || PXCV.height !== bh) { PXCV.width = bw; PXCV.height = bh; }
  PXBW = bw; PXBH = bh;
  const ox = cv.width / (2 * PXK) - cam.x * TS / PXU, oy = cv.height / (2 * PXK) - cam.y * TS / PXU;
  const oi = Math.floor(ox), oj = Math.floor(oy);
  PXDX = (ox - oi) * PXK; PXDY = (oy - oj) * PXK;
  SCTX = ctx; ctx = PXCTX; PXON = true; PXTXT.length = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = GRASS_BG(); ctx.fillRect(0, 0, bw, bh);
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1 / PXU, 0, 0, 1 / PXU, oi + 1, oj + 1);
}
function pxEnd() {
  ctx = SCTX; PXON = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(PXCV, 0, 0, PXBW, PXBH, PXDX - PXK, PXDY - PXK, PXBW * PXK, PXBH * PXK);
  /* 월드 글자: 화면 해상도로 다시 쓰기 */
  const k = PXK;
  for (const q of PXTXT) {
    const [txt, x, y, m, font, fill, align, base, alpha, stroke, sw, ss, mw] = q;
    ctx.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, (m.e - 1) * k + PXDX, (m.f - 1) * k + PXDY);
    const mm = /(\d+(?:\.\d+)?)px/.exec(font), fsz = mm ? +mm[1] : 12;
    const css = fsz * Math.hypot(m.a, m.b) * k / DPR, min = innerWidth < 700 ? 11 : 10.5;
    const f = css < min ? min / css : 1;
    const bold = /bold|[6-9]00/.test(font) ? 'bold ' : '';
    ctx.font = `${bold}${fsz}px ${PXFONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.globalAlpha = alpha;
    ctx.save(); ctx.translate(x, y); ctx.scale(f, f);
    if (mw && !stroke) {
      /* 이름판 글자: 읽을 수 있는 크기로 쓰고, 판보다 길면 판을 글자 폭만큼 넓혀 그림 */
      const tw = ctx.measureText(txt).width;
      if (tw * f > mw + 1) {
        const w = Math.ceil(tw + 4), h = Math.ceil(fsz + 3), x0 = align === 'center' ? -w / 2 : align === 'right' ? -w : 0, y0 = -h / 2;
        ctx.fillStyle = '#3B2318'; ctx.fillRect(x0 - 1, y0 - 1, w + 2, h + 2);
        ctx.fillStyle = '#C98F55'; ctx.fillRect(x0, y0, w, h);
        ctx.fillStyle = '#E2B47A'; ctx.fillRect(x0, y0, w, 1);
        ctx.fillStyle = '#9C6A3A'; ctx.fillRect(x0, y0 + h - 1, w, 1);
      }
      ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore(); continue;
    }
    if (stroke) { ctx.strokeStyle = ss; ctx.lineWidth = sw; ctx.lineJoin = 'round'; ctx.strokeText(txt, 0, 0); }
    else { ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); }
    ctx.restore();
  }
  ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
}
function pxHookText(g) {
  g.fillText = function (t, x, y, mw) { PXTXT.push([String(t), x, y, this.getTransform(), this.font, this.fillStyle, this.textAlign, this.textBaseline, this.globalAlpha, 0, 0, 0, mw]); };
  g.strokeText = function (t, x, y) { PXTXT.push([String(t), x, y, this.getTransform(), this.font, null, this.textAlign, this.textBaseline, this.globalAlpha, 1, this.lineWidth, this.strokeStyle]); };
}
/* 화면 좌표 변환도 정수 배율과 일치 */
/* 스프라이트를 현재 원점에 픽셀 단위로 정확히 그림 (버퍼 위) */
function pxAt(g, s, flip, dx, dy) {
  if (typeof s === 'string') s = pxS(s); if (!s) return false;
  if (g === PXCTX) {
    const m = g.getTransform(); const ox = Math.round(m.e + (dx || 0)), oy = Math.round(m.f + (dy || 0));
    g.save(); g.setTransform(flip === -1 ? -1 : 1, 0, 0, 1, ox, oy); g.drawImage(s.c, -s.pax, -s.pay); g.restore();
    if (s.label && s.text) pxLabelText(g, s, flip);
  } else {
    pxDraw(g, s, (dx || 0) * PXU, (dy || 0) * PXU, flip);
  }
  return true;
}
/* 이름판 글자 (버퍼 좌표계에서 큐에 넣음 → 화면에서 씀) */
function pxLabelText(g, s, flip) {
  const L = s.label, m = g.getTransform();
  g.save(); g.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f));
  g.font = '5px Galmuri9'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3B2318'; g.globalAlpha = 1;
  g.fillText(s.text, (flip === -1 ? -1 : 1) * (L.x - s.pax), L.y - s.pay + .5, Math.max(8, (L.w || 24) - 3));
  g.restore();
}
function pxText(name, txt) { if (PXDEF[name]) { const s = pxS(name); s.text = txt; } }

/* blit / blit2: 픽셀 스프라이트면 픽셀 경로로 */
const _blit0 = blit;
blit = (s, x, y, sc = 1) => { if (s && s.px && ctx === PXCTX) { ctx.save(); ctx.translate(x, y); pxAt(ctx, s); ctx.restore(); return; } if (s && s.px) { pxDraw(ctx, s, x, y, 1, sc); return; } _blit0(s, x, y, sc); };

/* ---------- 계절 · 잔디 ---------- */
const SEAS_K = ['sp', 'su', 'au', 'wi'];
const seasK = () => SEAS_K[typeof season === 'function' ? season() : 1] || 'su';
const GRASS = { sp: ['#3E7A43', '#5A9C4C', '#7DBA56', '#A6D36A'], su: ['#2F6B3C', '#4C8C42', '#6CAA4A', '#93C85A'], au: ['#6B5A2E', '#8F7A38', '#B29A46', '#CDB65E'], wi: ['#9DB0C6', '#C3D1E0', '#DFE8F2', '#F7FAFD'] };
const GRASS_BG = () => GRASS[seasK()][2];

/* ---------- 바닥: 픽셀 단위 생성 ---------- */
let GROUNDS = {};
function pxGround(sk) {
  if (GROUNDS[sk]) return GROUNDS[sk];
  const T = 16, W = WW * T, H = WH * T, B = new Uint32Array(W * H);
  let sd = 91; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const C = c => pxC(c);
  const gr = GRASS[sk].map(C), win = sk === 'wi';
  const dirt = win ? ['#8E8A88', '#A9A39E', '#C2BBB4', '#D8D2CA'].map(C) : ['d2', 'd3', 'd4', 'd5'].map(C);
  const water = win ? ['#2C5E8E', '#3E7FAF', '#6AA9CF', '#A6D7EA', '#E8F6FB'].map(C) : ['b1', 'b2', 'b3', 'b4', 'b5'].map(C);
  const bank = win ? ['#7A7F8C', '#9AA0AC'].map(C) : ['d1', 'd2'].map(C);
  /* 세그먼트 격자 색인 */
  const segIdx = (lines, reach) => { const G2 = new Map(); lines.forEach((pl, li) => { for (let i = 1; i < pl.length; i++) { const [x1, y1] = pl[i - 1], [x2, y2] = pl[i]; const s = [x1, y1, x2, y2]; for (let ty = Math.floor(Math.min(y1, y2) - reach); ty <= Math.ceil(Math.max(y1, y2) + reach); ty++)for (let tx = Math.floor(Math.min(x1, x2) - reach); tx <= Math.ceil(Math.max(x1, x2) + reach); tx++) { const k = ty * 1000 + tx; if (!G2.has(k)) G2.set(k, []); G2.get(k).push(s); } } }); return G2; };
  const dmin = (G2, x, y) => { const L = G2.get(Math.floor(y) * 1000 + Math.floor(x)); if (!L) return 9; let d = 9; for (const s of L) d = Math.min(d, distSeg(x, y, s[0], s[1], s[2], s[3])); return d; };
  /* 강은 원래처럼 부드럽게: 곡선을 잘게 나눔 */
  const rivS = []; for (let i = 0; i < RIVER.length - 1; i++) { const p0 = RIVER[Math.max(0, i - 1)], p1 = RIVER[i], p2 = RIVER[i + 1], p3 = RIVER[Math.min(RIVER.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t; const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); rivS.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } } rivS.push(RIVER[RIVER.length - 1]);
  const GR = segIdx([rivS], 1.2), GP = segIdx(PATHS, 1);
  const VR = [[22.6, 12.5], [24, 12.05], [26, 11.95], [30, 12.3], [34, 11.95], [38, 12.2], [41.2, 12.35]];
  const SIDE = [[[30, 12.3], [31.2, 9.8], [31.6, 8.4]], [[34, 11.95], [36, 10], [36.4, 9.1]], [[29.8, 12.4], [29.4, 14.8]], [[26, 11.95], [28.3, 10.9]]];
  const GV = segIdx([VR], 1), GS2 = segIdx(SIDE, 1);
  /* 값 노이즈 */
  let sd2 = 4243; const r2 = () => (sd2 = (sd2 * 16807) % 2147483647) / 2147483647; let lr = r;
  const lat = new Map(); const L = (i, j, o) => { const k = (i * 7919 + j * 104729 + o * 31) | 0; let v = lat.get(k); if (v === undefined) { v = lr(); lat.set(k, v); } return v; };
  const vn = (x, y, o) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = L(i, j, o), b = L(i + 1, j, o), c = L(i, j + 1, o), d = L(i + 1, j + 1, o); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const POND = P.POND, cob = ['#A89D88', '#BDB29C', '#D0C6B0', '#E2DAC6', '#6E6656'].map(C);
  /* 바닷가 (v9): 해안선은 행마다 미리 계산. 옛 폭(W0)까지 먼저 다 칠해서 기존 잔디 무늬가 그대로 나오게 */
  const W0 = typeof WW0 === 'number' ? Math.min(W, WW0 * T) : W, SEA = typeof coastW === 'function';
  const cWr = new Float32Array(H), cSr = new Float32Array(H);
  if (SEA) for (let py = 0; py < H; py++) { const y = (py + .5) / T; cWr[py] = coastW(y); cSr[py] = coastS(y); }
  const SEAC = (win ? ['#F4F8FB', '#A9CAD8', '#8AB2C8', '#6F9AB8', '#5A85A6', '#4A7292', '#3F6382'] : sk === 'au' ? ['#F4FCFF', '#92DCCF', '#66C4C6', '#48A6C4', '#3587B8', '#2D70A6', '#295C96'] : ['#F4FCFF', '#9BE5D4', '#6ED0CB', '#4DB3CC', '#3893C4', '#2D77B2', '#285FA0']).map(C);
  const SAND = (win ? ['#CFC9BE', '#DDD8CE', '#EBE7DF', '#C2BBB0', '#B1AA9F', '#A0988D', '#F7FAFD'] : ['#E2C48A', '#ECD39E', '#F5E2B6', '#D6B67C', '#CBA770', '#B8925E', '#FBF0D2']).map(C);
  const seaPx = (x, y, px, py, o, dp) => {
    const cw = cWr[py] + (vn(x / 1.6, y / 1.6, 7) - .5) * .55, cs = cSr[py] + (vn(x / 2.3, y / 2.3, 8) - .5) * .7, d = x - cw;
    if (d > 0) {
      /* 바다: 얕은 청록 → 깊은 파랑 (경계는 바둑판 디더) */
      const e = d + (hash(px, py * 5) - .5) * .06, TH = [.16, .6, 1.5, 2.9, 4.6, 6.6];
      let k = 0; while (k < TH.length && e > TH[k]) k++;
      if (k > 0 && k < TH.length && e - TH[k - 1] < .07 && ((px + py) & 1)) k--;
      B[o] = SEAC[Math.min(SEAC.length - 1, k)];
      return;
    }
    if (x <= cs) { if (x > cs - .12 && ((px + py) & 1)) B[o] = SAND[3]; return; }
    /* 모래: 물가 쪽은 젖은 모래 */
    if (d > -.13) { B[o] = SAND[5]; return; }
    if (d > -.5) { B[o] = (d > -.3 || ((px + py) & 1)) ? SAND[4] : SAND[3]; return; }
    if (dp < .64 && x < cs + .7 && hash(px, py) < 1 - (x - cs) / .7) { B[o] = dirt[3]; return; }
    const v2 = vn(x / 1.2, y / 1.2, 9) + (hash(px >> 1, py >> 1) - .5) * .12;
    B[o] = v2 < .36 ? SAND[0] : v2 < .66 ? SAND[1] : SAND[2];
    if (x < cs + .14 && ((px + py) & 1)) B[o] = SAND[3];
    if (win && vn(x / 2, y / 2, 10) > .62 && hash(px, py) < .85) B[o] = SAND[6];
    else if (hash(px * 7, py * 3) < .025) B[o] = SAND[3];
  };
  for (const [xa, xb] of [[0, W0], [W0, W]]) { if (xa > 0) lr = r2; for (let py = 0; py < H; py++) for (let px = xa; px < xb; px++) {
    const x = (px + .5) / T, y = (py + .5) / T, o = py * W + px;
    /* 잔디 바탕 */
    const v = .6 * vn(x / 4, y / 4, 1) + .4 * vn(x / 1.3, y / 1.3, 2) + (ZONE(x, y) === 'forest' ? -.12 : ZONE(x, y) === 'meadow' ? .06 : 0);
    const th1 = .38, th2 = .68, dth = (a, t) => Math.abs(a - t) < .025 ? ((px + py) & 1) : (a > t ? 1 : 0);
    let ti = 1 + dth(v, th1) + dth(v, th2); B[o] = gr[ti];
    /* 흙길 */
    const dp = dmin(GP, x, y);
    if (dp < .64) { const e = dp + (hash(px, py) - .5) * .05; B[o] = e < .36 ? dirt[3] : e < .52 ? dirt[2] : e < .6 ? dirt[1] : gr[0]; if (e < .52 && hash(px * 3, py * 7) < .012) { B[o] = dirt[0]; } }
    /* 돌 광장 */
    let inP = false, edgeP = false;
    if (typeof PLAZAS !== 'undefined') { for (const q of PLAZAS) { if (q.r) { const d = Math.hypot(x - q.cx, (y - q.cy) * 1.25); if (d < q.r) inP = true; else if (d < q.r + .07) edgeP = true; } else { if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) { inP = true; q.rim = Math.min(x - q.x0, q.x1 - x, y - q.y0, q.y1 - y) < .32; const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2 + .7, rr = Math.hypot(x - cx, (y - cy) * 1.4); q.ring = rr > 1.05 && rr < 1.35 ? 2 : 0; } else if (x > q.x0 - .07 && x < q.x1 + .07 && y > q.y0 - .07 && y < q.y1 + .1) edgeP = true; } } }
    else { const dv = dmin(GV, x, y), ds = dmin(GS2, x, y), pe = ((x - 29.7) / 2.6) ** 2 + ((y - 11.7) / 1.9) ** 2; inP = dv < .52 || ds < .35 || pe < 1; edgeP = !inP && (dv < .58 || ds < .41 || pe < 1.1); }
    if (inP) { const row = Math.floor(py / 5), off = (row & 1) * 4, col = Math.floor((px + off) / 8), lx = (px + off) % 8, ly = py % 5; const hv = hash(col, row); B[o] = lx === 0 || ly === 0 ? cob[0] : ly === 1 && lx < 6 ? cob[3] : ly === 4 ? cob[1] : hv < .5 ? cob[2] : cob[1]; const qq = typeof PLAZAS !== 'undefined' && PLAZAS.find(q => !q.r && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1); if (qq && (qq.rim || qq.ring)) { const ring = qq.ring === 2, cen = qq.ring === 1; B[o] = lx === 0 || ly === 0 ? cob[4] : ring || qq.rim ? (ly === 1 ? cob[2] : C('#978C78')) : B[o]; } if (win && ly > 0 && lx > 0 && hash(px, py) < .5) B[o] = C('#F2F6FA'); }
    else if (edgeP) B[o] = cob[4];
    /* 강 */
    const dr = dmin(GR, x, y);
    if (dr < .9) { const e = dr + (hash(px, py * 3) - .5) * .03; B[o] = e < .3 ? water[1] : e < .6 ? water[2] : e < .68 ? water[3] : e < .72 ? water[4] : e < .82 ? (py % 2 ? bank[0] : bank[1]) : e < .86 ? gr[0] : B[o]; if (e < .6 && hash(px >> 2, py) < .02) B[o] = water[3]; }
    /* 연못 */
    const pe2 = Math.sqrt(((x - POND.x) / 2.6) ** 2 + ((y - POND.y) / 1.7) ** 2);
    if (pe2 < 1.16) { const e = (pe2 - 1) * 1.7; B[o] = e < -1.0 ? water[1] : e < -.12 ? water[2] : e < -.05 ? water[3] : e < -.02 ? water[4] : e < .12 ? (hash(px >> 1, py >> 1) < .5 ? C('s4') : C('s3')) : e < .18 ? C('s2') : B[o]; }
    /* 모래사장 · 바다 */
    if (SEA && x > cSr[py] - .6) seaPx(x, y, px, py, o, dp);
  } }
  if (SEA && typeof pxSeaGround === 'function') pxSeaGround(B, W, H, T, sk, C, hash, cWr, cSr);
  /* 다리 (픽셀 판자) */
  const put = (px, py, c) => { if (px >= 0 && py >= 0 && px < W && py < H) B[py * W + px] = C(c); };
  for (const Bd of BRIDGES) {
    const cx = Math.round(Bd.x * T), cy = Math.round(Bd.y * T), L2 = Math.round(Bd.len * T), Wd = 20;
    if (Bd.dir === 'h') { for (let x = -L2 / 2; x < L2 / 2; x++)for (let y = -Wd / 2; y < Wd / 2; y++) { const pl = ((x + 400) % 5) === 4; put(cx + x, cy + y, pl ? 'w1' : y === -Wd / 2 ? 'w4' : y > Wd / 2 - 3 ? 'w2' : 'w3'); } for (let x = -L2 / 2; x < L2 / 2; x++) { put(cx + x, cy - Wd / 2 - 1, 'w1'); put(cx + x, cy + Wd / 2, 'w0'); put(cx + x, cy + Wd / 2 + 1, '#1A142060'); } }
    else { for (let y = -L2 / 2; y < L2 / 2; y++)for (let x = -Wd / 2; x < Wd / 2; x++) { const pl = ((y + 400) % 5) === 4; put(cx + x, cy + y, pl ? 'w1' : x === -Wd / 2 ? 'w4' : x > Wd / 2 - 3 ? 'w2' : 'w3'); } for (let y = -L2 / 2; y < L2 / 2; y++) { put(cx - Wd / 2 - 1, cy + y, 'w1'); put(cx + Wd / 2, cy + y, 'w0'); } }
  }
  /* 잔디 결: 작은 풀잎 자국과 밝은 점 */
  const okG = (px, py) => { const v2 = B[py * W + px]; return gr.includes(v2); };
  for (const [R, xa, xb] of [[r, 0, W0], [r2, W0, W]]) for (let i = 0; i < (xb - xa) * H / 90; i++) { const px = xa + 1 + (R() * (xb - xa - 3)) | 0, py = 1 + (R() * (H - 2)) | 0; if (!okG(px, py) || !okG(px + 2, py) || !okG(px + 1, py - 1)) continue; const dk = gr[Math.max(0, gr.indexOf(B[py * W + px]) - 1)]; B[py * W + px] = dk; B[py * W + px + 2] = dk; B[(py - 1) * W + px + 1] = dk; }
  for (const [R, xa, xb] of [[r, 0, W0], [r2, W0, W]]) for (let i = 0; i < (xb - xa) * H / 160; i++) { const px = xa + (R() * (xb - xa)) | 0, py = (R() * H) | 0; if (!okG(px, py)) continue; B[py * W + px] = gr[3]; }
  /* 캔버스로 */
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const im = g.createImageData(W, H); new Uint32Array(im.data.buffer).set(B); g.putImageData(im, 0, 0);
  /* 꽃 · 풀 · 돌 스탬프 (자연 팩이 있으면) */
  g.imageSmoothingEnabled = false;
  const stamp = (name, x, y) => { const s = pxS(name); if (s) g.drawImage(s.c, Math.round(x * T - s.pax), Math.round(y * T - s.pay)); };
  const WX0 = W0 / T;
  if (!win) {
    for (let i = 0; i < 420; i++) { const x = r() * WX0, y = r() * WH; if (!free(x, y) || riverD(x, y) < 1.2) continue; const q = r(); if (q < .55 && pxHas('tuft:0')) stamp('tuft:' + ((r() * 4) | 0), x, y); else if (pxHas('flower:0')) { const fc = (r() * 8) | 0; const n = 2 + (r() * 4) | 0; for (let k = 0; k < n; k++)stamp('flower:' + fc, x + (r() - .5) * 1.4, y + (r() - .5) * .8); } }
    for (let i = 0; i < 70; i++) { const x = r() * WX0, y = r() * WH; if (!free(x, y)) continue; if (pxHas('pebble:0')) stamp('pebble:' + ((r() * 2) | 0), x, y); }
  }
  /* 바닷가 초원: 꽃 · 풀 (따로 굴린 난수) + 모래 위 조개 · 바위 · 웅덩이 */
  if (W > W0) {
    if (!win) for (let i = 0; i < Math.round(420 * (W - W0) / W0); i++) { const x = WX0 + r2() * (WW - WX0), y = r2() * WH; if (!free(x, y)) continue; const q = r2(); if (q < .6 && pxHas('tuft:0')) stamp('tuft:' + ((r2() * 4) | 0), x, y); else if (pxHas('flower:0')) { const fc = [2, 3, 5, 6][(r2() * 4) | 0], n = 2 + (r2() * 3) | 0; for (let k = 0; k < n; k++) { const fx = x + (r2() - .5) * 1.4, fy = y + (r2() - .5) * .8; if (!inBeach(fx, fy)) stamp('flower:' + fc, fx, fy); } } }
    if (typeof pxSeaStamps === 'function') pxSeaStamps(g, stamp, sk, r2);
  }
  /* 강가 갈대 · 수련 */
  for (let i = 0; i < 160; i++) { const k = (r() * (rivS.length - 1)) | 0, a = rivS[k], b = rivS[k + 1], u = r(), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, sg = r() < .5 ? -1 : 1; if (BRIDGES.some(B2 => Math.hypot(B2.x - x, B2.y - y) < B2.len * .7)) continue; const q = r(); if (q < .35 && !win && pxHas('reed:0')) stamp('reed:' + ((r() * 2) | 0), x + nx * sg * .82, y + ny * sg * .82); else if (q < .55 && !win && pxHas('lily:0')) stamp('lily:' + ((r() * 2) | 0), x + nx * sg * (r() * .4), y + ny * sg * (r() * .4)); }
  return (GROUNDS[sk] = c);
}

/* ---------- 실시간 물결 반짝임 (픽셀) ---------- */
let PXGLINT = null;
function pxRiverFX(t) {
  if (!PXGLINT) { PXGLINT = []; let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 140; i++) { const k = (r() * (RIVER.length - 1)) | 0, a = RIVER[k], b = RIVER[k + 1], u = r(); PXGLINT.push([a[0] + (b[0] - a[0]) * u + (r() - .5) * .8, a[1] + (b[1] - a[1]) * u + (r() - .5) * .5, r() * 6]); } for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * .8; PXGLINT.push([P.POND.x + Math.cos(a) * 2.6 * d, P.POND.y + Math.sin(a) * 1.7 * d, r() * 6]); } }
  ctx.fillStyle = seasK() === 'wi' ? '#E8F6FB' : PAL.b5;
  for (const [x, y, ph] of PXGLINT) { const v = Math.sin(t * 1.6 + ph * 3); if (v < .55) continue; const w = v > .85 ? 3 : 2; ctx.fillRect(Math.round(x * 16) * PXU - (w >> 1) * PXU, Math.round(y * 16) * PXU, w * PXU, PXU); }
}

/* ---------- 밭 타일 ---------- */
function pxSoil(x, y, wet, locked) {
  /* x,y: 타일 좌상단(월드 단위) */
  const k = 'soil:' + (locked ? 'l' : wet ? 'w' : 'd');
  if (!PXDEF[k]) pxDef(k, 16, 16, 0, 0, p => {
    if (locked) { return; }
    const A = wet ? ['d0', 'd1', 'd2', 'd3'] : ['d1', 'd2', 'd3', 'd4'];
    p.rect(0, 0, 16, 16, A[2]);
    for (let j = 0; j < 4; j++) { const yy = j * 4 + 1; p.hl(1, yy, 14, A[3]); p.hl(1, yy + 2, 14, A[1]); }
    p.frame(0, 0, 16, 16, A[0]); p.hl(1, 1, 14, A[3]);
    if (wet) { p.px(4, 6, 'b3'); p.px(11, 10, 'b3'); }
  });
  ctx.save(); ctx.translate(x * TS, y * TS); pxAt(ctx, k); ctx.restore();
}

/* ---------- 대상별 그리기 교체 ---------- */
const PX_OLD = {};
function pxOverride(name, fn) { PX_OLD[name] = window[name]; window[name] = fn; }
function pxInstall() {
  /* 작물 */
  const dc = drawCrop;
  drawCrop = function (g, id, st, t, ...rest) {
    const n = 'crop:' + id + ':' + Math.max(0, Math.min(3, st | 0));
    if (pxHas(n)) { if (g === PXCTX) return pxAt(g, n); return pxDraw(g, n, 0, 0, 1, 1.2); }
    return dc.call(this, g, id, st, t, ...rest);
  };
  /* 로봇 */
  const dr = drawRobot;
  drawRobot = function (g, k, o = {}) {
    if (!pxHas('bot:' + k + ':i0')) return dr.call(this, g, k, o);
    const t = o.t || 0, busy = o.face === 'focus', mv = !!o.moving && !busy;
    let fr = 'i' + (((t * 1.6 + k.charCodeAt(0)) | 0) % 2);
    if (o.face === 'blink') fr = 'i1';
    if (busy) fr = 'k' + (((t * 4) | 0) % 2); else if (mv) fr = 'w' + (((t * 8) | 0) % 4);
    let n = 'bot:' + k + ':' + fr; if (!pxHas(n)) n = 'bot:' + k + ':i0';
    /* 착용 장비: 모자 · 손 도구 · 등 장비를 합친 프레임 (손에 짐을 들면 도구는 안 보임) */
    const eq = o.eq; let sc = 1.7;
    if (eq && typeof ac_botEqName === 'function') { const en = ac_botEqName(k, pxHas(n) ? n.split(':')[2] : 'i0', eq, !!o.hold); if (en) { n = en; if (eq.back === 'umbrella') sc = 1.5; } }
    if (g === PXCTX) {
            const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, m.e, m.f);
      pxAt(g, n, o.flip === -1 ? -1 : 1, 0, -Math.round((mv ? 0 : (o.bob || 0)) / 3) - Math.round((o.puff || 0) * 8));
      const hold = o.hold; if (hold && pxHas('hold:' + hold)) pxAt(g, 'hold:' + hold, 1, (o.flip === -1 ? -7 : 7), -12);
      g.restore(); return;
    }
    return pxDraw(g, n, 0, 0, o.flip === -1 ? -1 : 1, sc);
  };
  /* 사람 */
  const dp = drawPerson;
  drawPerson = function (g, o, p = {}) {
    const key = Object.keys(RES).find(k => RES[k] === o) || o.key;
    if (!key || !pxHas('ppl:' + key + ':i0')) return dp.call(this, g, o, p);
    const t = p.t || 0; let fr = 'i0';
    if (p.cheer) fr = 'c0'; else if (p.walk) fr = 'w' + (((t * 7) | 0) % 4);
    let n = 'ppl:' + key + ':' + fr; if (!pxHas(n)) n = 'ppl:' + key + ':i0';
    if (g === PXCTX) { const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, m.e, m.f); pxAt(g, n, p.flip === -1 ? -1 : 1, 0, -Math.round((p.bob || 0) / 3)); g.restore(); return; }
    return pxDraw(g, n, 0, 0, p.flip === -1 ? -1 : 1, 1.05);
  };
  /* 장식 */
  const dd = drawDeco;
  drawDeco = function (g, id, t) { const n = 'deco:' + id; if (pxHas(n)) return g === PXCTX ? pxAt(g, n) : pxDraw(g, n, 0, 0, 1, 1.15); return dd.call(this, g, id, t); };
  /* 가공품 · 물고기 아이콘 (UI 썸네일) */
  const dg = drawGood; drawGood = function (g, id) { if (pxHas('item:' + id)) return pxDraw(g, 'item:' + id, 0, 0, 1, 1.15); return dg.apply(this, arguments); };
  const df = drawFish; drawFish = function (g, id) { if (pxHas('item:' + id)) return pxDraw(g, 'item:' + id, 0, 0, 1, 1.15); return df.apply(this, arguments); };
  /* 동쪽 · 남쪽 건물 */
  const wrapB = (fname, key) => { const o = window[fname]; if (typeof o !== 'function') return; window[fname] = function (g, t, night) { const n = typeof key === 'function' ? key(t, night) : key + (night && pxHas(key + ':n') ? ':n' : ''); if (pxHas(n)) return g === PXCTX ? pxAt(g, n) : pxDraw(g, n, 0, 0); return o.apply(this, arguments); }; };
  wrapB('dGH', (t) => 'b:gh'); wrapB('dBee', () => 'b:bee'); wrapB('dClock', () => 'b:clock');
  wrapB('dMill', t => 'b:mill:' + (((t * 3) | 0) % 4)); wrapB('dFount', t => 'b:fount:' + (((t * 5) | 0) % 3));
  wrapB('drawWorkshop', 'b:workshop'); wrapB('drawHouse4', 'b:house4'); wrapB('drawHouse5', 'b:house5'); wrapB('drawHouse6', 'b:house6'); wrapB('drawHouse7', 'b:house7');
  { const od = drawDock; drawDock = function (g, t) { if (!pxHas('b:dock')) return od.apply(this, arguments); return g === PXCTX ? pxAt(g, 'b:dock', 1, 0, -17) : pxDraw(g, 'b:dock', 0, -17 * PXU); }; }
  if (typeof drawBalloonStation === 'function') { const ob = drawBalloonStation; drawBalloonStation = function (g, t) { if (!pxHas('b:balloon')) return ob.apply(this, arguments); if (g === PXCTX) { pxAt(g, 'b:balloon'); if (pxHas('b:balloon:bal')) pxAt(g, 'b:balloon:bal', 1, 0, Math.round(Math.sin(t * 1.3) * 2)); } else pxDraw(g, 'b:balloon', 0, 0); }; }
  const op = dPlot; dPlot = function (g, b, ok) { if (!pxHas('b:site')) return op.apply(this, arguments); const s = pxS('b:site'); s.text = b.n; return g === PXCTX ? pxAt(g, s) : pxDraw(g, s, 0, 0); };
  if (typeof drawLampPost === 'function') { const ol = drawLampPost; drawLampPost = function (g, on) { const n = 'b:lamp' + (on ? ':on' : ''); if (pxHas(n)) return g === PXCTX ? pxAt(g, n) : pxDraw(g, n, 0, 0); return ol.apply(this, arguments); }; }
  const os = drawScaffold; drawScaffold = function (si) { if (!pxHas('b:scaffold')) return os.apply(this, arguments); ctx.save(); ctx.translate(si.x * TS, si.y * TS); pxAt(ctx, 'b:scaffold'); ctx.restore(); };
  const otl = drawTankLive; drawTankLive = function (t) { const lv = Math.max(0, Math.min(4, Math.round(G.tank.w / tankCap() * 4))); const n = 'b:tank:' + lv; if (!pxHas(n)) return otl.apply(this, arguments); ctx.save(); ctx.translate(P.TANK.x * TS, P.TANK.y * TS); pxAt(ctx, n); ctx.restore(); };
  const ocl = drawChargerLive; drawChargerLive = function (t) { const n = Object.values(dockOwner || {}).some(Boolean) && pxHas('b:charger:on') ? 'b:charger:on' : 'b:charger'; if (!pxHas(n)) return ocl.apply(this, arguments); ctx.save(); ctx.translate(P.CHG.x * TS, P.CHG.y * TS); pxAt(ctx, n); ctx.restore(); };
  const obl = drawBoardLive; drawBoardLive = function (t) { if (!pxHas('b:board')) return obl.apply(this, arguments); ctx.save(); ctx.translate(P.BOARD.x * TS, P.BOARD.y * TS); pxAt(ctx, 'b:board'); ctx.restore(); if (G.reqs && G.reqs.length) { ctx.save(); ctx.translate(P.BOARD.x * TS, P.BOARD.y * TS); ctx.fillStyle = PAL.r3; const b = Math.round(Math.sin(t * 4) * 1.5); ctx.fillRect(-3 * PXU, (-40 + b) * PXU, 6 * PXU, 6 * PXU); ctx.restore(); } };
  pxInstallSprites();
}
/* 건물 스프라이트를 SPR에 끼워 넣기 (rebuildSprites 이후) */
function pxInstallSprites() {
  const set = (k, n, txt) => { if (pxHas(n)) { SPR[k] = pxS(n); if (txt) pxText(n, txt); } };
  set('home', 'b:home', '말랑 우편부'); set('homeN', pxHas('b:home:n') ? 'b:home:n' : 'b:home', '말랑 우편부');
  const hn = { A: 'A', B: 'B', C: 'C' };
  for (const k in hn) { const who = Object.keys(RES).find(r => RES[r].house === k); const nm = who ? RES[who].n.split(' ')[0] + '네' : ''; set('h' + k, 'b:house' + k, nm); set('h' + k + 'N', pxHas('b:house' + k + ':n') ? 'b:house' + k + ':n' : 'b:house' + k, nm); }
  set('shed', 'b:shed', '창고'); set('gacha', 'b:gacha', '말랑 캡슐'); set('ship', 'b:ship');
  if (typeof NSPR !== 'undefined' && NSPR) { if (pxHas('b:shop')) { NSPR.shop = NSPR.shopN = pxS('b:shop'); pxText('b:shop', '로봇 정비소'); } if (pxHas('b:annex')) { NSPR.annex = NSPR.annexN = pxS('b:annex'); pxText('b:annex', '우체국 별관'); } }
  for (const [n, t] of [['b:workshop', '말랑 공방'], ['b:workshop:n', '말랑 공방'], ['b:house4', '덕배네'], ['b:house4:n', '덕배네'], ['b:clock', ''], ['b:signpost', '시장']]) pxText(n, t);
  const hs = { house5: 5, house6: 6, house7: 7 }; for (const h in hs) { const who = Object.keys(RES).find(r => RES[r].house === h || (typeof HOUSE_RES !== 'undefined' && HOUSE_RES[h] === r)); if (who) { pxText('b:' + h, RES[who].n.split(' ')[0] + '네'); pxText('b:' + h + ':n', RES[who].n.split(' ')[0] + '네'); } }
}

/* ---------- UI 썸네일: 픽셀 아이콘을 정수배로 ---------- */
const PXTH = {};
function pxThumb(name, size, fill) {
  const s = pxS(name); if (!s) return null; size = size || 80;
  const sc = Math.max(1, Math.floor(size * (fill || .82) / Math.max(s.pw, s.ph)));
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(s.c, Math.round((size - s.pw * sc) / 2), Math.round((size - s.ph * sc) / 2), s.pw * sc, s.ph * sc);
  return c.toDataURL();
}
function pxThumbs() {
  if (typeof TH === 'undefined') return;
  const pick = (...n) => n.find(x => pxHas(x));
  CROPS.forEach(c => { const n = pick('item:' + c.id, 'crop:' + c.id + ':3'); if (n) TH.crop[c.id] = pxThumb(n, 80); });
  ORDER.forEach(k => { const n = pick('bot:' + k + ':icon', 'bot:' + k + ':i0'); if (n) TH.bot[k] = pxThumb(n, 120, .8); const L = pick('bot:' + k + ':i0'); if (L && TH.botL) TH.botL[k] = pxThumb(L, 240, .9); });
  Object.keys(RES).forEach(k => { const n = pick('ppl:' + k + ':icon', 'ppl:' + k + ':i0'); if (n) TH.res[k] = pxThumb(n, 80, .9); });
  if (TH.deco) DECO.forEach(d => { if (pxHas('deco:' + d.id)) TH.deco[d.id] = pxThumb('deco:' + d.id, 100, .86); });
}
function pxTree(tr) {
  const sk = seasK();
  if (!tr.pk) { const h = Math.abs(Math.sin(tr.x * 12.9898 + tr.y * 78.233) * 43758.5453) % 1; tr.pk = tr.v.kind === 'pine' ? 'tree:pine:' + (h < .5 ? 0 : 1) : tr.v.fruit ? 'tree:fruit' : 'tree:oak:' + ((h * 3) | 0); }
  const n = tr.pk + ':' + sk; return pxHas(n) ? pxS(n) : null;
}
/* 간판 확대 계산을 픽셀 버퍼 배율에 맞춤 */
signK = function (g, fs) { const m = g.getTransform(); const px = fs * Math.hypot(m.a, m.b) * (g === PXCTX ? PXK : 1) / (DPR || 1); return px < SIGN_MIN() ? Math.min(2.2, SIGN_MIN() / px) : 1; };

/* 흰 울타리: 픽셀 조각 */
picket = (function (o) { return function (x1, x2, y) { if (!pxHas('picket:h')) return o.apply(this, arguments); for (let x = x1; x < x2 - 4 * PXU; x += 16 * PXU) { ctx.save(); ctx.translate(x + 8 * PXU, y); pxAt(ctx, 'picket:h'); ctx.restore(); } }; })(picket);
