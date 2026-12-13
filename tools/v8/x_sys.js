/* ===================================================================
   x_sys: 시스템 편의 (체크리스트 #1 #2 #3 #4 #10 #11 #12 #25)
   1. 세이브 백업: 파일로 저장/불러오기 · 자동 스냅숏(기기 안) · 깨진 세이브 복구
   2. 오류 기록 복사/지우기 (localStorage 'mallang-err')
   3. 배터리: 백그라운드·앱 일시정지 때 루프·소리 완전 정지 · 30프레임 제한 · 저사양 자동 절전
   4. 글자·버튼 크기 (HUD·창을 zoom, 좁은 화면은 자동으로 상한) · 손가락 탭 판정 넓힘
   10. 처음 만나는 기능 1회 안내 (G.seenTip)   11. 도움말 모음 창   12. 아이콘 버튼 라벨 · 길게 눌러 설명
   25. 한 손 조작: 하단 「더보기」 → 업적 · 설정 · 도움말
   설정 값(SET): fps 60|30, ui 0|1|2, perfChk 1 (저사양 검사 끝)
   저장 값: G.seenTip {키:1}, G.snapAcc (마지막 스냅숏 뒤 플레이 초)
=================================================================== */
(function () {
  'use strict';
  const $$ = id => document.getElementById(id);
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } }
  };
  const mm = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const isTouch = () => mm('(pointer:coarse)');
  /* 자동화 테스트(playwright 등)에서는 저절로 뜨는 안내·자동 절전을 끔. 'mallang-xs-test' 가 있으면 켬 */
  const AUTO = !navigator.webdriver || !!LS.get('mallang-xs-test');
  const isApp = () => { try { const C = window.Capacitor; return !!(C && (typeof C.isNativePlatform === 'function' ? C.isNativePlatform() : (C.platform && C.platform !== 'web'))); } catch (e) { return false; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const fmtT = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const XS = window.XSYS = {};

  /* 아이콘 (lucide) */
  (function (o) { for (const k in o) if (!LI[k]) LI[k] = o[k]; })({
    'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
    'share-2': '<circle cx="18" cy="5" r="3" /> <circle cx="6" cy="12" r="3" /> <circle cx="18" cy="19" r="3" /> <path d="m8.59 13.51 6.83 3.98" /> <path d="m15.41 6.51-6.82 3.98" />',
    'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path d="M3 3v5h5" /> <path d="M12 7v5l4 2" />',
    'ellipsis': '<circle cx="12" cy="12" r="1" /> <circle cx="19" cy="12" r="1" /> <circle cx="5" cy="12" r="1" />',
    'file-down': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /> <path d="M14 2v4a2 2 0 0 0 2 2h4" /> <path d="M12 18v-6" /> <path d="m9 15 3 3 3-3" />',
    'file-up': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /> <path d="M14 2v4a2 2 0 0 0 2 2h4" /> <path d="M12 12v6" /> <path d="m15 15-3-3-3 3" />',
    'a-large-small': '<path d="M21 14h-5" /> <path d="M16 16v-3.5a2.5 2.5 0 0 1 5 0V16" /> <path d="M4.5 13h6" /> <path d="m3 16 4.5-9 4.5 9" />',
    'gauge': '<path d="m12 14 4-4" /> <path d="M3.34 19a10 10 0 1 1 17.32 0" />',
    'waves': '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /> <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /> <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />',
    'bug': '<path d="m8 2 1.88 1.88" /> <path d="M14.12 3.88 16 2" /> <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" /> <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" /> <path d="M12 20v-9" /> <path d="M6.53 9C4.6 8.8 3 7.1 3 5" /> <path d="M6 13H2" /> <path d="M3 21c0-2.1 1.7-3.9 3.8-4" /> <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" /> <path d="M22 13h-4" /> <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />'
  });

  /* 설정 기본값 */
  if (SET.fps !== 30) SET.fps = 60;
  if (![0, 1, 2].includes(SET.ui)) SET.ui = 0;
  /* 세이브 기본값 */
  function ensureG() { if (!G.seenTip || typeof G.seenTip !== 'object') G.seenTip = {}; if (typeof G.snapAcc !== 'number' || !(G.snapAcc >= 0)) G.snapAcc = 0; }
  ensureG();

  /* ===================================================================
     1. 세이브 백업
  =================================================================== */
  const SNAPK = 'mallang-snaps', SLOTS = ['mallang-snap-a', 'mallang-snap-b', 'mallang-snap-c'];
  const validSave = o => !!(o && typeof o === 'object' && o.v === 3 && typeof o.lv === 'number' && o.bots && typeof o.bots === 'object' && Array.isArray(o.tiles));
  function snapMeta() {
    try { const m = JSON.parse(LS.get(SNAPK) || '[]'); return Array.isArray(m) ? m.filter(x => x && SLOTS.includes(x.k)) : []; } catch (e) { return []; }
  }
  /* 깨진 세이브: 본문 G 로딩은 JSON 오류 때 조용히 새 게임을 만든다 → 여기서 알아채고 원본을 따로 보관 */
  XS.corrupt = false;
  (function () {
    const raw = LS.get(SAVEKEY); if (!raw) return;
    let ok = false; try { ok = validSave(JSON.parse(raw)); } catch (e) { }
    if (ok) return;
    XS.corrupt = true;
    if (raw.length < 3e6) LS.set('mallang-corrupt', raw);
  })();

  /* 스냅숏: 최신이 앞. 세이브가 크면(30만 자 넘음) 2개만 */
  function takeSnap(why) {
    if (RESET || XS.corrupt) return false;
    let s; try { s = JSON.stringify(G); } catch (e) { return false; }
    const max = s.length > 300000 ? 2 : 3;
    let meta = snapMeta();
    let keep = meta.slice(0, max - 1);
    const write = () => { const k = SLOTS.find(x => !keep.some(m => m.k === x)); return LS.set(k, s) ? k : null; };
    /* 남는 칸 먼저 비워서 자리 확보 */
    for (const m of meta) if (!keep.includes(m)) LS.del(m.k);
    let k = write();
    while (!k && keep.length) { LS.del(keep.pop().k); k = write(); }
    if (!k) { LS.set(SNAPK, JSON.stringify(keep)); return false; }
    meta = [{ k, t: Date.now(), lv: G.lv, day: G.day, n: s.length, why: why || '' }].concat(keep);
    LS.set(SNAPK, JSON.stringify(meta));
    for (const x of SLOTS) if (!meta.some(m => m.k === x)) LS.del(x);
    G.snapAcc = 0;
    return true;
  }
  function readSnap(k) {
    const s = LS.get(k); if (!s) return null;
    try { const o = JSON.parse(s); return validSave(o) ? s : null; } catch (e) { return null; }
  }
  /* 세이브 문자열로 바꿔 끼우고 다시 시작 */
  function loadSaveStr(s) {
    RESET = true;
    if (!LS.set(SAVEKEY, s)) {
      /* 자리가 모자라면 스냅숏을 비우고 한 번 더 */
      LS.del(SAVEKEY);
      if (!LS.set(SAVEKEY, s)) { RESET = false; toast('triangle-alert', '저장 공간이 모자라요', '불러오지 못했어요'); return; }
    }
    location.reload();
  }
  function restoreSnap(k) {
    const m = snapMeta().find(x => x.k === k), s = readSnap(k);
    if (!m || !s) { toast('triangle-alert', '백업을 읽지 못했어요', '손상된 백업이에요'); return; }
    ask({ t: '이 백업으로 되돌릴까요?', d: `Lv ${m.lv} · ${m.day}일차 (${fmtT(m.t)})<br>지금 농장은 새 백업으로 남겨 둘게요.`, ok: '복원', ic: 'history' }, () => {
      if (!TITLE && !XS.corrupt) takeSnap('restore');
      loadSaveStr(s);
    });
  }
  XS.takeSnap = takeSnap; XS.snaps = snapMeta; XS.restore = restoreSnap;

  /* 내보내기/불러오기 형식: 순수 JSON 또는 기존 세이브 코드(base64) 모두 받음 */
  function parseSaveText(t) {
    t = String(t || '').trim().replace(/^﻿/, '');
    let o = null;
    try { o = JSON.parse(t[0] === '{' ? t : decodeURIComponent(escape(atob(t.replace(/\s+/g, ''))))); } catch (e) { o = null; }
    return validSave(o) ? o : null;
  }
  const curJSON = () => JSON.stringify(Object.assign({}, G, { last: Date.now() }));
  const curCode = () => btoa(unescape(encodeURIComponent(curJSON())));
  function copyText(txt, okT, okS) {
    const fb = () => {
      try {
        const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length); const ok = document.execCommand('copy'); ta.remove(); return ok;
      } catch (e) { return false; }
    };
    const done = ok => ok ? toast('copy', okT, okS || '') : toast('triangle-alert', '복사하지 못했어요', '아래 칸의 글을 길게 눌러 복사해요');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(() => done(true), () => done(fb())); return; }
    } catch (e) { }
    done(fb());
  }
  function fileName() {
    const d = new Date();
    return `mallang-farm-lv${G.lv}-d${G.day}-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
  }
  function exportFile() {
    if (XS.corrupt && TITLE) { toast('triangle-alert', '지금은 저장할 농장이 없어요', '백업에서 먼저 복구해요'); return; }
    try {
      const blob = new Blob([curJSON()], { type: 'application/json' }), url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = fileName(); a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      SET.lastExp = Date.now(); saveSet();
      toast('file-down', '세이브 파일을 저장했어요', '다운로드 폴더를 확인해요');
    } catch (e) { toast('triangle-alert', '파일로 저장하지 못했어요', '코드 복사를 써 주세요'); }
  }
  function appCopy() {
    if (XS.corrupt && TITLE) { toast('triangle-alert', '지금은 저장할 농장이 없어요', '백업에서 먼저 복구해요'); return; }
    const c = curCode(), ta = $$('code'); if (ta) ta.value = c;
    SET.lastExp = Date.now(); saveSet();
    copyText(c, '세이브 코드를 복사했어요', '메모나 메신저(나에게 보내기)에 붙여 넣어 보관해요');
  }
  function appShare() {
    if (XS.corrupt && TITLE) return;
    const c = curCode();
    try {
      navigator.share({ title: '말랑 우편부 농장 세이브', text: c }).then(() => { SET.lastExp = Date.now(); saveSet(); }, () => { });
    } catch (e) { appCopy(); }
  }
  function importFile(file) {
    if (!file) return;
    if (file.size > 8e6) { toast('triangle-alert', '파일이 너무 커요', '세이브 파일이 맞는지 확인해요'); return; }
    const rd = new FileReader();
    rd.onload = () => {
      const o = parseSaveText(rd.result);
      if (!o) { toast('triangle-alert', '세이브 파일이 아니에요', '말랑 농장에서 저장한 파일을 골라요'); return; }
      ask({ t: '이 세이브를 불러올까요?', d: `파일: Lv ${o.lv} · ${o.day || 1}일차<br>지금 농장은 자동 백업으로 남겨 둘게요.`, ok: '불러오기', ic: 'file-up' }, () => {
        if (!TITLE && !XS.corrupt) takeSnap('import');
        loadSaveStr(JSON.stringify(o));
      });
    };
    rd.onerror = () => toast('triangle-alert', '파일을 읽지 못했어요', '');
    rd.readAsText(file);
  }
  XS.parse = parseSaveText; XS.importText = t => { const o = parseSaveText(t); return o ? (loadSaveStr(JSON.stringify(o)), true) : false; };

  /* 스냅숏 시점: 플레이 10분마다 · 하루가 바뀔 때(직전 스냅숏에서 4분 넘게 지났으면) · 백업이 하나도 없으면 1분 뒤 */
  let snapDay = G.day, lastTick = performance.now();
  function snapTick() {
    const now = performance.now(), d = Math.min(2, (now - lastTick) / 1000); lastTick = now;
    if (TITLE || RESET || XS.corrupt || document.hidden) return;
    G.snapAcc += d;
    const none = !snapMeta().length;
    if (G.snapAcc >= 600 || (G.day !== snapDay && G.snapAcc >= 240) || (none && G.snapAcc >= 60)) takeSnap(G.day !== snapDay ? 'day' : 'time');
    snapDay = G.day;
  }

  /* 깨진 세이브 → 타이틀에서 백업 복구 제안 */
  if (typeof showTitle === 'function') {
    const _st = showTitle;
    showTitle = function () {
      const r = _st.apply(this, arguments);
      if (XS.corrupt && !XS.askedC) {
        XS.askedC = 1;
        setTimeout(() => {
          const m = snapMeta().find(x => readSnap(x.k));
          if (m) ask({ t: '저장 데이터를 읽지 못했어요', d: `기기 안의 자동 백업으로 되돌릴 수 있어요.<br><b>Lv ${m.lv} · ${m.day}일차</b> (${fmtT(m.t)})`, ok: '백업으로 복구', no: '새로 시작', ic: 'history' }, () => loadSaveStr(readSnap(m.k)));
          else ask({ t: '저장 데이터를 읽지 못했어요', d: '자동 백업이 없어요. 세이브 파일이나 코드가 있다면 설정 → 저장 데이터에서 불러와요.', ok: '설정 열기', no: '닫기', ic: 'triangle-alert' }, () => openModal('settings'));
        }, 400);
      }
      return r;
    };
  }

  /* ===================================================================
     2. 오류 기록
  =================================================================== */
  const ERRK = 'mallang-err';
  const errList = () => { try { const L = JSON.parse(LS.get(ERRK) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  function errPush(m, s) {
    try {
      const L = errList(), last = L[L.length - 1];
      if (last && last.m === m && Date.now() - last.t < 5000) return;
      L.push({ t: Date.now(), v: typeof VERSION !== 'undefined' ? VERSION : '', m: String(m).slice(0, 300), s: String(s || '').slice(0, 600) });
      LS.set(ERRK, JSON.stringify(L.slice(-8)));
    } catch (e) { }
  }
  /* 루프 밖(버튼 · 타이머)에서 난 오류도 기록 */
  addEventListener('error', e => { if (e && e.message) errPush(e.message, (e.error && e.error.stack) || `${e.filename || ''}:${e.lineno || ''}`); });
  addEventListener('unhandledrejection', e => { const r = e && e.reason; errPush('Promise: ' + (r && r.message || r), r && r.stack); });
  function errText() {
    const L = errList();
    const head = `말랑 우편부 농장 v${typeof VERSION !== 'undefined' ? VERSION : ''} · ${isApp() ? '앱' : 'web'} · ${innerWidth}x${innerHeight}@${devicePixelRatio || 1}\n${navigator.userAgent}\n`;
    return head + L.map((x, i) => `\n#${i + 1} ${new Date(x.t).toISOString()} v${x.v}\n${x.m}\n${x.s || ''}`).join('\n');
  }
  XS.errText = errText;

  /* ===================================================================
     3. 배터리 · 발열: 숨김/일시정지 때 완전 정지 · 프레임 제한 · 저사양 자동 절전
  =================================================================== */
  let halted = false, stopped = false, lastF = 0;
  const perf = { on: false, t0: 0, n: 0, sum: 0 };
  function halt() {
    if (halted) return; halted = true;
    try { if (!TITLE) save(); } catch (e) { }
    try { if (typeof AC !== 'undefined' && AC && AC.state === 'running') AC.suspend(); } catch (e) { }
  }
  function wake() {
    if (!halted || document.hidden) return; halted = false;
    try { if (typeof AC !== 'undefined' && AC && AC.state === 'suspended') AC.resume(); } catch (e) { }
    last = performance.now(); lastTick = performance.now();
    if (stopped) { stopped = false; requestAnimationFrame(loop); }
  }
  document.addEventListener('visibilitychange', () => document.hidden ? halt() : wake());
  /* Capacitor/Cordova 앱 이벤트(있으면) · 페이지 수명 주기 */
  document.addEventListener('pause', () => { halt(); }, false);
  document.addEventListener('resume', () => { setTimeout(wake, 0); }, false);
  document.addEventListener('freeze', halt);
  addEventListener('pagehide', halt);
  addEventListener('pageshow', () => wake());
  addEventListener('focus', () => wake());
  addEventListener('pointerdown', () => { if (halted && !document.hidden) wake(); }, true);
  XS.halted = () => halted; XS.stopped = () => stopped;

  const _loop = loop;
  loop = function (now) {
    if (halted) { stopped = true; return; }
    if (SET.fps === 30 && now - lastF < 1000 / 30 - 5) { requestAnimationFrame(loop); return; }
    if (perf.on && !TITLE) {
      if (!perf.t0) perf.t0 = now;
      else if (now - perf.t0 > 1000 && lastF) { perf.sum += now - lastF; perf.n++; }
      if (now - perf.t0 > 6000) perfDone();
    }
    lastF = now;
    return _loop.call(this, now);
  };
  function lowEnd(why) {
    SET.q = 'low'; SET.fps = 30; SET.perfChk = 1; saveSet();
    try { resize(); } catch (e) { }
    toast('battery-medium', '절전 모드로 바꿨어요', '화질 절전 · 30프레임 · 설정에서 바꿀 수 있어요');
    XS.lowWhy = why;
  }
  function perfDone() {
    perf.on = false;
    const avg = perf.n ? perf.sum / perf.n : 0;
    XS.perfAvg = avg;
    if (SET.perfChk) return;
    if (avg > 25 && SET.q === 'high' && SET.fps === 60) lowEnd('frame ' + avg.toFixed(1) + 'ms');
    else { SET.perfChk = 1; saveSet(); }
  }
  /* 처음 한 번만 · 사용자가 화질/프레임을 바꾼 적 없을 때(기본값 '높음' · 60) · 휴대폰 같은 터치 기기 */
  function perfStart(force) {
    if (SET.perfChk || SET.q !== 'high' || SET.fps !== 60) return;
    if (!force && (!AUTO || !isTouch())) return;
    if ((navigator.hardwareConcurrency || 8) <= 4) { lowEnd('cores ' + navigator.hardwareConcurrency); return; }
    perf.on = true; perf.t0 = 0; perf.n = 0; perf.sum = 0;
  }
  XS.perfTest = () => { SET.perfChk = 0; perfStart(true); };

  /* ===================================================================
     4. 글자 · 버튼 크기
     zoom 으로 HUD · 창 · 대화창을 키움. 좁은 화면에서는 유효 폭이 HUD 300px · 창 320px 밑으로 안 내려가게 상한
  =================================================================== */
  const UIZ = [1, 1.15, 1.3];
  function applyUI() {
    const z = UIZ[SET.ui] || 1, W = innerWidth, H = innerHeight;
    const zh = Math.max(1, Math.min(z, W / 300, H / 420)), zm = Math.max(1, Math.min(z, W / 320, H / 420));
    const B = document.body;
    B.classList.toggle('xzon', z > 1);
    B.style.setProperty('--xzh', zh.toFixed(3));
    B.style.setProperty('--xzm', zm.toFixed(3));
    trK = ''; try { fitK = ''; fitHUD(); } catch (e) { }
  }
  /* 위 오른쪽 재화 줄: 키운 크기로 한 줄에 안 들어가면(설정 버튼이 아래로 밀리면) 그 줄만 조금씩 줄임 */
  let trK = '';
  if (typeof fitHUD === 'function') {
    const _fit = fitHUD;
    fitHUD = function () {
      const tr = $$('tr'), tl = $$('tl'), a = $$('achbtn'), b = $$('setbtn'), lv = $$('lvl'), tk = $$('tankchip'), tc = tl && tl.querySelector('.tlc');
      if (!tr || !tl || !a || !b || !SET.ui) { if (tr && tr.style.zoom) { tr.style.zoom = ''; if (tl) tl.style.zoom = ''; fitK = ''; } return _fit.apply(this, arguments); }
      const k = innerWidth + '|' + $$('coins').textContent + '|' + $$('tix').textContent + '|' + $$('gears').textContent + '|' + SET.ui;
      if (k === trK) return;
      trK = k;
      const z0 = +getComputedStyle(document.body).getPropertyValue('--xzh') || 1;
      const sep = (p, q) => { if (!p || !q) return true; const A = p.getBoundingClientRect(), B = q.getBoundingClientRect(); return A.right + 2 <= B.left || B.right + 2 <= A.left || A.bottom <= B.top || B.bottom <= A.top; };
      const ok = () => b.offsetTop <= a.offsetTop + 4 && sep(lv, tr.querySelector('.currow')) && sep(tc, tk) && sep(tc, tr.querySelector('.currow'));
      /* 위 줄(레벨 · 날짜 · 재화)은 같은 크기로 함께 줄임 */
      for (let z = z0; ; z = Math.max(1, z - .05)) {
        tr.style.zoom = tl.style.zoom = z.toFixed(3); fitK = ''; _fit.apply(this, arguments);
        if (ok() || z <= 1) break;
      }
    };
  }
  addEventListener('resize', () => { if (SET.ui) applyUI(); });
  XS.applyUI = applyUI;

  /* 손가락 탭: 조금 흔들려도 탭으로 · 밭 가장자리/로봇 판정 살짝 넓힘 (터치일 때만) */
  let ptype = 'mouse', tapTouch = false;
  cv.addEventListener('pointerdown', e => { ptype = e.pointerType || 'mouse'; }, true);
  cv.addEventListener('pointerup', e => { if (e.pointerType === 'touch' && moved >= 10 && moved < 18 && ptrs.size <= 1) moved = 9; }, true);
  if (typeof fldHit === 'function') {
    const _fh = fldHit;
    fldHit = function (x, y) {
      const i = _fh.call(this, x, y);
      if (i >= 0 || !tapTouch) return i;
      const t = .24;
      for (const [dx, dy] of [[t, 0], [-t, 0], [0, t], [0, -t]]) { const j = _fh.call(this, x + dx, y + dy); if (j >= 0) return j; }
      return -1;
    };
  }
  if (typeof onTap === 'function') {
    const _ot = onTap;
    onTap = function (sx, sy) {
      tapTouch = ptype === 'touch';
      try {
        if (tapTouch && !(typeof DECO_M !== 'undefined' && DECO_M.on) && !(typeof DLG !== 'undefined' && DLG)) {
          const w = toWorld(sx, sy);
          /* 정확히 밭 칸 위면 그대로. 아니면 가까운 로봇/주민 쪽으로 탭 위치를 옮겨 줌 (원래 판정 순서는 그대로) */
          if (_fhRaw(w.x, w.y) < 0) {
            const near = (o, rx, top) => o && o.vis && Math.abs(w.x - o.x) < rx && w.y < o.y + .4 && w.y > o.y - top;
            const exact = (o, rx, top) => Math.abs(w.x - o.x) < rx && w.y < o.y + .15 && w.y > o.y - top;
            let tgt = null;
            for (const k in R) { const W = R[k]; if (near(W, .68, 1.75)) { if (exact(W, .45, 1.5)) { tgt = null; break; } tgt = tgt || W; } }
            if (!tgt) for (const k in PPL) { const p = PPL[k]; if (near(p, .62, 1.65) && !exact(p, .4, 1.4)) { tgt = p; break; } }
            if (tgt) { const s = toScreen(tgt.x, tgt.y - .6); sx = s.x; sy = s.y; }
          }
        }
        return _ot.call(this, sx, sy);
      } finally { tapTouch = false; }
    };
  }
  const _fhRaw = (x, y) => { const was = tapTouch; tapTouch = false; try { return fldHit(x, y); } finally { tapTouch = was; } };

  /* ===================================================================
     12. 아이콘만 있는 버튼: aria-label · 길게 눌러 설명
  =================================================================== */
  const LBL = { achbtn: '업적', setbtn: '설정', wclose: '닫기', tankchip: '물탱크 · 눌러서 물탱크로 이동', storechip: '창고 · 눌러서 시장 열기', tl: '농장 레벨 · 눌러서 미션 보기', lvl: '농장 레벨' };
  function labelAll(root) {
    try {
      for (const id in LBL) { const e = $$(id); if (e && !e.getAttribute('aria-label')) { e.setAttribute('aria-label', LBL[id]); e.dataset.xtip = LBL[id]; } }
      (root || document).querySelectorAll('button[title]:not([aria-label]),.cur[title]:not([aria-label])').forEach(b => {
        const t = b.getAttribute('title'); if (!t) return;
        if (!b.textContent.trim() || b.classList.contains('cur') || b.classList.contains('uihq')) { b.setAttribute('aria-label', t); b.dataset.xtip = t.replace(/\s*\([^)]*\)\s*$/, ''); }
      });
    } catch (e) { }
  }
  let lpT = 0, lpEl = null, lpX = 0, lpY = 0, tipShownAt = 0, tipEl = null;
  function hideLP() { if (tipEl) { tipEl.remove(); tipEl = null; } }
  function showLP(el) {
    hideLP();
    const txt = el.dataset.xtip || el.getAttribute('aria-label') || el.title; if (!txt) return;
    const r = el.getBoundingClientRect();
    const d = document.createElement('div'); d.id = 'xslp'; d.textContent = txt; document.body.appendChild(d);
    const w = d.offsetWidth, h = d.offsetHeight;
    let x = r.left + r.width / 2 - w / 2; x = Math.max(6, Math.min(innerWidth - w - 6, x));
    let y = r.bottom + 8; if (y + h > innerHeight - 6) y = r.top - h - 8;
    d.style.left = x + 'px'; d.style.top = y + 'px';
    tipEl = d; tipShownAt = Date.now();
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { }
    setTimeout(() => { if (tipEl === d) hideLP(); }, 2200);
  }
  addEventListener('pointerdown', e => {
    hideLP(); clearTimeout(lpT); lpEl = null;
    if (e.pointerType !== 'touch') return;
    const el = e.target.closest && e.target.closest('[data-xtip]'); if (!el) return;
    lpEl = el; lpX = e.clientX; lpY = e.clientY;
    lpT = setTimeout(() => { if (lpEl === el) showLP(el); }, 500);
  }, true);
  addEventListener('pointermove', e => { if (lpEl && Math.abs(e.clientX - lpX) + Math.abs(e.clientY - lpY) > 12) { clearTimeout(lpT); lpEl = null; } }, true);
  addEventListener('pointerup', () => { clearTimeout(lpT); lpEl = null; }, true);
  addEventListener('pointercancel', () => { clearTimeout(lpT); lpEl = null; }, true);
  /* 길게 눌러 설명을 봤으면 그 뒤 클릭은 무시 */
  addEventListener('click', e => { if (tipShownAt && Date.now() - tipShownAt < 700) { e.stopPropagation(); e.preventDefault(); tipShownAt = 0; } }, true);
  addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('[data-xtip]')) e.preventDefault(); }, true);

  /* ===================================================================
     10. 처음 만나는 기능 안내 · 11. 도움말 모음
  =================================================================== */
  const TIPS = {
    field: { t: '밭 배정', ic: 'sprout', s: '로봇에게 일할 밭 맡기기', l: ['물 주기 · 수확 · 씨앗 심기 로봇은 <b>맡은 밭</b>에서만 일해요.', '밭 번호를 눌러 로봇을 맡겨요. 한 로봇에게 여러 밭을 맡길 수도 있어요.', '밭이 안 정해진 로봇은 집 앞에서 기다려요.'] },
    syn: { t: '팀 시너지', ic: 'hand-heart', s: '함께 있으면 켜지는 보너스', l: ['정해진 로봇들이 함께 있으면 <b>시너지</b>가 켜져요.', '멤버 모두 Lv 10 이상이어야 하고, 3~4대 시너지는 ★2 이상도 필요해요.', '켜진 시너지는 속도 · 적재 · 행운을 올려 줘요.'] },
    equip: { t: '장비', ic: 'gem', s: '모자 · 도구 · 등', l: ['로봇마다 <b>모자 · 도구 · 등</b> 칸이 하나씩 있어요.', '칸을 누르고 장비를 고르면 능력치와 특수 효과가 붙어요.', '장비는 뽑기에서 얻고, 가방에서 살펴볼 수 있어요.'] },
    week: { t: '주간 보드', ic: 'calendar-check', s: '7일 과제 · 보상 고르기', l: ['7일 동안 과제를 채우면 <b>점수</b>가 쌓여요.', '점수 구간마다 보상 하나를 골라 받아요.', '혼자 하는 보드라 경쟁은 없어요. 7일마다 새 과제가 와요.'] },
    bug: { t: '곤충 채집', ic: 'bug', s: '반짝이는 곤충 잡기', l: ['가끔 <b>반짝이는 곤충</b>이 날아다녀요. 눌러서 잡아 봐요.', '줄어드는 고리가 가운데 고리와 겹칠 때 눌러요.', '잡은 곤충은 도감에 모이고, 팔거나 기증할 수 있어요.'] },
    sea: { t: '바닷가 마을', ic: 'waves', s: '바다낚시 · 부두', l: ['지도 오른쪽 끝에 <b>바닷가 마을</b>이 열렸어요.', '바다낚시를 하고, 부두와 새 건물을 둘러봐요.', '화면을 끌어서 오른쪽으로 가 봐요.'] },
    skin: { t: '스킨', ic: 'palette', s: '로봇 모습 바꾸기', l: ['스킨을 바꾸면 <b>월드 · 아이콘 · 도감</b> 모습이 모두 바뀌어요.', '각성 · 업적으로 열리거나 코인과 부품으로 사요.', '언제든 기본 스킨으로 돌아갈 수 있어요.'] },
    all: { t: '모두 받기', ic: 'gift', s: '보상 한 번에 받기', l: ['받을 보상이 두 개 이상이면 <b>모두 받기</b>가 나타나요.', '미션 · 목표 · 주간 보드 보상을 한 번에 받아요.'] }
  };
  const TIPORD = ['field', 'syn', 'equip', 'week', 'bug', 'sea', 'skin', 'all'];
  let tipBox = null, tipWait = 0;
  function closeTip() { if (!tipBox) return; const h = tipBox; tipBox = null; h.classList.add('out'); setTimeout(() => h.remove(), 140); }
  function busy() {
    return (typeof TITLE !== 'undefined' && TITLE) || (typeof DLG !== 'undefined' && DLG) || $$('uihelp') ||
      ($$('ask') && $$('ask').classList.contains('on')) || ($$('reveal') && $$('reveal').classList.contains('on')) || document.body.classList.contains('photo') ||
      ($$('toasts') && $$('toasts').children.length > 0);
  }
  function openTip(k, manual) {
    const T = TIPS[k]; if (!T) return false;
    if (!manual && busy()) return false;
    if (tipBox) tipBox.remove();
    const old = $$('uihelp'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'uihelp'; d.className = 'xstip';
    d.innerHTML = `<div class="uihb paper" role="dialog" aria-label="${esc(T.t)}"><div class="uihh">${I(T.ic)}<b>${manual ? '' : '처음 만나요 · '}${T.t}</b></div><ol class="uihs xsl">${T.l.map((x, i) => `<li><span class="uihn">${i + 1}</span><div><p>${x}</p></div></li>`).join('')}</ol><button class="btn gold" id="uihok">${I('check')}알겠어요!</button></div>`;
    d.onclick = e => { if (e.target === d) closeTip(); };
    d.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(d); tipBox = d;
    d.querySelector('#uihok').onclick = closeTip;
    try { sfx('open'); } catch (e) { }
    return true;
  }
  addEventListener('keydown', e => { if (tipBox && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); e.stopImmediatePropagation(); closeTip(); } }, true);
  /* 처음 만나면 한 번: 바쁘면 조금 뒤에 다시 */
  function want(k, cond, tries) {
    if (!AUTO || !G || !G.seenTip || G.seenTip[k] || tipBox) return;
    if (cond && !cond()) return;
    if (openTip(k)) { G.seenTip[k] = 1; try { save(); } catch (e) { } return; }
    tries = (tries || 0) + 1; if (tries > 14) return;
    clearTimeout(tipWait); tipWait = setTimeout(() => want(k, cond, tries), 900);
  }
  XS.tip = openTip; XS.want = want; XS.TIPS = TIPS;

  function modalTips() {
    if (!modal || TITLE) return;
    const B = $$('wbody'); if (!B) return;
    const m = modal, still = () => modal === m;
    if (B.querySelector('.fl-fbots,.fl-bcard')) return want('field', still);
    if (m === 'team' && B.querySelector('.bx-syn')) return want('syn', still);
    if (m === 'bot' && typeof botTab !== 'undefined') { if (botTab === 'gear') return want('equip', () => modal === 'bot' && botTab === 'gear'); if (botTab === 'skin') return want('skin', () => modal === 'bot' && botTab === 'skin'); }
    if (m === 'missions' && B.querySelector('.wkhd')) return want('week', still);
  }
  function worldTips() {
    if (TITLE || modal) return;
    try { if (G.built.sea && cam.x > 60 && !G.seenTip.sea) return want('sea'); } catch (e) { }
    try { if (window.FUN && FUN.wb && FUN.wb() && !G.seenTip.bug) return want('bug'); } catch (e) { }
    const fa = $$('funall'); if (fa && fa.offsetParent && !G.seenTip.all) return want('all');
  }

  /* 도움말 모음 창 */
  const WHELP = [['craft', '공방 안내', 'cooking-pot', '기계 · 재료 · 주문'], ['market', '시장 안내', 'store', '시세 · 출하 · 배달'], ['fish', '낚시 안내', 'fish', '던지기 · 초록 구간']];
  function helpHTML() {
    const card = (attr, ic, t, s, nw) => `<button class="xs-hc" ${attr}><span class="xs-hi">${I(ic)}</span><span class="xs-ht"><b>${t}</b><small>${s}</small></span>${nw ? '<i class="xs-new">NEW</i>' : ''}</button>`;
    return `<div class="xs-help"><div class="bnote">${I('book-open')}<span>안내를 눌러 언제든 다시 볼 수 있어요</span></div>`
      + `<div class="sec">창 안내</div><div class="xs-hgrid">${WHELP.map(([k, t, ic, s]) => card(`data-xh="${k}"`, ic, t, s)).join('')}</div>`
      + `<div class="sec">기능 안내</div><div class="xs-hgrid">${TIPORD.map(k => card(`data-xt="${k}"`, TIPS[k].ic, TIPS[k].t, TIPS[k].s, !(G.seenTip && G.seenTip[k]))).join('')}</div>`
      + `<div class="sec">조작</div><div class="xs-keys">화면 끌기 · 두 손가락 확대 · 빈 밭 누르기(심기) · 밭 누르기(물 · 수확)<br>아이콘 버튼은 <b>길게 누르면</b> 이름이 나와요</div></div>`;
  }
  function bindHelp(B) {
    B.querySelectorAll('[data-xh]').forEach(b => b.onclick = () => { try { window.uiState.open(b.dataset.xh); } catch (e) { } });
    B.querySelectorAll('[data-xt]').forEach(b => b.onclick = () => { const k = b.dataset.xt; openTip(k, true); if (!G.seenTip[k]) { G.seenTip[k] = 1; b.querySelector('.xs-new') && b.querySelector('.xs-new').remove(); } });
  }

  /* ===================================================================
     설정 창 · 도움말 창 (renderModal 감싸기)
  =================================================================== */
  function setHTML() {
    const L = errList(), meta = snapMeta(), app = isApp(), canShare = app && !!navigator.share;
    const exp = app
      ? `<button class="btn blue sm" id="xscopy">${I('copy')}코드 복사</button>${canShare ? `<button class="btn gray sm" id="xsshare">${I('share-2')}공유</button>` : ''}`
      : `<button class="btn blue sm" id="xsfsave">${I('file-down')}파일로 저장</button>`;
    const snaps = meta.length
      ? meta.map(m => `<div class="xs-snap"><span class="xs-si">${I('history')}</span><span class="xs-st"><b>Lv ${m.lv} · ${m.day}일차</b><small>${fmtT(m.t)}</small></span><button class="btn gray sm" data-xsr="${m.k}">복원</button></div>`).join('')
      : `<div class="xs-empty">아직 백업이 없어요 · 플레이 10분마다, 하루가 지날 때 저절로 만들어요</div>`;
    return {
      save: `<div class="xs-save"><div class="row xs-row">${exp}<button class="btn gray sm" id="xsfload">${I('file-up')}파일 불러오기</button><input type="file" id="xsfile" accept=".json,.txt,application/json,text/plain" hidden></div>`
        + `<div class="xs-warn">${I('triangle-alert')}<span>앱을 지우면 세이브도 지워져요 — 가끔 ${app ? '코드를 복사해' : '파일로 저장해'} 두세요${SET.lastExp ? `<small>마지막 저장 ${fmtT(SET.lastExp)}</small>` : ''}</span></div>`
        + `<div class="sec">자동 백업 · 기기 안에 최근 ${meta.length && meta[0].n > 300000 ? 2 : 3}개</div><div class="xs-snaps">${snaps}</div>`
        + (TITLE || XS.corrupt ? '' : `<div class="row xs-row"><button class="btn gray sm" id="xssnap">${I('history')}지금 백업</button></div>`) + `</div>`,
      disp: `<div class="lrow xs-lrow"><span>${I('gauge')}프레임 제한</span><div class="seg">${[60, 30].map(v => `<button data-xfps="${v}" class="${SET.fps === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>`
        + `<div class="lrow xs-lrow xs-wide"><span>${I('a-large-small')}글자·버튼 크기</span><div class="seg">${['보통', '크게', '아주 크게'].map((n, i) => `<button data-xui="${i}" class="${SET.ui === i ? 'on' : ''}">${n}</button>`).join('')}</div></div>`,
      misc: `<div class="sec">도움 · 문제 해결</div>`
        + `<div class="lrow xs-lrow"><span>${I('book-open')}도움말 모음</span><button class="btn gray sm" id="xshelp">열기</button></div>`
        + `<div class="lrow xs-lrow"><span>${I('bug')}오류 기록 (${L.length}개)</span><div class="xs-btns"><button class="btn gray sm" id="xserrc"${L.length ? '' : ' disabled'}>${I('copy')}복사</button><button class="btn ghost sm" id="xserrx"${L.length ? '' : ' disabled'}>${I('trash-2')}지우기</button></div></div>`
        + (L.length ? `<div class="xs-errnote">문제가 생기면 [복사]를 눌러 개발자에게 보내 주세요 · 최근 ${L.length}개</div>` : '')
    };
  }
  function bindSet(B) {
    const on = (id, f) => { const e = $$(id); if (e) e.onclick = f; };
    on('xsfsave', exportFile); on('xscopy', appCopy); on('xsshare', appShare);
    on('xsfload', () => { const f = $$('xsfile'); if (f) { f.value = ''; f.click(); } });
    const fi = $$('xsfile'); if (fi) fi.onchange = () => importFile(fi.files && fi.files[0]);
    on('xssnap', () => { if (takeSnap('manual')) { toast('history', '지금 상태를 백업했어요', `Lv ${G.lv} · ${G.day}일차`); renderModal(); } else toast('triangle-alert', '백업하지 못했어요', '저장 공간이 모자라요'); });
    B.querySelectorAll('[data-xsr]').forEach(b => b.onclick = () => restoreSnap(b.dataset.xsr));
    B.querySelectorAll('[data-xfps]').forEach(b => b.onclick = () => { SET.fps = +b.dataset.xfps; SET.perfChk = 1; saveSet(); renderModal(); });
    B.querySelectorAll('[data-xui]').forEach(b => b.onclick = () => { SET.ui = +b.dataset.xui; saveSet(); applyUI(); renderModal(); });
    on('xshelp', () => openModal('help'));
    on('xserrc', () => copyText(errText(), '오류 기록을 복사했어요', '메일이나 메신저에 붙여 넣어 보내 주세요'));
    on('xserrx', () => ask({ t: '오류 기록을 지울까요?', d: '복사해 두지 않았다면 되돌릴 수 없어요.', ok: '지우기', danger: 1 }, () => { LS.del(ERRK); renderModal(); }));
    /* 화질을 직접 고르면 자동 절전 검사는 하지 않음 */
    B.querySelectorAll('[data-q]').forEach(b => { const o = b.onclick; b.onclick = function () { SET.perfChk = 1; return o && o.apply(this, arguments); }; });
  }
  const _rm = renderModal;
  renderModal = function () {
    if (modal === 'help') {
      mver = VER;
      const B = $$('wbody');
      $$('wtitle').innerHTML = I('book-open') + '도움말 모음';
      if (B) { B.innerHTML = helpHTML(); bindHelp(B); }
      return;
    }
    const r = _rm.apply(this, arguments);
    try {
      const B = $$('wbody');
      if (modal === 'settings' && B && !B.querySelector('.xs-save')) {
        const H = setHTML();
        const code = $$('code'); if (code) code.insertAdjacentHTML('afterend', H.save);
        const q = B.querySelector('[data-q]'), qrow = q && q.closest('.lrow'); if (qrow) qrow.insertAdjacentHTML('afterend', H.disp);
        const secs = [...B.querySelectorAll('.set > .sec')], ctl = secs.find(s => s.textContent.trim() === '조작');
        if (ctl) ctl.insertAdjacentHTML('beforebegin', H.misc); else { const set = B.querySelector('.set'); if (set) set.insertAdjacentHTML('beforeend', H.misc); }
        bindSet(B);
      }
      if (B) labelAll(B.parentNode);
      modalTips();
    } catch (e) { console.error(e); }
    return r;
  };

  /* ===================================================================
     25. 한 손 조작: 하단 오른쪽 「더보기」 (휴대폰 세로 화면에서만)
     하단 메뉴 7칸은 360px 에서 이미 꽉 차서 칸을 늘리지 않고, 작물 칸 오른쪽 끝(엄지 닿는 곳)에 작은 버튼 하나
  =================================================================== */
  const more = document.createElement('button');
  more.id = 'xsmore'; more.className = 'hud'; more.type = 'button';
  more.setAttribute('aria-label', '더보기 · 업적 · 설정 · 도움말'); more.dataset.xtip = '더보기 · 업적 · 설정 · 도움말';
  more.innerHTML = `${I('ellipsis')}<em>더보기</em>`;
  document.body.appendChild(more);
  document.body.classList.add('xsm');
  let pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; more.classList.remove('on'); } }
  function openPop() {
    if (pop) { closePop(); return; }
    pop = document.createElement('div'); pop.id = 'xspop'; pop.className = 'hud';
    const it = [['ach', 'trophy', '업적'], ['settings', 'settings', '설정'], ['help', 'book-open', '도움말']];
    pop.innerHTML = it.map(([m, ic, n]) => `<button type="button" data-xm="${m}">${I(ic)}<span>${n}</span></button>`).join('');
    pop.querySelectorAll('[data-xm]').forEach(b => b.onclick = e => { e.stopPropagation(); closePop(); openModal(b.dataset.xm); });
    pop.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(pop); more.classList.add('on');
    try { sfx('open'); } catch (e) { }
  }
  more.onclick = e => { e.stopPropagation(); openPop(); };
  more.addEventListener('pointerdown', e => e.stopPropagation());
  addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && e.target !== more) closePop(); });
  XS.more = openPop;

  /* ===================================================================
     주기 작업: HUD 갱신(0.2초)에 얹되 실제 일은 1초에 한 번
  =================================================================== */
  let slowT = 0, decoWas = null;
  const _uh = updHUD;
  updHUD = function () {
    const r = _uh.apply(this, arguments);
    const now = performance.now();
    if (now - slowT < 1000) return r;
    slowT = now;
    try { snapTick(); } catch (e) { }
    try { worldTips(); } catch (e) { }
    try { const d = typeof DECO_M !== 'undefined' && DECO_M.on; if (d !== decoWas) { decoWas = d; document.body.classList.toggle('xsdeco', !!d); if (d) closePop(); } } catch (e) { }
    return r;
  };

  /* 게임 시작(타이틀 → 농장) 때: 저사양 검사 · 라벨 */
  if (typeof hideTitle === 'function') {
    const _ht = hideTitle;
    hideTitle = function () {
      const r = _ht.apply(this, arguments);
      try { ensureG(); lastTick = performance.now(); snapDay = G.day; setTimeout(() => perfStart(false), 1500); labelAll(); } catch (e) { }
      return r;
    };
  }
  labelAll();
  if (SET.ui) applyUI();
})();
