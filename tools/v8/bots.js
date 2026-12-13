/* v8 로봇: 고유 스킬 · 팀 시너지 · 추천 빌드 · 일괄 강화 · 스킨
   - 저장 필드(모두 선택): b.aa 레벨업 자동 배분, b.scd 스킬 남은 쿨타임(초), b.sn 스킬 발동 수, b.skin 장착 스킨, b.skinOwn 구매 스킨 */
(function () {
  'use strict';
  const BX = window.BX = {};
  const HAD_SAVE = (() => { try { return !!localStorage.getItem(SAVEKEY); } catch (e) { return true; } })();
  const sum = a => a.reduce((x, y) => x + y, 0);
  const pw = k => 1 + .15 * ((G.bots[k] ? G.bots[k].star : 1) - 1);   /* ★1 1.0 → ★5 1.6 */
  const KN = { water: '물 주기', harvest: '수확', plant: '씨앗 심기', build: '건설', quest: '사연', move: '이동', carry: '적재', double: '2배 수확', solar: '낮 이동 충전', jobs: '모든 작업' };
  const JOBK = ['water', 'harvest', 'plant', 'build', 'quest'];

  /* ---------- 0. 세이브 호환 ---------- */
  function ensure(k) {
    const b = G.bots[k]; if (!b) return null;
    if (b.aa == null) b.aa = 1;                 /* 새로 들어온 로봇: 켬 */
    if (b.sn == null) b.sn = 0;
    if (b.scd == null) b.scd = Math.round(SK[k].cd * .4);
    if (!b.skin || !SKINS.some(s => s.id === b.skin)) b.skin = 'base';
    if (!Array.isArray(b.skinOwn)) b.skinOwn = [];
    return b;
  }
  BX.ensure = ensure;

  /* ===================================================================
     1. 고유 스킬 (게임 시간 쿨타임, ★마다 효과 +15%)
     =================================================================== */
  const BUFF = [];         /* {key,v,left,to:'all'|k} */
  let BT = 0;
  const addBuff = (key, v, sec, to) => BUFF.push({ key, v, left: sec, to });
  const tilesOK = pred => { const r = []; for (let i = 0; i < G.tiles.length; i++) { if (!unlocked(i)) continue; const g = G.tiles[i]; if (pred(g, i)) r.push(i); } return r; };
  const dry = g => g.c && g.c.g < 1 && g.c.w <= 0;
  const busyBots = () => Object.keys(R).filter(k => G.bots[k] && G.bots[k].job !== 'rest');
  const near = (W, i) => dist(W, tileC(i));

  const SK = {
    m: { n: '레인 댄스', ic: 'cloud-rain', cd: 90, col: '#69BEE0', c2: '#E4FAFF',
      d: k => `마른 밭 ${5 + G.bots[k].star}칸에 한 번에 물을 줘요 (물탱크 안 씀)`,
      can: () => tilesOK(dry).length >= 2,
      run(W) { const n = 5 + G.bots[W.k].star, L = tilesOK(dry).sort((a, b) => near(W, a) - near(W, b)).slice(0, n); L.forEach(i => { G.tiles[i].c.w = WET; const p = tileC(i); fx(p.x, p.y - .3, 'drop', 8); }); G.cnt.water = (G.cnt.water || 0) + L.length; return `밭 ${L.length}칸 촉촉!`; } },
    w: { n: '수확 냄새', ic: 'footprints', cd: 150, col: '#86DABA', c2: '#FFF1A8',
      d: k => `가장 많이 자란 작물 ${G.bots[k].star >= 3 ? 2 : 1}개를 바로 익혀요`,
      can: () => tilesOK(g => g.c && g.c.g >= .25 && g.c.g < 1).length > 0,
      run(W) { const n = G.bots[W.k].star >= 3 ? 2 : 1, L = tilesOK(g => g.c && g.c.g >= .25 && g.c.g < 1).sort((a, b) => G.tiles[b].c.g - G.tiles[a].c.g).slice(0, n); L.forEach(i => { G.tiles[i].c.g = 1; G.tiles[i].c.w = 0; const p = tileC(i); fx(p.x, p.y - .3, 'spark', 8); fx(p.x, p.y - .2, 'leaf', 5); }); return `작물 ${L.length}개 쑥!`; } },
    n: { n: '만능 충전', ic: 'zap', cd: 120, col: '#4FE3F0', c2: '#FFF1A8',
      d: k => `모든 로봇 배터리 +${Math.round(20 * pw(k))}%`,
      can: () => Object.keys(R).some(k => G.bots[k] && G.bots[k].bat < 60),
      run(W) { const v = Math.round(20 * pw(W.k)); for (const k in R) { const b = G.bots[k]; if (!b) continue; b.bat = Math.min(100, b.bat + v); fx(R[k].x, R[k].y - 1, 'spark', 4); } return `모두 배터리 +${v}%`; } },
    r: { n: '마음 편지', ic: 'mail', cd: 150, col: '#FF8FC8', c2: '#FFE0E8',
      d: () => '주민에게서 새 사연을 바로 불러와요 (최대 3개까지)',
      can: () => G.lv >= 2 && G.reqs.length < 3 && residents().some(k => !G.reqs.some(r => r.who === k)),
      run(W) { const n0 = G.reqs.length; newRequest(); fx(W.x, W.y - 1, 'heart', 6); return G.reqs.length > n0 ? '새 사연 도착!' : null; } },
    g: { n: '개굴 소나기', ic: 'umbrella', cd: 210, col: '#3E93C8', c2: '#A8E4F2',
      d: k => `${Math.round(10 * pw(k))}초 동안 소나기 · 밭 전체에 물 + 물탱크 충전`,
      can: () => G.rain <= 0 && (tilesOK(dry).length >= 3 || G.tank.w < tankCap() * .4),
      run(W) { const s = Math.round(10 * pw(W.k)); G.rain = Math.max(G.rain, s); bump(); return `소나기 ${s}초!`; } },
    c: { n: '꼬꼬 응원', ic: 'party-popper', cd: 160, col: '#FFD84D', c2: '#FF9A4A',
      d: k => `20초 동안 모든 로봇 작업 속도 +${Math.round(25 * pw(k))}%`,
      can: () => busyBots().length >= 2,
      run(W) { const v = .25 * pw(W.k); addBuff('jobs', v, 20, 'all'); for (const k in R) fx(R[k].x, R[k].y - 1.1, 'spark', 3); return `모두 힘내요! +${Math.round(v * 100)}%`; } },
    p: { n: '서리 방패', ic: 'sparkle', cd: 120, col: '#A2C2F7', c2: '#FFFFFF',
      d: k => `물 먹은 밭을 얼음막으로 덮어 수분이 ${(1.5 * pw(k)).toFixed(1)}배 오래가요`,
      can: () => tilesOK(g => g.c && g.c.g < 1 && g.c.w > 0 && g.c.w < WET * 1.2).length >= 3,
      run(W) { const v = WET * 1.5 * pw(W.k), L = tilesOK(g => g.c && g.c.g < 1 && g.c.w > 0); L.forEach(i => { G.tiles[i].c.w = Math.max(G.tiles[i].c.w, v); const p = tileC(i); fx(p.x, p.y - .3, 'spark', 3); }); return `밭 ${L.length}칸 보호!`; } },
    h: { n: '볼주머니 대작전', ic: 'package', cd: 150, col: '#FFB36B', c2: '#FFF4E8',
      d: k => `30초 동안 쪼미 적재 +${Math.round(6 * pw(k))} · 이동 +40%`,
      can: () => G.bots.h.job === 'market' && storeTotal() > 0,
      run(W) { addBuff('carry', Math.round(6 * pw('h')), 30, 'h'); addBuff('move', .4, 30, 'h'); return '볼 가득 담기!'; } },
    t: { n: '도토리 저금', ic: 'coins', cd: 150, col: '#C6955E', c2: '#B4DB6A',
      d: k => `60초 동안 직접 심는 씨앗값의 ${Math.min(100, Math.round(50 * pw(k)))}%를 돌려받아요`,
      can: () => !BUFF.some(f => f.key === 'seedback') && tilesOK(g => !g.c).length >= 2,
      run(W) { const v = Math.min(1, .5 * pw(W.k)); addBuff('seedback', v, 60, 'all'); return `씨앗값 ${Math.round(v * 100)}% 환급 중!`; } },
    f: { n: '여우 흥정', ic: 'trending-up', cd: 240, col: '#FFC08A', c2: '#FFE066',
      d: k => `창고에 제일 많은 작물의 오늘 시세 +${Math.round(12 * pw(k))}% (최대 ×1.8)`,
      can: () => !!foxPick(),
      run(W) { const id = foxPick(), v = .12 * pw(W.k); G.mult[id] = Math.min(1.8, Math.round((G.mult[id] + v) * 100) / 100); bump(); return `${CB[id] ? CB[id].n : id} 시세 ×${G.mult[id]}`; } },
    x: { n: '대나무 돌격', ic: 'hammer', cd: 150, col: '#7CE08A', c2: '#F4F6FA',
      d: k => `공사 진행도를 단숨에 ${Math.round(10 * pw(k))}% 올려요`,
      can: () => !!G.cons,
      run(W) { const bb = BB[G.cons.id], v = .1 * pw(W.k); G.cons.prog += bb.work * v; const si = siteInfo(G.cons.id); fx(si.x, si.y - .4, 'dust', 14); if (G.cons.prog >= bb.work) finishBuild(); return `공사 +${Math.round(v * 100)}%`; } },
    o: { n: '달빛 성장', ic: 'moon', cd: 180, col: '#FFE066', c2: '#BBA6EE',
      d: k => `물 먹은 작물이 ${Math.round(10 * pw(k))}% 자라요 (밤에는 2배)`,
      can: () => tilesOK(g => g.c && g.c.g < 1 && g.c.w > 0).length >= 2,
      run(W) { const v = .1 * pw(W.k) * (isNight() ? 2 : 1), L = tilesOK(g => g.c && g.c.g < 1 && g.c.w > 0); L.forEach(i => { const c = G.tiles[i].c; c.g = Math.min(1, c.g + v); if (c.g >= 1) c.w = 0; const p = tileC(i); fx(p.x, p.y - .3, 'spark', 2); }); return `작물 ${L.length}개 +${Math.round(v * 100)}%`; } },
    u: { n: '무지개 축복', ic: 'rainbow', cd: 200, col: '#FF8FD0', c2: '#7CC8FF',
      d: k => `30초 동안 모든 로봇 2배 수확 확률 +${Math.round(15 * pw(k))}%`,
      can: () => Object.keys(R).some(k => G.bots[k] && G.bots[k].job === 'harvest') && tilesOK(g => g.c && g.c.g >= .7).length > 0,
      run(W) { const v = .15 * pw(W.k); addBuff('double', v, 30, 'all'); return `행운 +${Math.round(v * 100)}%`; } },
    d: { n: '용의 비행', ic: 'rocket', cd: 200, col: '#FFB347', c2: '#B8F0E0',
      d: k => `창고 작물 최대 ${dragonCap(k)}개를 시장까지 날아가 바로 팔아요`,
      can: () => storeTotal() >= 4,
      run(W) { let left = dragonCap(W.k), v = 0; Object.keys(G.store).sort((a, b) => price(b) - price(a)).forEach(id => { if (left <= 0) return; const q = Math.min(left, G.store[id]); v += price(id) * q; G.store[id] -= q; if (!G.store[id]) delete G.store[id]; left -= q; }); G.coins += v; G.cnt.earn = (G.cnt.earn || 0) + v; bump(); return `+${v}💰 하늘 배달!`; } },
  };
  BX.SK = SK;
  function dragonCap(k) { return Math.round((6 + stat(k, 1) * 1.2) * pw(k)); }
  /* 토리 '도토리 저금': 플레이어가 직접 심을 때만 씨앗값 환급 (로봇 파종은 제외) */
  const _plant = plant;
  plant = function (i, W) {
    const id = G.sel, c0 = G.coins, ok = _plant.apply(this, arguments);
    const f = !W && ok && BUFF.find(x => x.key === 'seedback');
    if (f && CB[id]) { const back = Math.round(Math.max(0, c0 - G.coins) * f.v); if (back > 0) { G.coins += back; const p = tileC(i); floatAt(p.x, p.y - 1.1, `🌰 +${back}`, '#C2603A', 1.1); } }
    return ok;
  };
  function foxPick() { const ids = Object.keys(G.store).filter(id => G.store[id] > 0 && G.mult[id] != null && G.mult[id] < 1.8); ids.sort((a, b) => G.store[b] - G.store[a]); return ids[0] || null; }

  /* 스킬 이펙트 (월드) */
  const SFX = BX.SFX = [];
  function fire(W) {
    const k = W.k, s = SK[k], b = G.bots[k];
    let msg = null; try { msg = s.run(W); } catch (e) { console.error(e); }
    b.scd = s.cd; b.sn = (b.sn || 0) + 1;
    sayW(W, '★ ' + s.n + '!', 2.6); W.hop = 1;
    SFX.push({ W, x: W.x, y: W.y, s: performance.now(), life: 1.8, col: s.col, c2: s.c2, k });
    fx(W.x, W.y - .9, 'spark', 10);
    if (msg) setTimeout(() => floatAt(W.x, W.y - 2.9, msg, '#5E3A1E', 2), 350);
    try { beep(880, .08, 'triangle', .04, 1320); setTimeout(() => beep(1320, .12, 'triangle', .035, 1760), 110); } catch (e) { }
    bump();
  }
  BX.fire = k => { const W = R[k]; if (W && G.bots[k]) fire(W); };
  const idleOK = W => W.vis !== false && W.st !== 'charge' && W.st !== 'queue' && W.st !== 'away';
  function skillTick(W, dt) {
    const b = ensure(W.k); if (!b || !SK[W.k]) return;
    if (b.scd > 0) { b.scd = Math.max(0, b.scd - dt); return; }
    if (b.job === 'rest' || b.bat <= 5 || !idleOK(W)) return;
    W._skT = (W._skT || 0) - dt; if (W._skT > 0) return; W._skT = .7;
    let ok = false; try { ok = SK[W.k].can(W); } catch (e) { }
    if (ok) fire(W);
  }

  /* ===================================================================
     2. 팀 시너지 (eqSp 에 더해 실제 속도 · 적재 · 행운에 반영)
     =================================================================== */
  const SYN = [
    { id: 'aqua', n: '물빛 듀오', m: ['m', 'g'], j: { m: 'water', g: 'water' }, b: { water: .2 }, to: 'm' },
    { id: 'combo', n: '수확 콤비', m: ['w', 'c'], j: { w: 'harvest', c: 'plant' }, b: { harvest: .2, plant: .2 }, to: 'm' },
    { id: 'seed', n: '숲속 파종단', m: ['t', 'c'], j: { t: 'plant', c: 'plant' }, b: { plant: .25 }, to: 'm' },
    { id: 'mkt', n: '시장 단짝', m: ['h', 'f'], j: { h: 'market', f: 'market' }, b: { carry: 4, move: .1 }, to: 'm' },
    { id: 'boss', n: '공사 반장', m: ['x', 'n'], j: { x: 'build', n: 'build' }, b: { build: .25 }, to: 'm' },
    { id: 'sky', n: '하늘 공사단', m: ['d', 'x'], j: { d: 'build', x: 'build' }, b: { build: .2 }, to: 'm' },
    { id: 'mail', n: '우편 요정', m: ['r', 'u'], j: { r: 'quest', u: 'quest' }, b: { quest: .2 }, to: 'm' },
    { id: 'clover', n: '행운 클로버', m: ['u', 'w'], j: { w: 'harvest' }, b: { double: .1 }, to: 'all' },
    { id: 'night', n: '밤 순찰대', m: ['o', 'p'], j: {}, night: 1, b: { move: .12 }, to: 'all' },
    { id: 'cool', n: '냉각 정비', m: ['n', 'p'], j: {}, b: { solar: 1 }, to: 'm' },
    { id: 'first', n: '첫 친구들', m: ['m', 'w', 'n', 'r'], j: {}, b: { jobs: .08 }, to: 'm' },
    { id: 'legend', n: '전설의 하늘', m: ['d', 'u', 'o'], j: {}, b: { jobs: .1, move: .1 }, to: 'all' },
  ];
  BX.SYN = SYN;
  /* 발동 조건: 멤버 모두 Lv 10 이상 (3~4인 시너지는 ★2 이상도) + 업무 조건 */
  const SYN_LV = 10, synStar = s => s.m.length >= 3 ? 2 : 1;
  const synMiss = s => {
    const L = [], st = synStar(s);
    for (const k of s.m) {
      const b = G.bots[k], n = CH[k].name;
      if (!b) { L.push(`${n} 미보유`); continue; }
      if (b.lv < SYN_LV) L.push(`${n} Lv ${b.lv}/${SYN_LV}`);
      if (b.star < st) L.push(`${n} ★${b.star}/${st}`);
      if (b.job === 'rest') L.push(`${n} 휴식 중`);
      else if (s.j[k] && b.job !== s.j[k]) L.push(`${n} → ${JOBS[s.j[k]].n}`);
    }
    if (s.night && !isNight()) L.push('밤에만');
    return L;
  };
  const synState = s => {
    const own = s.m.every(k => G.bots[k]);
    const miss = own ? synMiss(s) : [];
    return { own, ok: own && !miss.length, miss };
  };
  const synReq = s => `멤버 모두 Lv ${SYN_LV}+${synStar(s) > 1 ? ' · ★2+' : ''}`;
  const synCond = s => s.m.map(k => CH[k].name + (s.j[k] ? ' ' + JOBS[s.j[k]].n : '')).join(' + ') + (s.night ? ' · 밤' : '') + (Object.keys(s.j).length < s.m.length && !s.night ? (Object.keys(s.j).length ? '' : ' (일하는 중)') : '');
  const bonusTxt = b => Object.entries(b).map(([k, v]) => k === 'solar' ? KN.solar : k === 'carry' ? `${KN.carry} +${v}` : `${KN[k]} +${Math.round(v * 100)}%`).join(' · ');
  let synC = null, synV = -1, synT = -1;
  function synMap() {
    const nt = isNight() ? 1 : 0;
    if (synC && synV === VER && synT === nt) return synC;
    synV = VER; synT = nt; const M = {}, act = [];
    for (const s of SYN) { if (!synState(s).ok) continue; act.push(s.id); const tg = s.to === 'all' ? Object.keys(G.bots) : s.m; for (const k of tg) { const o = M[k] || (M[k] = {}); for (const key in s.b) o[key] = (o[key] || 0) + s.b[key]; } }
    M._act = act; return (synC = M);
  }
  BX.activeSyn = () => synMap()._act.slice();
  function bonusOf(k, key) {
    let v = 0; const o = synMap()[k];
    const isJob = JOBK.includes(key);
    if (o) { v += o[key] || 0; if (isJob) v += o.jobs || 0; }
    for (const f of BUFF) if (f.to === 'all' || f.to === k) { if (f.key === key) v += f.v; else if (isJob && f.key === 'jobs') v += f.v; }
    return v;
  }
  BX.bonusOf = bonusOf;
  const _eqSp = eqSp;
  eqSp = function (k, key) { return _eqSp.apply(this, arguments) + (G.bots[k] ? bonusOf(k, key) : 0); };

  /* ===================================================================
     3. 추천: 업무 · 능력치 빌드 · 장비
     =================================================================== */
  const REC = {
    m: { j: 'water', w: [2, 1, 3, 2, 1], eq: ['bandana', 'wcan', 'solar'] },
    w: { j: 'harvest', w: [2, 1, 3, 1, 3], eq: ['flower', 'sickle', 'cape'] },
    n: { j: 'build', w: [1, 3, 2, 2, 0], eq: ['helmet', 'mallet', 'solar'] },
    r: { j: 'quest', w: [2, 0, 2, 1, 3], eq: ['flower', 'scanner', 'mailbag'] },
    g: { j: 'water', w: [2, 1, 3, 2, 1], eq: ['bandana', 'wcan', 'umbrella'] },
    c: { j: 'plant', w: [2, 1, 3, 2, 1], eq: ['bandana', 'trowel', 'cape'] },
    p: { j: 'water', w: [2, 1, 3, 1, 1], eq: ['straw', 'wcan', 'solar'] },
    h: { j: 'market', w: [3, 3, 1, 1, 1], eq: ['headset', 'multi', 'pack'] },
    t: { j: 'plant', w: [2, 1, 3, 1, 2], eq: ['bandana', 'trowel', 'cape'] },
    f: { j: 'market', w: [3, 3, 1, 1, 2], eq: ['headset', 'multi', 'pack'] },
    x: { j: 'build', w: [1, 4, 1, 2, 0], eq: ['helmet', 'mallet', 'solar'] },
    o: { j: 'harvest', w: [2, 1, 2, 1, 3], eq: ['crown', 'sickle', 'cape'] },
    u: { j: 'quest', w: [2, 0, 2, 1, 4], eq: ['flower', 'scanner', 'mailbag'] },
    d: { j: 'build', w: [2, 3, 2, 2, 0], eq: ['helmet', 'mallet', 'rocket'] },
  };
  BX.REC = REC;
  /* 추천 비율에 가장 못 미친 능력치부터 1점씩 */
  function recAlloc(k, pts, base) {
    const w = REC[k].w, sw = sum(w), a = [0, 0, 0, 0, 0], have = base || [0, 0, 0, 0, 0];
    for (let p = 0; p < pts; p++) {
      const tot = sum(have) + sum(a) + 1; let bi = 0, bd = -1e9;
      for (let i = 0; i < 5; i++) { if (!w[i]) continue; const d = w[i] / sw * tot - (have[i] + a[i]); if (d > bd + 1e-9) { bd = d; bi = i; } }
      a[bi]++;
    }
    return a;
  }
  BX.recAlloc = recAlloc;
  function applyRec(k) { const b = G.bots[k]; if (!b || !(b.pts > 0)) return 0; const n = b.pts, a = recAlloc(k, n, b.alloc); for (let i = 0; i < 5; i++) b.alloc[i] += a[i]; b.pts = 0; if (typeof allocPend !== 'undefined' && allocPend && allocPend.k === k) allocPend = null; return n; }
  BX.applyRec = applyRec;
  const _add = addBotXP;
  addBotXP = function (k) { const r = _add.apply(this, arguments); const b = G.bots[k]; if (b) { ensure(k); if (b.aa && b.pts > 0 && !(allocPend && allocPend.k === k)) applyRec(k); } return r; };

  /* ===================================================================
     4. 일괄 강화 (포인트 자동 배분 + 코인 훈련)
     =================================================================== */
  const trainCost = lv => lv * 45, trainXP = lv => Math.ceil(lv * 12 * .5);
  function planTrain(budget, apply) {
    const own = ORDER.filter(k => G.bots[k]);
    const S = {}; own.forEach(k => { const b = G.bots[k]; S[k] = { lv: b.lv, xp: b.xp, cap: capLv(b), lv0: b.lv }; });
    let left = budget, cost = 0, n = 0;
    for (let guard = 0; guard < 5000; guard++) {
      let pick = null;
      for (const k of own) { const s = S[k]; if (s.lv >= s.cap || trainCost(s.lv) > left) continue; if (!pick || s.lv < S[pick].lv) pick = k; }
      if (!pick) break;
      const s = S[pick], c = trainCost(s.lv), x = trainXP(s.lv);
      left -= c; cost += c; n++;
      if (apply) { G.coins -= c; addBotXP(pick, x); const b = G.bots[pick]; s.lv = b.lv; s.xp = b.xp; }
      else { s.xp += x * botXpMul(); while (s.lv < s.cap && s.xp >= s.lv * 12) { s.xp -= s.lv * 12; s.lv++; } if (s.lv >= s.cap) s.xp = Math.min(s.xp, s.lv * 12); }
    }
    const gain = own.reduce((a, k) => a + (S[k].lv - S[k].lv0), 0);
    return { cost, n, gain, per: own.filter(k => S[k].lv > S[k].lv0).map(k => [k, S[k].lv0, S[k].lv]) };
  }
  BX.planTrain = planTrain;
  const ptsTotal = () => ORDER.filter(k => G.bots[k]).reduce((a, k) => a + (G.bots[k].pts || 0), 0);
  let bulkPct = 50;
  function openBulk() {
    const sumHTML = () => {
      const pl = planTrain(Math.floor(G.coins * bulkPct / 100), false), pts = ptsTotal() + pl.gain;
      return `<div class="bx-bsum"><div><span>${I('coins')}훈련 비용</span><b>${ICON.coin}${pl.cost.toLocaleString()}</b></div><div><span>${I('trending-up')}오르는 레벨</span><b>+${pl.gain}</b></div><div><span>${I('wand-sparkles')}자동 배분</span><b>${pts}점</b></div></div>` +
        (pl.per.length ? `<div class="bx-bper">${pl.per.slice(0, 8).map(([k, a, b]) => `<span><img src="${TH.bot[k]}" alt="">${CH[k].name} ${a}→${b}</span>`).join('')}${pl.per.length > 8 ? `<span>외 ${pl.per.length - 8}</span>` : ''}</div>` : `<div class="bx-bnone">${pl.cost ? '' : '예산 안에서 훈련할 로봇이 없어요'}</div>`);
    };
    const html = () => `<div class="bx-bulk"><div class="bx-bl">코인 예산 <small>보유 ${ICON.coin}${G.coins.toLocaleString()}</small></div><div class="seg bx-pct">${[25, 50, 100].map(p => `<button data-bp="${p}" class="${bulkPct === p ? 'on' : ''}">${p}%</button>`).join('')}</div><div id="bxbs">${sumHTML()}</div><div class="bx-bnote">레벨 제한 아래 로봇을 낮은 레벨부터 고르게 훈련하고, 남은 능력치 포인트는 추천 빌드로 배분해요.</div></div>`;
    ask({ t: '일괄 강화', d: html(), ok: '강화하기', ic: 'trending-up' }, () => {
      const pl = planTrain(Math.floor(G.coins * bulkPct / 100), true);
      let pts = 0; ORDER.forEach(k => { if (G.bots[k]) pts += applyRec(k); });
      for (const k in R) if (G.bots[k]) { R[k].hop = 1; fx(R[k].x, R[k].y - .8, 'spark', 6); }
      sfx('up'); bump(); renderModal();
      toast('trending-up', '일괄 강화 완료', `레벨 +${pl.gain} · 코인 ${pl.cost.toLocaleString()} · 포인트 ${pts}점 배분`);
    });
    const A = document.getElementById('ask');
    const sync = () => { const y = document.getElementById('ayes'); if (y) { const pl = planTrain(Math.floor(G.coins * bulkPct / 100), false); y.disabled = !(pl.n || ptsTotal()); } };
    A.querySelectorAll('[data-bp]').forEach(bt => bt.onclick = e => { e.stopPropagation(); bulkPct = +bt.dataset.bp; A.querySelectorAll('[data-bp]').forEach(x => x.classList.toggle('on', x === bt)); document.getElementById('bxbs').innerHTML = sumHTML(); sync(); beep(820, .05, 'triangle', .03); });
    sync();
  }
  BX.openBulk = openBulk;

  /* ===================================================================
     5. 스킨: 픽셀 프레임 팔레트 바꾸기 (로봇+스킨별 캐시)
     =================================================================== */
  const SKINS = [
    { id: 'base', n: '기본', how: '기본 스킨' },
    { id: 'pastel', n: '솜사탕', how: '★3 각성하면 열려요' },
    { id: 'night', n: '별밤', how: '코인 · 부품으로 구매', coin: 2000, gear: 30 },
    { id: 'gold', n: '황금', how: '스킬 30회 발동 업적' },
  ];
  BX.SKINS = SKINS;
  const SKN = 30;
  const skinOpen = (k, id) => { const b = G.bots[k]; if (!b) return id === 'base'; ensure(k); if (id === 'base') return true; if (id === 'pastel') return b.star >= 3; if (id === 'night') return b.skinOwn.includes('night'); if (id === 'gold') return b.sn >= SKN; return false; };
  BX.skinOpen = skinOpen;
  const hexHue = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return 0; let H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (H * 60 + 360) % 360; };
  const hexChroma = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return Math.max(...v) - Math.min(...v); };
  function skinParams(k, id) {
    const H0 = hexHue(CH[k].m), neutral = hexChroma(CH[k].m) < .08, hd = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
    if (id === 'pastel') { const Ht = hd(H0, 335) < 45 && !neutral ? 172 : 335; return { H0, Ht, neutral, f: (h, s, l) => [Math.min(.8, Math.max(.45, s * .85)), Math.max(.58, l + (1 - l) * .3)], ns: .55, nl: l => .7 + .2 * l }; }
    if (id === 'night') return { H0, Ht: 248, neutral, f: (h, s, l) => [Math.min(.55, Math.max(.32, s)), .2 + l * .55], ns: .3, nl: l => .2 + l * .55 };
    if (id === 'gold') { const yellow = !neutral && hd(H0, 45) < 30; return yellow ? { H0, Ht: 200, neutral, f: (h, s, l) => [.14, .25 + l * .72], ns: .14, nl: l => .25 + l * .72, silver: 1 } : { H0, Ht: 44, neutral, f: (h, s, l) => [Math.min(.95, Math.max(.65, s * 1.1)), .12 + l * .84], ns: .7, nl: l => .12 + l * .8 }; }
    return null;
  }
  BX.skinName = (k, id) => id === 'gold' && skinParams(k, 'gold').silver ? '백금' : SKINS.find(s => s.id === id).n;
  const PALSET = new Set(Object.values(PAL).map(h => h.toUpperCase()).concat(['#141A3A', '#26305E', '#3A4A86', '#FFB3C1']));   /* 팔레트 + 얼굴 화면 · 볼터치는 그대로 */
  function hsl2rgb(h, s, l) { h /= 360; const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); }
  function recolor(k, id) {
    const P = skinParams(k, id), M = new Map();
    return (r, g, b) => {
      const key = (r << 16) | (g << 8) | b; if (M.has(key)) return M.get(key);
      let out = null;
      const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
      const R1 = r / 255, G1 = g / 255, B1 = b / 255, mx = Math.max(R1, G1, B1), mn = Math.min(R1, G1, B1), l = (mx + mn) / 2, d = mx - mn;
      if (!PALSET.has(hex) && l >= .12 && l < .3 && d >= .08) {
        /* 진한 외곽선 · 그늘: 밝기는 두고 색만 맞춤 */
        const s = d / (1 - Math.abs(2 * l - 1)); let H = mx === R1 ? ((G1 - B1) / d) % 6 : mx === G1 ? (B1 - R1) / d + 2 : (R1 - G1) / d + 4; H = (H * 60 + 360) % 360;
        const dh = ((H - P.H0 + 540) % 360) - 180; out = hsl2rgb((P.Ht + dh * .45 + 360) % 360, P.silver ? .1 : Math.min(s, .5), l * (id === 'night' ? .9 : 1));
      } else if (!PALSET.has(hex) && l >= .3 && l < .995) {
        if (d < .08) { if (P.neutral || P.silver || l < .92) out = hsl2rgb(P.Ht, P.ns, P.nl(l)); }
        else {
          const s = d / (1 - Math.abs(2 * l - 1)); let H = mx === R1 ? ((G1 - B1) / d) % 6 : mx === G1 ? (B1 - R1) / d + 2 : (R1 - G1) / d + 4; H = (H * 60 + 360) % 360;
          const dh = ((H - P.H0 + 540) % 360) - 180, nh = (P.Ht + dh * .45 + 360) % 360, [ns, nl] = P.f(nh, s, l);
          out = hsl2rgb(nh, ns, nl);
        }
      }
      M.set(key, out); return out;
    };
  }
  const SKC = {}, MAPC = {};
  function skinned(s, name, k, id) {
    const ck = name + '|' + id; if (SKC[ck]) return SKC[ck];
    const map = MAPC[k + '|' + id] || (MAPC[k + '|' + id] = recolor(k, id));
    const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const g = c.getContext('2d');
    g.drawImage(s.c, 0, 0); const im = g.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let i = 0; i < D.length; i += 4) { if (!D[i + 3]) continue; const o = map(D[i], D[i + 1], D[i + 2]); if (o) { D[i] = o[0]; D[i + 1] = o[1]; D[i + 2] = o[2]; } }
    g.putImageData(im, 0, 0);
    const n = Object.assign({}, s); n.c = c; delete n.label; return (SKC[ck] = n);
  }
  const _pxS = pxS;
  pxS = function (name) {
    const s = _pxS(name);
    if (!s || typeof name !== 'string' || name.charCodeAt(0) !== 98 || name.slice(0, 4) !== 'bot:') return s;
    const k = name.split(':')[1], b = G && G.bots && G.bots[k], id = BX._force || (b && b.skin);
    if (!id || id === 'base' || !SK[k]) return s;
    try { return skinned(s, name, k, id); } catch (e) { return s; }
  };
  const PREV = {};
  function skinThumb(k, id, size) {
    const ck = k + '|' + id + '|' + size; if (PREV[ck]) return PREV[ck];
    BX._force = id; let u = null; try { u = pxThumb('bot:' + k + ':i0', size, .9); } finally { BX._force = null; }
    return (PREV[ck] = u);
  }
  BX.skinThumb = skinThumb;
  function refreshThumbs(k) {
    if (typeof pxHas !== 'function' || !pxHas('bot:' + k + ':i0')) return;
    const hat = eqHat(k), ic = pxHas('bot:' + k + ':icon') ? (typeof ac_botIconName === 'function' ? ac_botIconName(k, hat) : 'bot:' + k + ':icon') : 'bot:' + k + ':i0';
    TH.bot[k] = pxThumb(ic, 120, .8); if (TH.botL) TH.botL[k] = pxThumb('bot:' + k + ':i0', 240, .9);
    if (typeof TH.botL === 'object' && document.body) document.body.style.setProperty('--tipav', `url(${TH.bot.m})`);
  }
  BX.refreshThumbs = refreshThumbs;
  /* 장비 모자가 아이콘에도 보이게: 바뀌면 썸네일 다시 그림 */
  function eqHat(k) { const b = G.bots[k], u = b && b.eq && b.eq.hat, it = u && itemOf(u); return it ? it.id : ''; }
  const HATS = {};
  function watchHats() { for (const k of ORDER) { if (!G.bots[k]) continue; const h = eqHat(k); if (HATS[k] !== h) { const first = HATS[k] === undefined; HATS[k] = h; if (!first || h) refreshThumbs(k); } } }
  function setSkin(k, id) {
    const b = ensure(k); if (!b || !skinOpen(k, id)) return;
    b.skin = id; refreshThumbs(k);
    const W = R[k]; if (W) { W.hop = 1; fx(W.x, W.y - .8, 'spark', 12); sayW(W, '새 옷 어때요?', 1.8); }
    sfx('equip'); bump(); renderModal();
  }
  function buySkin(k, id) {
    const sk = SKINS.find(s => s.id === id), b = ensure(k);
    if (G.coins < sk.coin || G.gear < sk.gear) { toast('triangle-alert', '재료가 부족해요', `코인 ${sk.coin.toLocaleString()} · 부품 ${sk.gear}개가 필요해요`); return; }
    ask({ t: `${CH[k].name} · ${sk.n} 스킨`, d: `코인 ${sk.coin.toLocaleString()}과 부품 ${sk.gear}개로 스킨을 살까요?`, ok: '구매', ic: 'palette' }, () => {
      if (G.coins < sk.coin || G.gear < sk.gear) return; G.coins -= sk.coin; G.gear -= sk.gear; b.skinOwn.push(id); setSkin(k, id);
    });
  }

  /* ===================================================================
     6. UI: 로봇 도감 · 로봇 정보
     =================================================================== */
  let synOpen = false;
  const syRow = s => { const st = synState(s); return `<div class="bx-sy${st.ok ? ' on' : st.own ? ' own' : ''}"><div class="bx-av">${s.m.map(k => `<img src="${TH.bot[k]}" class="${G.bots[k] ? '' : 'no'}" alt="">`).join('')}</div><div class="bx-sb"><b>${s.n}${st.ok ? '<span class="bx-on">발동</span>' : st.own ? '<span class="bx-near">조금만 더!</span>' : ''}</b><div>${synCond(s)} · ${synReq(s)}</div><div class="bx-bn">${bonusTxt(s.b)}${s.to === 'all' ? ' · 모든 로봇' : ''}</div>${!st.ok ? `<div class="bx-miss">${(st.own ? st.miss : synMiss(s)).map(m => `<span>${m}</span>`).join('')}</div>` : ''}</div></div>`; };
  function teamExtra(B) {
    const tbar = B.querySelector('.tbar'); if (!tbar) return;
    const gg = document.getElementById('gogacha');
    const bt = document.createElement('button'); bt.className = 'btn blue'; bt.id = 'bxbulk'; bt.innerHTML = I('trending-up') + '일괄 강화';
    const pts = ptsTotal(); if (pts) bt.innerHTML += `<span class="bx-dot">+${pts}</span>`;
    bt.onclick = openBulk; if (gg) gg.before(bt); else tbar.appendChild(bt);
    const act = SYN.filter(s => synState(s).ok);
    const box = document.createElement('div'); box.className = 'card2 bx-syn';
    box.innerHTML = `<h4>${I('hand-heart')}팀 시너지<span class="bx-cnt">${act.length} / ${SYN.length}</span><span class="sp"></span><button class="btn gray sm" id="bxsyn">${synOpen ? '접기' : '모두 보기'}${I(synOpen ? 'chevron-down' : 'chevron-right')}</button></h4>` +
      (synOpen ? `<div class="bx-syl">${[...SYN].sort((a, b) => synState(b).ok - synState(a).ok || synState(b).own - synState(a).own).map(syRow).join('')}</div>`
        : act.length ? `<div class="bx-chips">${act.map(s => `<span class="bx-chip">${s.n}<small>${bonusTxt(s.b)}</small></span>`).join('')}</div>` : `<div class="bx-none">발동 중인 시너지가 없어요. 짝꿍 로봇에게 같은 일을 맡겨 보세요.</div>`);
    tbar.after(box);
    box.querySelector('#bxsyn').onclick = () => { synOpen = !synOpen; renderModal(); };
  }
  const cdTxt = s => s >= 60 ? `${Math.floor(s / 60)}분${s % 60 ? ' ' + Math.round(s % 60) + '초' : ''}` : `${Math.ceil(s)}초`;
  function skillCard(k) {
    const s = SK[k], b = ensure(k), p = 1 - b.scd / s.cd;
    return `<div class="card2 bx-skc"><h4>${I('zap')}스킬<span class="sp"></span><small>쿨타임 ${cdTxt(s.cd)} · ★마다 +15%</small></h4>
      <div class="bx-sk"><div class="bx-ski" style="--c1:${s.col};--c2:${s.c2}">${I(s.ic)}</div><div class="bx-skb"><b>${s.n}</b><div>${s.d(k)}</div>
      <div class="xp bx-skbar"><i id="bxskbar" style="width:${Math.round(p * 100)}%"></i></div><div class="bx-skt"><span id="bxsktxt">${b.scd > 0 ? '충전 중 · ' + cdTxt(b.scd) : '준비 완료 · 조건이 되면 자동 발동'}</span><span>발동 ${b.sn}회</span></div></div></div></div>`;
  }
  function recCard(k) {
    const r = REC[k], b = G.bots[k], wsum = sum(r.w);
    const syn = SYN.filter(s => s.m.includes(k));
    const eqTag = id => { const e = EB[id]; const mine = Object.values(b.eq).some(u => { const it = u && itemOf(u); return it && it.id === id; }); const own = G.items.some(it => it.id === id); return `<div class="bx-eq b${e.r}"><img src="${TH.eq[id]}" alt=""><div><small>${SLOTN[e.slot]}</small>${e.n}</div>${mine ? '<span class="bx-t on">장착</span>' : own ? '<span class="bx-t">보유</span>' : ''}</div>`; };
    return `<div class="card2 bx-rec"><h4>${I('star')}추천<span class="sp"></span>${b.job !== r.j ? `<button class="btn blue sm" id="bxrj">${I(JI[r.j])}${JOBS[r.j].n} 맡기기</button>` : `<small>${I('check')}추천 업무 중</small>`}</h4>
      <div class="bx-rl"><span>업무</span><b>${I(JI[r.j])}${JOBS[r.j].n}</b>${r.j === 'plant' ? '<small class="bx-note">자동 파종기가 있는 밭에서만 다시 심어요</small>' : ''}</div>
      <div class="bx-rl"><span>빌드</span><div class="bx-bld">${[0, 1, 2, 3, 4].filter(i => r.w[i]).sort((a, c) => r.w[c] - r.w[a]).map(i => `<i class="${r.w[i] >= Math.max(...r.w) ? 'top' : ''}">${STATN[i]} <b>${Math.round(r.w[i] / wsum * 100)}%</b></i>`).join('')}</div></div>
      <div class="bx-rl top"><span>장비</span><div class="bx-eqs">${r.eq.map(eqTag).join('')}</div></div>
      <div class="bx-rl top"><span>짝꿍</span><div class="bx-pt">${syn.map(s => `<div class="${synState(s).ok ? 'on' : synState(s).own ? 'near' : ''}"><b>${s.n}</b>${s.m.filter(x => x !== k).map(x => `<span class="${G.bots[x] ? 'own' : 'no'}"><img src="${TH.bot[x]}" alt="">${G.bots[x] ? CH[x].name : '미보유'}</span>`).join('')}<small>${bonusTxt(s.b)} · ${synReq(s)}</small>${synState(s).ok ? '' : `<div class="bx-miss">${synMiss(s).map(m => `<span>${m}</span>`).join('')}</div>`}</div>`).join('')}</div></div></div>`;
  }
  function skinBody(k) {
    const b = ensure(k);
    return `<div class="card2"><h4>${I('palette')}스킨<span class="sp"></span><small>월드 · 아이콘 · 도감 모두 바뀌어요</small></h4><div class="bx-skins">${SKINS.map(s => {
      const open = skinOpen(k, s.id), on = b.skin === s.id;
      const btn = on ? `<button class="btn sm gray" disabled>${I('check')}장착 중</button>` : open ? `<button class="btn sm blue" data-sk="${s.id}">장착</button>` : s.coin ? `<button class="btn sm gold" data-buy="${s.id}">${ICON.coin}${s.coin.toLocaleString()} ${ICON.gear}${s.gear}</button>` : `<button class="btn sm gray" disabled>${I('lock')}잠김</button>`;
      const prog = s.id === 'pastel' && !open ? `★${b.star} / 3` : s.id === 'gold' && !open ? `${b.sn} / ${SKN}회` : '';
      return `<div class="bx-skn${on ? ' on' : ''}${open ? '' : ' lk'}"><div class="bx-pv" style="background:radial-gradient(90% 70% at 50% 80%,#fff,${CH[k].m})"><img src="${skinThumb(k, s.id, 120)}" alt=""></div><b>${BX.skinName(k, s.id)}</b><small>${s.how}${prog ? `<em>${prog}</em>` : ''}</small>${btn}</div>`;
    }).join('')}</div></div>`;
  }
  function botExtra(B) {
    const k = marg, b = G.bots[k]; if (!b) return; ensure(k);
    const tabs = B.querySelector('.ptabs .tabs');
    if (tabs && !tabs.querySelector('[data-bt="skin"]')) {
      const t = document.createElement('button'); t.dataset.bt = 'skin'; t.className = botTab === 'skin' ? 'on' : ''; t.innerHTML = I('palette') + '스킨';
      t.onclick = () => { botTab = 'skin'; eqPick = null; renderModal(); };
      tabs.appendChild(t); tabs.classList.add('bx-4');
      if (botTab === 'skin') tabs.querySelectorAll('[data-bt]').forEach(x => x.classList.toggle('on', x.dataset.bt === 'skin'));
    }
    const pb = B.querySelector('.pbody'); if (!pb) return;
    if (botTab === 'skin') {
      pb.innerHTML = skinBody(k);
      pb.querySelectorAll('[data-sk]').forEach(x => x.onclick = () => setSkin(k, x.dataset.sk));
      pb.querySelectorAll('[data-buy]').forEach(x => x.onclick = () => buySkin(k, x.dataset.buy));
    } else if (botTab === 'job') {
      const first = pb.querySelector('.card2');
      if (first) { first.insertAdjacentHTML('afterend', skillCard(k)); const h = first.querySelector('h4'); if (h) h.innerHTML = h.innerHTML.replace('고유 능력', '패시브'); }
      pb.insertAdjacentHTML('beforeend', recCard(k));
      const rj = document.getElementById('bxrj'); if (rj) rj.onclick = () => { const jb = pb.querySelector(`[data-j="${REC[k].j}"]`); if (jb) jb.click(); };
    } else if (botTab === 'grow') {
      const au = document.getElementById('alauto');
      if (au) { au.innerHTML = I('wand-sparkles') + '추천 배분'; au.onclick = () => { allocPend = { k, a: recAlloc(k, b.pts, b.alloc) }; renderModal(); }; }
      const cards = pb.querySelectorAll('.card2'), st = cards[1];
      if (st) {
        const row = document.createElement('label'); row.className = 'bx-aa';
        row.innerHTML = `<input type="checkbox" id="bxaa"${b.aa ? ' checked' : ''}><i></i><span>레벨업 시 자동 배분<small>추천 빌드: ${STATN.filter((n, i) => REC[k].w[i] >= Math.max(...REC[k].w) - 1 && REC[k].w[i]).join(' · ')} 위주</small></span>`;
        st.appendChild(row);
        row.querySelector('input').onchange = e => { b.aa = e.target.checked ? 1 : 0; if (b.aa && b.pts > 0 && !(allocPend && allocPend.k === k)) { applyRec(k); sfx('up'); } bump(); renderModal(); };
      }
    }
  }
  const _rm = renderModal;
  renderModal = function () {
    const r = _rm.apply(this, arguments);
    try { const B = document.getElementById('wbody'); if (B && modal === 'team') teamExtra(B); else if (B && modal === 'bot') botExtra(B); } catch (e) { console.error(e); }
    return r;
  };

  /* ===================================================================
     7. 훅: 매 프레임 · 그리기
     =================================================================== */
  const _upd = updRobot;
  updRobot = function (W, dt) { const r = _upd.apply(this, arguments); if (dt > 0 && G.bots[W.k] && !(typeof TITLE !== 'undefined' && TITLE)) skillTick(W, dt); return r; };
  let uiT = 0;
  const _sep = sepRobots;
  sepRobots = function (dt) {
    const r = _sep.apply(this, arguments);
    if (dt > 0) { BT += dt; for (let i = BUFF.length - 1; i >= 0; i--) { BUFF[i].left -= dt; if (BUFF[i].left <= 0) BUFF.splice(i, 1); } }
    { const now = performance.now(); for (let i = SFX.length - 1; i >= 0; i--) if ((now - SFX[i].s) / 1000 > SFX[i].life) SFX.splice(i, 1); }
    uiT -= .016; if (uiT <= 0) {
      uiT = .25;
      try { watchHats(); } catch (e) { }
      if (modal === 'bot' && botTab === 'job' && G.bots[marg]) { const b = G.bots[marg], s = SK[marg], bar = document.getElementById('bxskbar'), tx = document.getElementById('bxsktxt'); if (bar) bar.style.width = Math.round((1 - b.scd / s.cd) * 100) + '%'; if (tx) tx.textContent = b.scd > 0 ? '충전 중 · ' + cdTxt(b.scd) : '준비 완료 · 조건이 되면 자동 발동'; }
    }
    return r;
  };
  /* 스킬 이펙트: 바닥 원형 파동 + 솟는 별 (픽셀 버퍼에 정수 좌표) */
  function drawSkill(e) {
    const g = ctx, m = g.getTransform(), px = (typeof PXCTX !== 'undefined' && g === PXCTX), u = px ? 1 : Math.max(1, Math.round(m.a * PXU));
    if (e.W && e.W.vis !== false) { e.x = e.W.x; e.y = e.W.y; }
    const cx = Math.round(m.a * e.x * TS + m.e), cy = Math.round(m.d * e.y * TS + m.f), p = Math.min(1, (performance.now() - e.s) / 1000 / e.life);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = p < .7 ? 1 : p < .85 ? .66 : .33;
    for (let ring = 0; ring < 2; ring++) {
      const q = p * 1.25 - ring * .25; if (q <= 0 || q >= 1) continue;
      const r = (4 + q * 20) * u, n = Math.max(14, Math.round(r * 1.7));
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillStyle = (i + ring) % 2 ? e.col : e.c2; g.fillRect(Math.round(cx + Math.cos(a) * r) - (u >> 1), Math.round(cy + Math.sin(a) * r * .45) - (u >> 1), u, u); }
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 1.5708 + .6, rr = (8 + p * 6) * u, sx = Math.round(cx + Math.cos(a) * rr), sy = Math.round(cy - (6 + p * 26) * u + Math.sin(a) * rr * .3);
      g.fillStyle = i % 2 ? e.c2 : e.col; g.fillRect(sx - u, sy, 3 * u, u); g.fillRect(sx, sy - u, u, 3 * u);
    }
    g.restore();
  }
  const _dc = drawContent;
  drawContent = function (add) {
    const r = _dc.apply(this, arguments);
    for (const e of SFX) add(e.y * TS + TS * 1.5, () => drawSkill(e));
    return r;
  };

  /* ---------- 시작: 기존 세이브의 로봇은 자동 배분 끔 ---------- */
  for (const k in G.bots) { const b = G.bots[k]; if (b.aa == null) b.aa = HAD_SAVE ? 0 : 1; ensure(k); }
  if (window.__dbg) window.__dbg.BX = BX;
})();
