/* ===================================================================
   v9 월드 확장: 바닷가 마을 (x 62~88 · Lv18 개척)
   - 지형/길/건물 자리/물고기 목록은 patch13_world.py가 넣음
   - 여기서는: 그리기(소품 · 파도 · 등대 불빛) · 탭 · 낚시 · 이동 보정
=================================================================== */
/* 벡터 바닥은 픽셀 엔진에서 안 씀 → 큰 캔버스(4천 px)를 만들지 않음 */
buildGround = function () { };

Object.assign(BICON, { sea: 'anchor', boathouse: 'sailboat', fishmkt: 'fish', lighthouse: 'lighthouse' });
/* 수산시장: 바닷물고기 판매가 +25% */
itemBase = (o => function (id) { const v = o.apply(this, arguments); return FB[id] && FB[id].spot === 'sea' && G.built.fishmkt ? Math.round(v * 1.25) : v; })(itemBase);
Object.assign(LI, {
  sailboat: '<path d="M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z"/><path d="M21 14 10 2 3 14h18Z"/><path d="M10 2v16"/>',
  lighthouse: '<path d="M9 22 10.2 9h3.6L15 22"/><path d="M7 22h10"/><path d="M10 9V6h4v3"/><path d="M12 3v3"/><path d="m4 5 4 1.5M20 5l-4 1.5"/>',
});

/* ---------- 이동: 해안 길은 잘 닦여서 빠름 · 등대가 있으면 밤길 +20% ---------- */
function routeMul(W) {
  let m = 1;
  if (W.st === 'go' && W.x > 61.5) m *= 2.2;
  if (G.built.lighthouse && isNight()) m *= 1.2;
  return m;
}
/* 시장 배 수익 +10% (등대) */
work = (o => function (W, t, then, kind) {
  if (kind === 'away' && typeof then === 'function') { const f = then; then = function () { const r = f.apply(this, arguments); if (G.built.lighthouse && W.coins > 0) W.coins = Math.round(W.coins * 1.1); return r; }; }
  return o.call(this, W, t, then, kind);
})(work);

/* ---------- 낚시: 바다 ---------- */
fishOpen = (o => function (spot) { if (spot === 'sea' && !G.built.boathouse) return; return o.apply(this, arguments); })(fishOpen);

/* ---------- 완공: 카메라 ---------- */
finishBuild = (o => function () {
  const id = G.cons && G.cons.id; o.apply(this, arguments);
  const go = { sea: [69, 13], boathouse: [73.4, 21], fishmkt: [66, 10], lighthouse: [78.6, 7.6] }[id];
  if (go) setTimeout(() => { cam.x = go[0]; cam.y = go[1]; clampCam(); }, 320);
})(finishBuild);

/* ---------- 건물 그리기 ---------- */
NB2DRAW.boathouse = function (g, t, night) { const n = 'b:boathouse' + (night ? ':n' : ''); if (!pxHas(n)) return; pxText(n, '보트하우스'); g === PXCTX ? pxAt(g, n) : pxDraw(g, n, 0, 0); };
NB2DRAW.fishmkt = function (g, t, night) { const n = 'b:fishmkt' + (night ? ':n' : ''); if (!pxHas(n)) return; pxText(n, '수산시장'); g === PXCTX ? pxAt(g, n) : pxDraw(g, n, 0, 0); };
NB2DRAW.lighthouse = function (g, t, night) { const n = 'b:lighthouse' + (night ? ':n' : ''); if (!pxHas(n)) return; g === PXCTX ? pxAt(g, n) : pxDraw(g, n, 0, 0); };

/* ---------- 야자수 ---------- */
pxTree = (o => function (tr) {
  if (tr.v.kind !== 'palm') return o(tr);
  if (!tr.pk) tr.pk = 'tree:palm:' + ((Math.abs(Math.sin(tr.x * 12.9898 + tr.y * 78.233) * 43758.5453) % 1) < .5 ? 0 : 1);
  const n = tr.pk + ':' + seasK(); return pxHas(n) ? pxS(n) : null;
})(pxTree);

/* ---------- 바닷가 소품 (y 정렬) ---------- */
const SEA_PROPS = [['w:kiosk', 75.7, 11.5], ['w:umb:0', 77.1, 16.3], ['w:chair', 78.0, 16.9], ['w:umb:1', 77.8, 29.4], ['w:chair', 78.5, 30.2], ['w:castle', 75.2, 24.9]];
const SEA_BUOYS = [[84.4, 7.4], [83.6, 18.6], [85.6, 27.2], [86.4, 3.2]];
const seaVis = () => { const hw = VW / cam.z / TS / 2 + 3; return cam.x + hw > 61; };
mapObjects = (o => function (add, t) {
  o.apply(this, arguments);
  if (!seaVis() || typeof pxHas !== 'function') return;
  const at = (n, x, y, dx, dy) => { if (!pxHas(n)) return; add(y * TS, () => { ctx.save(); ctx.translate(x * TS, y * TS); pxAt(ctx, n, 1, dx || 0, dy || 0); ctx.restore(); }); };
  const wi = seasK() === 'wi';
  for (const [n, x, y] of SEA_PROPS) {
    if (wi && (n[2] === 'u' || n[2] === 'c' && n !== 'w:castle')) continue;
    if (n === 'w:kiosk' && pxHas(n)) pxText(n, '매표소');
    at(n, x, y);
  }
  /* 시장 배: 부두 끝에서 출렁 */
  at('w:boat', PIER.x1 - 1.1, PIER.y + 1.15, 0, Math.round(Math.sin(t * 1.6)));
  for (let i = 0; i < SEA_BUOYS.length; i++) { const [x, y] = SEA_BUOYS[i]; at('w:buoy', x, y, 0, Math.round(Math.sin(t * 1.9 + i * 1.7))); }
  /* 게: 물가를 옆으로 */
  const night = dayInfo().night > .5;
  if (!night && !wi) for (const [y0, ph] of [[15.0, 0], [24.6, 2], [31.0, 4]]) {
    const y = y0 + Math.sin(t * .23 + ph) * .3, x = coastW(y) - 1.05 + Math.sin(t * .41 + ph) * .55, f = ((t * 6 + ph) | 0) % 2;
    at('w:crab:' + f, x, y);
  }
  /* 갈매기: 바다 위를 빙빙 (낮) */
  if (!night && G.rain <= 0) for (let i = 0; i < 4; i++) {
    const a = t * (.16 + i * .03) + i * 1.7, x = 82.6 + Math.cos(a) * (3 + i * .6), y = 4 + i * 7 + Math.sin(a) * 1.6, f = ((t * (3 + i * .4) + i) | 0) % 2;
    if (pxHas('w:gull:0')) add(1e7 + i, () => { ctx.save(); ctx.translate(x * TS, y * TS); pxAt(ctx, 'w:gull:' + f, Math.cos(a + 1.57) < 0 ? -1 : 1); ctx.restore(); });
  }
})(mapObjects);

/* ---------- 탭 ---------- */
contentTap = (o => function (w) {
  if (G.built.sea && !inLocked(w.x, w.y)) {
    const near = (x, y, rx, top) => Math.abs(w.x - x) < rx && w.y < y + .5 && w.y > y - top;
    const jx0 = coastW(JETTY.y) - 1.2, jx1 = coastW(JETTY.y) + JETTY.len;
    if (w.x > jx0 && w.x < jx1 + .3 && Math.abs(w.y - JETTY.y) < .7) {
      if (G.built.boathouse) { fishOpen('sea'); return true; }
      floatAt(w.x, JETTY.y - 1, '보트하우스를 지으면 바다 낚시를 할 수 있어요', '#5D6283', 1.8); return true;
    }
    if (G.built.boathouse && near(NB2.boathouse.x, NB2.boathouse.y, 1.9, 3.6)) { fishOpen('sea'); return true; }
    if (G.built.lighthouse && near(NB2.lighthouse.x, NB2.lighthouse.y, 1, 6.4)) { floatAt(NB2.lighthouse.x, NB2.lighthouse.y - 6.6, '밤바다를 지키는 등대 · 밤에 로봇이 더 빨라요', '#5D6283', 1.8); return true; }
    if (G.built.fishmkt && near(NB2.fishmkt.x, NB2.fishmkt.y, 1.9, 3.4)) { openModal('market'); return true; }
    if (near(75.7, 11.5, .9, 2.1)) { floatAt(75.7, 9.2, '시장 배 매표소 · 로봇들이 여기서 배를 타요', '#5D6283', 1.8); return true; }
  }
  return o.apply(this, arguments);
})(contentTap);

/* ---------- 파도 · 물가 거품 (픽셀, 매 프레임) ---------- */
let SEAFX = null;
function seaFXInit() {
  const H = WH * 16, shore = new Float32Array(H);
  for (let py = 0; py < H; py++) shore[py] = coastW((py + .5) / 16) * 16;
  let sd = 77; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const crest = []; for (let i = 0; i < 170; i++) { const y = r() * WH, x0 = coastW(y) + 1.2; crest.push([x0 + r() * (WW + 1 - x0), y, r() * 7, 2 + ((r() * 3) | 0)]); }
  const glint = []; for (let i = 0; i < 90; i++) { const y = r() * WH, x0 = coastW(y) + .5; glint.push([x0 + r() * (WW - x0), y, r() * 7]); }
  SEAFX = { shore, crest, glint };
}
pxRiverFX = (o => function (t) {
  o.apply(this, arguments);
  if (!seaVis() || (!G.built.sea && camW() < 70)) return;
  if (!SEAFX) seaFXInit();
  const win = seasK() === 'wi', U = PXU;
  const FOAM = win ? '#F4F8FB' : '#F4FCFF', SHAL = win ? '#A9CAD8' : '#9BE5D4', WET = win ? '#B1AA9F' : '#CBA770', CREST = win ? '#C9DCE6' : '#C8F2EE';
  const hh = VH / cam.z / TS / 2 + 1, y0 = Math.max(0, Math.floor((cam.y - hh) * 16)), y1 = Math.min(WH * 16 - 1, Math.ceil((cam.y + hh) * 16));
  const py0 = Math.round(PIER.y * 16), pj = Math.round(JETTY.y * 16), S = SEAFX.shore;
  for (let py = y0; py <= y1; py++) {
    if (Math.abs(py - py0 + 2) < 11 || Math.abs(py - pj + 2) < 10) continue;
    const xs = Math.round(S[py]);
    /* 밀려왔다 빠지는 물 (swash) */
    const ph = t * .85 + py * .043 + Math.sin(py * .21) * .6, a = Math.sin(ph), reach = Math.round((a + 1) * 2.6 + 1);
    ctx.fillStyle = SHAL; ctx.fillRect((xs - reach) * U, py * U, (reach + 1) * U, U);
    ctx.fillStyle = FOAM; ctx.fillRect((xs - reach - 1) * U, py * U, U * ((py + (t * 2 | 0)) % 3 ? 2 : 1), U);
    if (a < -.2) { ctx.fillStyle = WET; ctx.fillRect((xs - reach - 3) * U, py * U, 2 * U, U); }
    /* 두 번째 거품 줄 */
    const x2 = xs + 3 + Math.round(Math.sin(ph * 1.3 + 1) * 1.6);
    if (((py >> 1) + (t * 3 | 0)) % 4) { ctx.fillStyle = FOAM; ctx.fillRect(x2 * U, py * U, U, U); }
  }
  /* 먼 바다 물결 · 반짝임 */
  ctx.fillStyle = CREST;
  for (const [x, y, p2, len] of SEAFX.crest) { const py = Math.round(y * 16); if (py < y0 || py > y1 || Math.abs(py - py0) < 10) continue; const v = Math.sin(t * 1.1 + p2); if (v < .15) continue; const px = Math.round(x * 16 - ((t * 2.2 + p2 * 9) % 6)); ctx.fillRect(px * U, py * U, (v > .7 ? len + 1 : len) * U, U); }
  ctx.fillStyle = win ? '#F4F8FB' : PAL.b6;
  for (const [x, y, p2] of SEAFX.glint) { const py = Math.round(y * 16); if (py < y0 || py > y1) continue; const v = Math.sin(t * 1.7 + p2 * 3); if (v < .8) continue; ctx.fillRect(Math.round(x * 16) * U, py * U, (v > .93 ? 2 : 1) * U, U); }
})(pxRiverFX);

/* ---------- 밤 불빛 ---------- */
function worldLights(L, t) {
  if (!G.built.sea) return;
  if (G.built.boathouse) { const s = NB2.boathouse; L.push([s.x * TS - 42, s.y * TS - 55, 30, '255,220,120']); L.push([s.x * TS + 42, s.y * TS - 55, 30, '255,220,120']); }
  L.push([75.7 * TS, 11.5 * TS - 80, 34, '255,210,140']);
  if (G.built.fishmkt) { const s = NB2.fishmkt; L.push([s.x * TS - 42, s.y * TS - 55, 30, '255,220,120']); L.push([s.x * TS + 42, s.y * TS - 55, 30, '255,220,120']); }
  L.push([(PIER.x1 - .5) * TS, PIER.y * TS - 40, 40, '255,214,120']);
  if (G.built.lighthouse) {
    const s = NB2.lighthouse, lx = s.x * TS, ly = s.y * TS - 234;
    L.push([lx, ly, 90, '255,240,190']);
    /* 돌아가는 불빛 줄기 */
    const a = t * .7;
    for (let k = 1; k <= 7; k++) { const d = k * 52; L.push([lx + Math.cos(a) * d, ly + Math.sin(a) * d * .45, 26 + k * 9, '255,244,200']); }
  }
}
