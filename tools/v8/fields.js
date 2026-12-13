/* v8 여러 밭: 2·3번 밭 건설 · 밭마다 작물 · 밭마다 담당 로봇
   - 타일 번호: 0..35 = 1번 밭(6×6, G.N 만큼 열림) · 36..50 = 2번 밭(5×3) · 51..65 = 3번 밭(5×3)
   - 2·3번 밭은 남쪽 안개(y≥26) 위에 있어야 해서 세 줄
   - 세이브: G.fields=[{sel,bots:[로봇 키…]}×3] · G.fcur(지금 고른 밭) · G.tiles 66칸
   - 로봇이 어느 밭에도 없으면 '배정 대기'(v9: 밭일 안 함 · 집에서 기다림) · G.fasg=1 이면 이전 완료, G.fknown 본 적 있는 로봇
   - 이 파일의 최상위 이름은 모두 fld 접두어. 패치(patch12_fields.py)가 쓰는 함수는 선언문(호이스팅)으로 둠 */
function fldGeo() {
  return fldGeo.g || (fldGeo.g = [
    { x: FX, y: FY, w: 6, h: 6, base: 0 },
    { id: 'field2', x: 45, y: 21.5, w: 5, h: 3, base: 36 },
    { id: 'field3', x: 51.5, y: 21.5, w: 5, h: 3, base: 51 }]);
}
function fldNT() { return 66; }
function fldOf(i) { return i < 36 ? 0 : i < 51 ? 1 : 2; }
function fldTileC(i) { const F = fldGeo()[fldOf(i)], j = i - F.base; return { x: F.x + j % F.w + .5, y: F.y + Math.floor(j / F.w) + .5 }; }
function fldBuilt(f) { return f === 0 || !!(G.built && G.built[fldGeo()[f].id]); }
function fldUnlocked(i) { if (i < 36) return (i % 6) < G.N && Math.floor(i / 6) < G.N; return fldBuilt(fldOf(i)); }
function fldHit(x, y) {
  const L = fldGeo();
  for (let f = 0; f < L.length; f++) {
    if (!fldBuilt(f)) continue; const F = L[f], tx = Math.floor(x - F.x), ty = Math.floor(y - F.y);
    if (tx >= 0 && tx < F.w && ty >= 0 && ty < F.h) return F.base + ty * F.w + tx;
  }
  return -1;
}
/* 나무·덤불이 2·3번 밭 자리를 비우도록 (KEEP 원 목록) */
function fldKeep() {
  const out = [];
  for (const F of fldGeo().slice(1)) for (let x = F.x - .3; x <= F.x + F.w + .35; x += .9) for (let y = F.y - .5; y <= F.y + F.h + 2.8; y += .9) out.push([x, y, 1.05]);
  return out;
}
function fldSite(s) { const F = fldGeo()[s === 'field2' ? 1 : 2]; return { x: F.x + F.w / 2, y: F.y + F.h / 2 + .6, r: 1.6 }; }
function fldW(f) { return f === 0 ? G.N : fldGeo()[f].w; }
function fldH(f) { return f === 0 ? G.N : fldGeo()[f].h; }

/* ---------- 세이브 이전 ---------- */
(function () {
  if (!Array.isArray(G.tiles)) G.tiles = [];
  while (G.tiles.length < fldNT()) G.tiles.push({ c: null });
  for (let i = 0; i < G.tiles.length; i++) if (!G.tiles[i] || typeof G.tiles[i] !== 'object') G.tiles[i] = { c: null };
  if (!Array.isArray(G.fields)) G.fields = [];
  for (let f = 0; f < 3; f++) {
    let o = G.fields[f]; if (!o || typeof o !== 'object') o = G.fields[f] = {};
    if (!o.sel || !CB[o.sel]) o.sel = f === 0 ? G.sel : (G.fields[0].sel || G.sel);
    o.bots = Array.isArray(o.bots) ? o.bots.filter(k => CH[k]) : [];
  }
  if (!(G.fcur >= 0 && G.fcur < 3) || !fldBuilt(G.fcur)) G.fcur = 0;
  G.fields[G.fcur].sel = G.sel;
})();

/* ---------- 밭별 작물 ---------- */
function fldSync() { if (G.fields && G.fields[G.fcur]) G.fields[G.fcur].sel = G.sel; }
function fldSel(f) { return f === G.fcur ? G.sel : ((G.fields[f] && CB[G.fields[f].sel]) ? G.fields[f].sel : G.sel); }
function fldSetCur(f) {
  if (!fldBuilt(f) || f === G.fcur) return false;
  fldSync(); const ns = CB[G.fields[f].sel] ? G.fields[f].sel : G.sel; G.fcur = f; G.sel = ns;
  renderHotbar(); return true;
}
function fldSetCrop(f, id) {
  const c = CB[id]; if (!c) return;
  if (!fldOwn(id)) { fldBuyAsk(id); return; }
  G.fields[f].sel = id; if (f === G.fcur) G.sel = id; renderHotbar();
}
/* 다른 밭 칸을 누르면 그 밭으로 바꿈 */
function fldPick(f) {
  if (!fldSetCur(f)) return;
  const s = fldSignPos(f); floatAt(s.x, s.y - 1.9, `${f + 1}번 밭 선택`, '#3E6E2E', 1);
}
function fldCanSeed(i) { const c = CB[fldSel(fldOf(i))]; return !!c && fldOwn(c.id) && G.coins >= c.cost; }

/* ---------- 밭별 담당 로봇 ---------- */
function fldBotFields(k) {
  const L = [];
  for (let f = 0; f < 3; f++) if (fldBuilt(f) && G.fields[f].bots.includes(k)) L.push(f);
  return L;
}
const FLD_JOBS = ['plant', 'water', 'harvest'];
/* 밭일을 맡았는데 밭이 하나도 안 정해진 로봇 */
function fldNeeds(k) { const b = G.bots[k]; return !!b && FLD_JOBS.includes(b.job) && !fldBotFields(k).length; }
function fldNeedCount() { return Object.keys(G.bots).filter(fldNeeds).length; }
function fldToggleBot(k, f) {
  const o = G.fields[f]; if (!o || !fldBuilt(f)) return;
  if (o.bots.includes(k)) o.bots = o.bots.filter(x => x !== k); else o.bots.push(k);
  const W = R[k];
  if (W) {
    if (typeof freeRes === 'function') freeRes(W);
    const on = o.bots.includes(k);
    if (on) { W._fna = 0; sayW(W, `${f + 1}번 밭 맡을게요!`, 1.8); W.hop = 1; }
    if (W.st === 'idle' || W.st === 'go' && !W.then) { W.st = 'idle'; W.route = []; W.cd = 0; }
  }
  bump(); renderHotbar();
}
/* 세이브 이전: 예전 '자동'(아무 밭에도 없음) 밭 로봇은 1번 밭으로 · 새 게임의 모비도 1번 밭 */
(function () {
  if (!G.fasg) {
    for (const k of Object.keys(G.bots)) if (fldNeeds(k)) G.fields[0].bots.push(k);
    G.fasg = 1;
  }
  if (!Array.isArray(G.fknown)) G.fknown = Object.keys(G.bots);
})();

/* ---------- 이동: 동쪽 밭 ↔ 다리 · 길 따라 ---------- */
function fldZone(p) { return p.x > 44.2 && p.x < 58 && p.y > 20.95 && p.y < 28; }
function fldVia(a, b) {
  const za = fldZone(a), zb = fldZone(b); if (za === zb) return [];
  const o = za ? b : a; let w = [];
  if (o.x < 43.9) {
    if (o.x < 22.4 && Math.abs(o.y - 12.5) > .6) w.push({ x: 22.4, y: 12.5 });
    w.push({ x: 41.2, y: 12.5 }, { x: 45.2, y: 12.5 }, { x: 50.6, y: 12.5 }, { x: 50.6, y: 20.4 });
  } else if (o.y < 19.8) w = [{ x: 50.6, y: Math.max(12.5, o.y) }, { x: 50.6, y: 20.4 }];
  return za ? w.reverse() : w;
}
goTo = (o => function (W, pts, then) {
  const arr = Array.isArray(pts) ? pts : [pts];
  if (!W || W.x == null) return o.call(this, W, pts, then);
  let a = { x: W.x, y: W.y }; const out = [];
  for (const p of arr) { if (p) { for (const v of fldVia(a, p)) out.push(v); out.push(p); a = p; } }
  return o.call(this, W, out, then);
})(goTo);
/* ---------- 쉬는 자리: 일이 없으면 밭 울타리 밖 쉼터로 (밭 칸 위에서 쉬지 않음) ---------- */
/* 1번 밭: 남쪽 풀밭 두 줄 · 2·3번 밭: 두 밭이 함께 쓰는 북쪽 길가 (표지판 앞 · 강가는 비움) */
function fldRestSpots(f) {
  const out = [];
  if (f === 0) {
    const y0 = FY + G.N + 1.95;
    for (const [dy, sx] of [[0, 0], [1.3, .7]]) for (let x = FX + sx; x <= FX + 5.3; x += 1.4) out.push({ x, y: y0 + dy });
  } else {
    const A = fldGeo()[1], Z = fldGeo()[2], signs = [1, 2].filter(fldBuilt).map(fldSignPos);
    const ya = A.y - 1.05, rows = [[ya, A.x - .3, Z.x + Z.w + 1.2], [ya - 1.2, A.x + A.w + .1, Z.x + .1]];
    for (const [y, x0, x1] of rows) for (let x = x0; x <= x1; x += 1.1) {
      if (signs.some(s => Math.abs(x - s.x) < 2.05)) continue; out.push({ x, y });
    }
    for (let y = Z.y + .45; y < Z.y + Z.h - .6; y += 1.1) out.push({ x: Z.x + Z.w + 1.65, y });
  }
  return out.filter(p => fldHit(p.x, p.y) < 0 && !fldInAny(p.x, p.y, .95));
}
/* 지어진 밭 + 울타리 여백 안인지 */
function fldInAny(x, y, m) {
  const L = fldGeo();
  for (let f = 0; f < L.length; f++) {
    if (!fldBuilt(f)) continue; const F = L[f], w = fldW(f), h = fldH(f);
    if (x > F.x - m && x < F.x + w + m && y > F.y - m * .6 && y < F.y + h + m) return true;
  }
  return false;
}
/* 로봇이 쉴 밭: 맡은 밭 중 지금 가장 가까운 곳 */
function fldRestField(k) {
  const fs = fldBotFields(k), W = R[k]; if (!fs.length) return -1; if (!W || fs.length === 1) return fs[0];
  let best = fs[0], bd = 1e9;
  for (const f of fs) { const F = fldGeo()[f], d = Math.hypot(W.x - (F.x + fldW(f) / 2), W.y - (F.y + fldH(f) / 2)); if (d < bd) { bd = d; best = f; } }
  return best;
}
function fldRestSpot(k) {
  const f = fldRestField(k); if (f < 0) return null;
  const grp = x => { const g = fldRestField(x); return g < 0 ? -1 : g ? 1 : 0; };
  const mates = ORDER.filter(x => G.bots[x] && R[x] && FLD_JOBS.includes(G.bots[x].job) && grp(x) === (f ? 1 : 0))
    .sort((a, b) => fldRestField(a) - fldRestField(b) || ORDER.indexOf(a) - ORDER.indexOf(b));
  const S = fldRestSpots(f), i = Math.max(0, mates.indexOf(k));
  if (!S.length) { const F = fldGeo()[f]; return { x: F.x - 1.2, y: F.y + fldH(f) + 1.4 }; }
  const p = S[i % S.length], lap = Math.floor(i / S.length);
  return { x: p.x + lap * .3, y: p.y + lap * .25 };
}
idleNear = (o => function (W, c) {
  if (!c && W && W.k && G.bots[W.k] && FLD_JOBS.includes(G.bots[W.k].job)) {
    if (!fldBotFields(W.k).length) return o.call(this, W, SPOT.home);
    const p = fldRestSpot(W.k);
    if (p) { W.cd = 1.2; if (Math.hypot(W.x - p.x, W.y - p.y) > .3) goTo(W, p, null); return; }
  }
  return o.call(this, W, c);
})(idleNear);
/* 밭일 로봇인데 밭이 안 정해짐: 집 앞에서 기다림 */
think = (o => function (W) {
  const b = W && G.bots[W.k];
  if (b && b.bat >= 18 && fldNeeds(W.k)) {
    W.hold = null; W.status = '밭 배정 대기';
    if (!W._fna) { W._fna = 1; sayW(W, '밭을 정해 주세요!', 2.8); W.hop = 1; }
    idleNear(W, SPOT.home); return;
  }
  return o.apply(this, arguments);
})(think);
/* 새 로봇 · 밭일로 바뀐 로봇: 안내 + 핫바 배지 */
(function () {
  const PJ = {}; let T = 0, lastN = -1;
  const hint = k => toast('bot', `${CH[k].name}의 밭을 정해 주세요`, '로봇 정보 → 업무 탭이나 밭 관리에서 골라요');
  sepRobots = (o => function (dt) {
    const r = o.apply(this, arguments);
    T -= dt || 0; if (T > 0 || (typeof TITLE !== 'undefined' && TITLE)) return r; T = .5;
    for (const k of Object.keys(G.bots)) {
      const j = G.bots[k].job;
      if (!G.fknown.includes(k)) { G.fknown.push(k); if (fldNeeds(k)) setTimeout(() => hint(k), 2600); }
      else if (PJ[k] && PJ[k] !== j && fldNeeds(k)) { hint(k); if (R[k]) R[k]._fna = 0; }
      PJ[k] = j;
    }
    const n = fldNeedCount(); if (n !== lastN) { lastN = n; renderHotbar(); }
    return r;
  })(sepRobots);
})();

/* ---------- 건설 목록 ---------- */
(function () {
  const add = (b, after) => { if (BB[b.id]) return; const i = BUILDS.findIndex(x => x.id === after); BUILDS.splice(i < 0 ? BUILDS.length : i + 1, 0, b); BB[b.id] = b; };
  add({ id: 'field2', n: '두 번째 밭', d: '동쪽 언덕에 5×3 밭이 생겨요 · 밭마다 작물과 담당 로봇을 정해요', lv: 8, cost: 1400, work: 32, site: 'field2', req: 'east', ic: '🌱' }, 'mill');
  add({ id: 'field3', n: '세 번째 밭', d: '두 번째 밭 옆에 5×3 밭이 하나 더 생겨요', lv: 14, cost: 4200, work: 48, site: 'field3', req: 'field2', ic: '🌱' }, 'bee');
  if (typeof BICON === 'object') { BICON.field2 = 'sprout'; BICON.field3 = 'sprout'; }
})();
finishBuild = (o => function () {
  const id = G.cons && G.cons.id; const r = o.apply(this, arguments);
  if (id === 'field2' || id === 'field3') {
    const F = fldGeo()[id === 'field2' ? 1 : 2];
    banner(`✨ ${BB[id].n} 완공!`, '밭 표지판이나 아래 밭 버튼으로 작물 · 담당 로봇을 정해요', 3);
    setTimeout(() => { cam.x = F.x + F.w / 2; cam.y = F.y + F.h / 2; clampCam(); }, 300);
    renderHotbar();
  }
  return r;
})(finishBuild);

/* ---------- 그리기 ---------- */
pxDef('fld:sign', 52, 22, 26, 21, p => {
  const X = 26, Y = 21;
  for (const x of [X - 18, X + 17]) { p.rect(x - 1, Y - 13, 3, 13, 'w2'); p.vl(x - 1, Y - 13, 13, 'w3'); p.vl(x + 1, Y - 13, 13, 'w1'); }
  ab_plate(p, X, Y - 15, 50, 11);
  p.outline('o');
  ab_shadow(p, X, Y, 5, 1.2);
});
pxLabel('fld:sign', 26, 6, 48);
pxDef('fld:arrow', 9, 7, 4, 6, p => {
  for (let j = 0; j < 4; j++) p.hl(1 + j, 1 + j, 7 - 2 * j, j === 0 ? 'y6' : 'r3');
  p.outline('o');
});
function fldSignPos(f) { const F = fldGeo()[f], w = fldW(f); return { x: F.x + w / 2, y: F.y - .32 }; }
function fldFrame(x, y, w, h) {
  const x0 = x * 16 - 3, y0 = y * 16 - 3, W = w * 16 + 6, H = h * 16 + 6;
  ctx.fillStyle = PAL.w1; ctx.fillRect(x0 * PXU, y0 * PXU, W * PXU, H * PXU);
  ctx.fillStyle = PAL.w3; ctx.fillRect((x0 + 1) * PXU, (y0 + 1) * PXU, (W - 2) * PXU, (H - 2) * PXU);
  ctx.fillStyle = PAL.d1; ctx.fillRect((x0 + 3) * PXU, (y0 + 3) * PXU, (W - 6) * PXU, (H - 6) * PXU);
}
function fldDraw(add, fence, t) {
  fldSync();
  const L = fldGeo(), nb = [1, 2].filter(fldBuilt).length;
  for (let f = 1; f < L.length; f++) {
    const F = L[f];
    if (fldBuilt(f)) {
      fldFrame(F.x, F.y, F.w, F.h);
      for (let j = 0; j < F.w * F.h; j++) { const g = G.tiles[F.base + j]; pxSoil(F.x + j % F.w, F.y + Math.floor(j / F.w), g.c && g.c.w > 0); }
      const l = F.x * TS - 14, tp = F.y * TS - 14, r = (F.x + F.w) * TS + 14, b = (F.y + F.h) * TS + 14, mid = (l + r) / 2;
      fence(l, tp, mid - 26, tp); fence(mid + 26, tp, r, tp); fence(l, tp, l, b); fence(r, tp, r, b);
      add(b, () => fence(l, b, r, b));
    } else if (G.built.east) {
      const cur = G.cons && G.cons.id === F.id;
      if (cur) {
        const n = F.w * F.h, k = Math.floor(Math.min(1, G.cons.prog / BB[F.id].work) * n);
        for (let j = 0; j < k; j++) pxSoil(F.x + j % F.w, F.y + Math.floor(j / F.w), false);
        continue;
      }
      const si = fldSite(F.id);
      add(si.y * TS, () => {
        const sp = pxS('b:site'); if (!sp) return; sp.text = BB[F.id].n;
        ctx.save(); ctx.translate(si.x * TS, si.y * TS); pxAt(ctx, sp); ctx.restore();
      });
    }
  }
  for (let f = 0; f < L.length; f++) {
    if (!fldBuilt(f)) continue;
    const s = fldSignPos(f);
    add(s.y * TS, () => {
      const sp = pxS('fld:sign'); if (!sp) return; const c = CB[fldSel(f)];
      sp.text = `${f + 1}번 밭 · ${c ? c.n : ''}`;
      ctx.save(); ctx.translate(s.x * TS, s.y * TS); pxAt(ctx, sp); ctx.restore();
      if (nb && f === G.fcur) { ctx.save(); ctx.translate(s.x * TS, (s.y - 1.42) * TS + Math.round(Math.abs(Math.sin(t * 3)) * 2) * -PXU); pxAt(ctx, 'fld:arrow'); ctx.restore(); }
    });
  }
}
function fldTapSign(w) {
  for (let f = 0; f < 3; f++) {
    if (!fldBuilt(f)) continue; const s = fldSignPos(f);
    if (Math.abs(w.x - s.x) < 1.65 && w.y > s.y - 1.45 && w.y < s.y + .12) { fldSetCur(f); openModal('fields', f); return true; }
  }
  return false;
}

/* ---------- 핫바: 밭 고르기 버튼 ---------- */
renderHotbar = (o => function () {
  const r = o.apply(this, arguments);
  const hb = document.getElementById('hotbar');
  if (hb) {
    const nn = fldNeedCount();
    hb.insertAdjacentHTML('afterbegin', `<div class="slot fslot${nn ? ' need' : ''}" id="fldchip" title="${nn ? `밭이 안 정해진 로봇 ${nn}대` : '밭 관리'}"><span class="k">밭</span><b class="fnum">${G.fcur + 1}</b><span class="pr">관리</span>${nn ? `<i class="fl-bdg">${nn}</i>` : ''}</div>`);
    hb.querySelector('#fldchip').onclick = () => openModal('fields', G.fcur);
  }
  return r;
})(renderHotbar);

/* ---------- 밭 관리 창 ---------- */
function fldStats(f) {
  const F = fldGeo()[f]; let tot = 0, pl = 0, dry = 0, ripe = 0;
  for (let j = 0; j < F.w * F.h; j++) {
    const i = F.base + (f === 0 ? Math.floor(j / F.w) * 6 + j % F.w : j); if (!fldUnlocked(i)) continue; tot++;
    const g = G.tiles[i]; if (!g.c) continue; pl++; if (g.c.g >= 1) ripe++; else if (g.c.w <= 0) dry++;
  }
  return { tot, pl, dry, ripe };
}
function fldHTML() {
  const L = fldGeo();
  let h = `<div class="fldm"><div class="bnote">${I('info')}<span>씨앗은 직접 심어요 · 빈 밭을 누르거나 <b>끌어서</b> 여러 칸을 심어요 · 자동 파종기가 있는 밭만 로봇이 심어요</span></div>`;
  for (let f = 0; f < L.length; f++) {
    const F = L[f];
    if (!fldBuilt(f)) {
      const b = BB[F.id], need = G.lv < b.lv ? `Lv ${b.lv}` : (b.req && !G.built[b.req]) ? `${BB[b.req].n} 필요` : (G.cons && G.cons.id === b.id ? '공사 중' : '건설 가능');
      h += `<div class="fl-fcard lk"><div class="fl-fhd"><span class="fl-fno">${f + 1}</span><b>${f + 1}번 밭</b><span class="fl-fsz">${F.w}×${F.h}</span><span class="sp"></span><span class="fl-fneed">${I('lock')}${need}</span></div><div class="fl-fdesc">건설 · 성장 창에서 <b>${b.n}</b>를 지으면 열려요</div></div>`;
      continue;
    }
    const s = fldStats(f), sel = fldSel(f), c = CB[sel], cur = f === G.fcur;
    const crops = CROPS.filter(x => fldOwn(x.id));
    h += `<div class="fl-fcard${cur ? ' on' : ''}" data-ff="${f}"><div class="fl-fhd"><span class="fl-fno">${f + 1}</span><b>${f + 1}번 밭</b><span class="fl-fsz">${fldW(f)}×${fldH(f)}</span><span class="sp"></span>${cur ? `<span class="fl-fcur">${I('check')}선택됨</span>` : `<span class="fl-fpick">고르기</span>`}</div>`
      + `<div class="fl-frow2"><img class="fl-fimg" src="${TH.crop[sel]}" alt=""><div class="fl-fcn"><b>${c.n}</b><small>${c.cost}💰 · ${c.t}초</small></div><div class="fl-fst"><span>${I('sprout')}${s.pl}/${s.tot}</span><span class="${s.dry ? 'dry' : ''}">${I('droplet')}${s.dry}</span><span class="${s.ripe ? 'rp' : ''}">${I('wheat')}${s.ripe}</span></div></div>`
      + `${fldActHTML(f)}<div class="fl-fseeds">${crops.map(x => `<button class="fl-fseed${x.id === sel ? ' on' : ''}" data-fs="${f}" data-c="${x.id}" title="${x.n}"><img src="${TH.crop[x.id]}" alt=""></button>`).join('')}</div></div>`;
  }
  const ks = ORDER.filter(k => G.bots[k] && FLD_JOBS.includes(G.bots[k].job));
  const built = [0, 1, 2].filter(fldBuilt);
  const nn = ks.filter(fldNeeds).length;
  h += `<div class="fl-fsec">${I('bot')}<span>밭일 담당 로봇</span><span class="sp"></span><small>정해 준 밭에서만 일해요</small></div>`;
  if (nn) h += `<div class="fl-fwarn">${I('triangle-alert')}<span>밭이 안 정해진 로봇 <b>${nn}대</b> · 밭 번호를 눌러 맡겨요</span></div>`;
  if (!ks.length) h += `<div class="empty fl-fempty">밭일(물 주기 · 수확 · 씨앗 심기)을 맡은 로봇이 없어요<br>로봇 창에서 일을 정해 줘요</div>`;
  else h += `<div class="fl-fbots">` + ks.map(k => {
    const b = G.bots[k], need = fldNeeds(k), J = JOBS[b.job];
    return `<div class="fl-fbot${need ? ' need' : ''}"><img src="${TH.bot[k]}" alt=""><div class="fl-fbn"><b>${CH[k].name}</b><small>${need ? '<em>밭 배정 대기</em>' : `${J.e} ${J.n}`}</small></div><div class="fl-ftg">${built.map(f => `<button class="${G.fields[f].bots.includes(k) ? 'on' : ''}" data-bk="${k}" data-bf="${f}">${f + 1}번</button>`).join('')}</div></div>`;
  }).join('') + `</div>`;
  return h + `</div>`;
}
function fldBind(B) {
  B.querySelectorAll('[data-ff]').forEach(el => el.onclick = e => { if (e.target.closest('[data-fs]')) return; if (fldSetCur(+el.dataset.ff)) sfx('open'); renderModal(); });
  B.querySelectorAll('[data-fs]').forEach(el => el.onclick = e => { e.stopPropagation(); const f = +el.dataset.fs; fldSetCrop(f, el.dataset.c); fldSetCur(f); renderModal(); });
  B.querySelectorAll('[data-fa]').forEach(el => el.onclick = e => { e.stopPropagation(); fldPlantAll(+el.dataset.fa); renderModal(); });
  B.querySelectorAll('[data-fsd]').forEach(el => el.onclick = e => { e.stopPropagation(); fldSeederTap(+el.dataset.fsd); });
  B.querySelectorAll('[data-bk]').forEach(el => el.onclick = () => { fldToggleBot(el.dataset.bk, +el.dataset.bf); sfx('open'); renderModal(); });
}
/* 로봇 정보 · 업무 탭: 담당 밭 고르기 (여러 개) */
function fldBotCard(k) {
  const b = G.bots[k]; if (!b || !FLD_JOBS.includes(b.job)) return '';
  const built = [0, 1, 2].filter(fldBuilt), need = fldNeeds(k);
  return `<div class="card2 fl-bcard${need ? ' need' : ''}"><h4>${I('sprout')}담당 밭<span class="sp"></span><small>여러 개 고를 수 있어요</small></h4>`
    + `<div class="fl-bchips">${built.map(f => { const on = G.fields[f].bots.includes(k), c = CB[fldSel(f)]; return `<button class="fl-bchip${on ? ' on' : ''}" data-bfc="${f}"><span class="fl-bck">${I(on ? 'check' : 'plus')}</span><span class="fl-bct"><b>${f + 1}번 밭</b><small>${c ? c.n : ''}</small></span></button>`; }).join('')}</div>`
    + (need ? `<div class="fl-bwarn">${I('triangle-alert')}<span>밭을 골라 줘야 일을 시작해요 · 지금은 집 앞에서 기다려요</span></div>` : '') + `</div>`;
}
renderModal = (o => function () {
  if (modal === 'bot') {
    const r = o.apply(this, arguments);
    try {
      const B = $('wbody'), k = marg, jb = botTab === 'job' && B && B.querySelector('.pbody .jobs');
      if (jb && G.bots[k]) {
        const card = jb.closest('.card2'), h = fldBotCard(k);
        if (card && h) {
          card.insertAdjacentHTML('afterend', h);
          B.querySelectorAll('[data-bfc]').forEach(el => el.onclick = () => { fldToggleBot(k, +el.dataset.bfc); sfx('open'); const st = B.scrollTop; renderModal(); B.scrollTop = st; });
        }
      }
    } catch (e) { console.error(e); }
    return r;
  }
  if (modal !== 'fields') return o.apply(this, arguments);
  mver = VER; const B = $('wbody');
  const st = B.scrollTop, sl = [...B.querySelectorAll('.fl-fseeds')].map(e => e.scrollLeft), first = !B.querySelector('.fldm');
  $('wtitle').innerHTML = I('sprout') + '밭 관리';
  B.innerHTML = fldHTML(); fldBind(B);
  if (!first) { B.scrollTop = st; B.querySelectorAll('.fl-fseeds').forEach((e, i) => { if (sl[i]) e.scrollLeft = sl[i]; }); }
  else B.querySelectorAll('.fl-fseed.on').forEach(e => { const p = e.parentElement; p.scrollLeft = Math.max(0, e.offsetLeft - p.clientWidth / 2 + e.offsetWidth / 2); });
})(renderModal);

/* ===================================================================
   직접 농사 (v8.1): 씨앗은 플레이어가 · 작물은 코인으로 해금 · 자동 파종기
=================================================================== */
/* ---------- 작물 해금 ---------- */
(function () {
  if (!G.crops || typeof G.crops !== 'object') { G.crops = {}; for (const c of CROPS) if (c.lv <= G.lv) G.crops[c.id] = 1; }
  G.crops.carrot = 1;
})();
function fldOwn(id) { return !!(G.crops && G.crops[id]); }
function fldPrice(id) {
  const i = CROPS.findIndex(c => c.id === id); if (i <= 0) return 0;
  const v = 6 * CB[id].p * (1 + i * .35);
  return v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100;
}
function fldShort(n) { return n >= 10000 ? (Math.round(n / 1000) / 10) + '만' : '' + n; }
function fldBuyAsk(id) {
  const c = CB[id], pr = fldPrice(id); if (!c || fldOwn(id)) return;
  if (G.lv < c.lv) { banner(`🔒 ${c.n} 씨앗`, `Lv ${c.lv}부터 살 수 있어요 · ${pr.toLocaleString()}💰`, 2); return; }
  if (G.coins < pr) { banner('💰 코인이 부족해요', `${c.n} 씨앗 해금 ${pr.toLocaleString()}💰 · 지금 ${Math.floor(G.coins).toLocaleString()}💰`, 2); return; }
  ask({ t: `${c.n} 씨앗을 살까요?`, d: `${pr.toLocaleString()}💰 · 한 번 사면 계속 심을 수 있어요<br>씨앗값 ${c.cost}💰 · ${c.t}초 · 판매가 약 ${price(id)}💰`, ok: '해금하기', ic: 'sprout' }, () => {
    if (fldOwn(id) || G.coins < pr) return;
    G.coins -= pr; G.crops[id] = 1; G.sel = id; fldSync();
    banner(`🌱 ${c.n} 씨앗 해금!`, '선택한 밭에 바로 심을 수 있어요', 2.2); sfx('open'); renderHotbar(); bump();
  });
}

/* ---------- 자동 파종기 (밭마다) ---------- */
const FLD_SEED_LV = 10, FLD_SEED_COST = [2500, 4000, 7000];
function fieldAutoSeed(f) { return fldBuilt(f) && !!G.fields[f] && G.fields[f].seed === 1; }
function fldSeederTap(f) {
  const o = G.fields[f];
  if (o.seed) { o.seed = o.seed === 1 ? 2 : 1; banner(`자동 파종기 ${o.seed === 1 ? '켬' : '끔'}`, `${f + 1}번 밭 ${o.seed === 1 ? '빈 칸을 로봇이 심어요' : '씨앗은 직접 심어요'}`, 1.6); renderModal(); return; }
  if (G.lv < FLD_SEED_LV) { banner('🔒 자동 파종기', `Lv ${FLD_SEED_LV}부터 설치할 수 있어요`, 1.8); return; }
  const pr = FLD_SEED_COST[f];
  if (G.coins < pr) { banner('💰 코인이 부족해요', `자동 파종기 ${pr.toLocaleString()}💰`, 1.8); return; }
  ask({ t: `${f + 1}번 밭에 자동 파종기를 놓을까요?`, d: `${pr.toLocaleString()}💰 · 씨앗 심기 로봇이 이 밭의 빈 칸을 알아서 심어요<br>언제든 끄고 켤 수 있어요`, ok: '설치하기', ic: 'sprout' }, () => {
    if (G.coins < pr || o.seed) return; G.coins -= pr; o.seed = 1; banner('✨ 자동 파종기 설치!', `${f + 1}번 밭은 로봇이 씨앗을 심어요`, 2.2); bump(); renderModal();
  });
}
/* 파종기 없는 밭만 맡은 씨앗 로봇: 익은 작물 수확을 도움 */
function fldHelp(W) {
  if (storeTotal() < shedCap()) {
    const j = nearestTile(W, g => g.c && g.c.g >= 1);
    if (j >= 0) {
      resv[j] = W.k; W.status = '수확 돕는 중';
      goTo(W, stand(j), () => { work(W, .9 * dexMul(W, 'harvest'), () => { resv[j] = null; if (harvest(j, W)) { drain(W, 3); gainBotXP(W, 2); } }); });
      return true;
    }
  }
  if (!fldBotFields(W.k).some(fieldAutoSeed)) { W.status = '씨앗은 직접 심어요 · 파종기 없음'; idleNear(W); return true; }
  return false;
}

/* ---------- 직접 심기 연출 · 직접 수확 보너스 ---------- */
plant = (o => function (i, W) {
  const r = o.apply(this, arguments);
  if (r && !W) { const p = tileC(i); fx(p.x, p.y - .3, 'spark', 6); }
  return r;
})(plant);
harvest = (o => function (i, W) {
  const g = G.tiles[i], id = g && g.c && g.c.id; const r = o.apply(this, arguments);
  if (r && !W && id) {
    const c = CB[id], p = tileC(i), lucky = Math.random() < .25;
    if (lucky) { G.store[id] = (G.store[id] || 0) + 1; G.cnt['h_' + id] = (G.cnt['h_' + id] || 0) + 1; G.cnt.harv = (G.cnt.harv || 0) + 1; fx(p.x, p.y - .5, 'spark', 10); }
    const xp = Math.max(1, Math.round(c.xp * .3)); addXP(xp);
    floatAt(p.x, p.y - 1.25, lucky ? `직접 수확! +1 ${c.n} · +${xp}XP` : `직접 수확 +${xp}XP`, lucky ? '#C98A22' : '#3E6E2E', 1.2);
  }
  return r;
})(harvest);

/* ---------- 끌어서 심기 ---------- */
(function () {
  const cvE = document.getElementById('cv'); if (!cvE) return;
  let D = null;
  const can = () => !TITLE && !DLG && !(typeof DECO_M !== 'undefined' && DECO_M.on) && !modal;
  const tileAt = e => { const w = toWorld(e.clientX, e.clientY); const i = fldHit(w.x, w.y); return i >= 0 && unlocked(i) ? i : -1; };
  cvE.addEventListener('pointerdown', e => {
    D = null; if (!can() || ptrs.size > 0) return;
    const i = tileAt(e); if (i < 0 || G.tiles[i].c) return;
    D = { id: e.pointerId, start: i, last: i, did: 0, x: e.clientX, y: e.clientY };
  }, true);
  cvE.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return;
    if (ptrs.size > 1) { D = null; return; }
    if (!D.did && Math.abs(e.clientX - D.x) + Math.abs(e.clientY - D.y) < 8) return;
    e.stopImmediatePropagation();
    if (!D.did) { D.did = 1; fldPick(fldOf(D.start)); plant(D.start); }
    const i = tileAt(e); if (i < 0 || i === D.last) return; D.last = i;
    if (fldOf(i) === G.fcur && !G.tiles[i].c) plant(i);
  }, true);
  const end = e => { if (D && e.pointerId === D.id && D.did) moved = 99; if (D && e.pointerId === D.id) D = null; };
  cvE.addEventListener('pointerup', end, true);
  cvE.addEventListener('pointercancel', end, true);
})();

/* ---------- 전체 심기 ---------- */
function fldEmpty(f) { const F = fldGeo()[f], L = []; for (let j = 0; j < F.w * F.h; j++) { const i = F.base + j; if (unlocked(i) && !G.tiles[i].c) L.push(i); } return L; }
function fldPlantAll(f) {
  if (!fldBuilt(f)) return; fldSetCur(f);
  const c = CB[fldSel(f)], L = fldEmpty(f);
  if (!L.length) { banner('빈 칸이 없어요', `${f + 1}번 밭이 꽉 찼어요`, 1.4); return; }
  if (!fldOwn(c.id)) { fldBuyAsk(c.id); return; }
  const n = Math.min(L.length, Math.floor(G.coins / c.cost));
  if (n <= 0) { banner('💰 씨앗값이 부족해요', `${c.n} 씨앗 ${c.cost}💰`, 1.6); return; }
  G.coins -= n * c.cost;
  L.slice(0, n).forEach((i, k) => {
    G.tiles[i].c = { id: c.id, g: 0, w: 0 };
    setTimeout(() => { const p = tileC(i); fx(p.x, p.y - .3, 'spark', 5); fx(p.x, p.y, 'dust', 3); if (k % 3 === 0) beep(520 + k * 14, .06, 'triangle', .03); }, k * 45);
  });
  const F = fldGeo()[f], cx = F.x + fldW(f) / 2, cy = F.y + fldH(f) / 2;
  floatAt(cx, cy - .8, `${c.n} ${n}칸 심음 · -${(n * c.cost).toLocaleString()}💰`, '#A9703F', 1.6);
  if (G.tut === 0) G.tut = 1; bump();
}
function fldActHTML(f) {
  const c = CB[fldSel(f)], n = fldEmpty(f).length, o = G.fields[f];
  const all = `<button class="btn ${n && G.coins >= c.cost ? 'gold' : 'gray'} sm fl-fact" data-fa="${f}" ${n ? '' : 'disabled'}>${I('sprout')}전체 심기${n ? ` · ${n}칸 ${(n * c.cost).toLocaleString()}💰` : ''}</button>`;
  const sd = o.seed ? `<button class="btn ${o.seed === 1 ? 'blue' : 'gray'} sm fl-fact" data-fsd="${f}">${I('wand-sparkles')}파종기 ${o.seed === 1 ? '켜짐' : '꺼짐'}</button>`
    : `<button class="btn gl sm fl-fact" data-fsd="${f}">${I(G.lv < FLD_SEED_LV ? 'lock' : 'wand-sparkles')}자동 파종기 ${G.lv < FLD_SEED_LV ? 'Lv ' + FLD_SEED_LV : FLD_SEED_COST[f].toLocaleString() + '💰'}</button>`;
  return `<div class="fl-facts">${all}${sd}</div>`;
}
