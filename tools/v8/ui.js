/* ===================================================================
   v8 UI: HUD 접기/펼치기 (로봇 · 목표/퀘스트 · 작물 칸) · 창 도움말(공방 안내 등)
   상태는 게임 저장과 따로 localStorage 'mallang_ui' 에 둠
=================================================================== */
(function () {
  const UKEY = 'mallang_ui';
  let U = {};
  try { U = JSON.parse(localStorage.getItem(UKEY) || '{}') || {}; } catch (e) { U = {}; }
  if (typeof U !== 'object') U = {};
  U.c = U.c || {}; U.seen = U.seen || {};
  const usave = () => { try { localStorage.setItem(UKEY, JSON.stringify(U)); } catch (e) { } };
  const isMob = () => { try { return matchMedia('(max-width:720px), (pointer:coarse)').matches; } catch (e) { return false; } };
  const isLand = () => { try { return matchMedia('(max-height:560px) and (min-width:721px)').matches; } catch (e) { return false; } };
  const botN = () => (typeof G !== 'undefined' && G && G.bots) ? Object.keys(G.bots).length : 0;
  /* 접힘 여부: 사용자가 직접 정한 값이 있으면 그것, 없으면 기본값 (모바일에서 로봇이 4대보다 많으면 로봇 칸만 접힘) */
  function isC(p) {
    if (U.c[p] !== undefined) return !!U.c[p];
    if (p === 'party') return isMob() && botN() > 4;
    if (p === 'quests') return isLand();   /* 가로로 낮은 화면: 자리가 없어 원래 숨기던 칸 → 접힌 알약으로 보여 줌 */
    return false;
  }

  /* 도트 화살표 (4×7 픽셀) */
  const CHV = ['X...', 'XX..', '.XX.', '..XX', '.XX.', 'XX..', 'X...'];
  function chev(dir) {
    let pts = [];
    CHV.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') pts.push([x, y]); }));
    let w = 4, h = 7;
    if (dir === 'l') pts = pts.map(([x, y]) => [3 - x, y]);
    if (dir === 'd') { pts = pts.map(([x, y]) => [y, x]); w = 7; h = 4; }
    if (dir === 'u') { pts = pts.map(([x, y]) => [y, 3 - x]); w = 7; h = 4; }
    return `<svg class="uichv" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}" shape-rendering="crispEdges" aria-hidden="true">${pts.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`).join('')}</svg>`;
  }

  /* 펼치기/접기: 짧은 애니메이션 후 상태 반영 */
  const RENDER = { party: () => renderParty(), quests: () => renderQuests(), hotbar: () => renderHotbar() };
  function toggle(p) {
    const el = document.getElementById(p); if (!el) return;
    const toC = !isC(p);
    U.c[p] = toC ? 1 : 0; usave();
    try { if (typeof sfx === 'function') sfx('open'); } catch (e) { }
    if (toC) {
      el.classList.add('uiout');
      setTimeout(() => { el.classList.remove('uiout'); RENDER[p](); }, 130);
    } else {
      RENDER[p]();
      el.classList.add('uiin'); clearTimeout(el._uiT);
      el._uiT = setTimeout(() => el.classList.remove('uiin'), 260);
    }
  }
  function mkTg(p, html, title) {
    const b = document.createElement('button');
    b.className = 'uitg'; b.id = 'uitg-' + p; b.type = 'button'; b.title = title; b.setAttribute('aria-expanded', isC(p) ? 'false' : 'true');
    b.innerHTML = html;
    b.onclick = e => { e.stopPropagation(); toggle(p); };
    b.onpointerdown = e => e.stopPropagation();
    return b;
  }

  /* ---------- 로봇 칸 ---------- */
  function botAlert() {
    if (!G || !G.bots) return 0;
    let n = 0;
    for (const k in G.bots) { const b = G.bots[k]; if (b.pts > 0 || b.bat < 20 || !JOBS[b.job]) n++; }
    return n;
  }
  function partyTg() {
    const c = isC('party'), n = botN(), a = botAlert();
    return `<span class="uii">${I('bot')}</span><b class="uin">${n}</b>${c && a ? '<i class="uiex">!</i>' : ''}${chev(c ? 'r' : 'l')}`;
  }
  const _rp = renderParty;
  renderParty = function () {
    const r = _rp.apply(this, arguments);
    try {
      const el = document.getElementById('party'); if (!el) return r;
      const c = isC('party');
      el.classList.toggle('uicz', c);
      if (botN() < 2 && !c) return r;
      el.insertBefore(mkTg('party', partyTg(), c ? '로봇 펼치기' : '로봇 접기'), el.firstChild);
    } catch (e) { }
    return r;
  };

  /* ---------- 목표 · 퀘스트 ---------- */
  function questTg() {
    const c = isC('quests'), box = document.getElementById('quests');
    if (!c) return `<span class="uil">접기</span>${chev('u')}`;
    let h = '', ready = false;
    try {
      if (G.goal) { const p = goalP(G.goal); h += `<span class="uip">${I('flag')}<b>${Math.min(p, G.goal.n).toLocaleString()}/${G.goal.n.toLocaleString()}</b></span>`; if (p >= G.goal.n) ready = true; }
    } catch (e) { }
    const tk = box && box.querySelector('#qtrk');
    if (tk) {
      const qn = tk.querySelector('.qtn');
      h += (h ? '<span class="uidot">·</span>' : '') + `<span class="uip">${I('scroll')}<b>${qn ? qn.textContent.trim() : '퀘스트'}</b></span>`;
      if (tk.classList.contains('done') || tk.querySelector('.qex')) ready = true;
    }
    if (!h) h = `<span class="uil">목표</span>`;
    return h + (ready ? '<i class="uiex">!</i>' : '') + chev('d');
  }
  const _rq = renderQuests;
  renderQuests = function () {
    const r = _rq.apply(this, arguments);
    try {
      const el = document.getElementById('quests'); if (!el) return r;
      const c = isC('quests');
      if (!el.querySelector('.goal')) { el.classList.remove('uicz'); return r; }
      el.classList.toggle('uicz', c);
      el.insertBefore(mkTg('quests', questTg(), c ? '목표 · 퀘스트 펼치기' : '목표 · 퀘스트 접기'), el.firstChild);
    } catch (e) { }
    return r;
  };

  /* ---------- 작물 칸 ---------- */
  const _rh = renderHotbar;
  renderHotbar = function () {
    const r = _rh.apply(this, arguments);
    try {
      const el = document.getElementById('hotbar'); if (!el) return r;
      const c = isC('hotbar');
      el.classList.toggle('uicz', c);
      let inner = chev(c ? 'r' : 'l');
      if (c) {
        const img = (typeof TH !== 'undefined' && TH.crop && TH.crop[G.sel]) ? `<img src="${TH.crop[G.sel]}" alt="">` : '';
        let nb = 0; try { for (let f = 0; f < 3; f++) if (fldBuilt(f)) nb++; } catch (e) { }
        const fl = (nb > 1 && typeof G.fcur === 'number') ? `<span class="uifn">밭${G.fcur + 1}</span>` : '';
        inner = `<span class="uicr">${img}${fl}</span>` + inner;
      }
      el.insertBefore(mkTg('hotbar', inner, c ? '작물 칸 펼치기' : '작물 칸 접기'), el.firstChild);
    } catch (e) { }
    return r;
  };

  /* 로봇 주의 표시는 배터리가 계속 변하니 HUD 갱신 때 같이 */
  let lastA = -1;
  if (typeof updHUD === 'function') {
    const _uh = updHUD;
    updHUD = function () {
      const r = _uh.apply(this, arguments);
      try {
        if (isC('party')) { const a = botAlert() ? 1 : 0; if (a !== lastA) { lastA = a; const t = document.getElementById('uitg-party'); if (t) t.innerHTML = partyTg(); } }
      } catch (e) { }
      return r;
    };
  }
  /* 화면 크기·기기 바뀌면 기본값 다시 적용 (사용자가 직접 정한 건 유지) */
  let lastMob = isMob();
  let lastLand = isLand();
  addEventListener('resize', () => {
    const m = isMob(), l = isLand();
    if (m !== lastMob) { lastMob = m; try { renderParty(); } catch (e) { } }
    if (l !== lastLand) { lastLand = l; try { renderQuests(); } catch (e) { } }
  });

  /* ===================================================================
     창 도움말
  =================================================================== */
  const HELP = {
    craft: {
      t: '공방 안내', ic: 'cooking-pot', steps: [
        ['cog', '기계 고르기', '위 줄에서 기계를 골라요. 기계마다 만드는 것이 달라요. <b>NEW</b> 표시는 코인을 내고 설치할 수 있는 기계예요.'],
        ['sprout', '재료 넣고 만들기', '작물이나 물고기를 재료로 넣고 <b>만들기</b>를 눌러요. 예) 당근 3개 → 당근 주스'],
        ['clock', '기다렸다 받기', '다 될 때까지 시간이 걸려요. 창을 닫아도 계속 만들어요. 작업 칸이 차면 더 못 넣으니, 코인과 부품으로 칸을 3개까지 늘려요. 다 되면 <b>받기</b>!'],
        ['clipboard-list', '주문 · 사연 · 판매', '<b>주문</b> 탭에서 납품하면 코인과 경험치를 넉넉히 받아요. 마을 사연에도 쓰이고, 남으면 <b>보관함</b>에서 팔 수 있어요.']]
    },
    market: {
      t: '시장 안내', ic: 'store', steps: [
        ['trending-up', '매일 바뀌는 시세', '작물 값은 날마다 오르내려요. ▲는 비싼 날, ▼는 싼 날이에요.'],
        ['package-open', '출하 상자', '<b>출하</b>는 바로 팔지만 시세의 70%만 받아요. 창고가 가득 찼을 때 좋아요.'],
        ['truck', '시장 배달', '로봇에게 <b>시장 배달</b> 일을 맡기면 창고 작물을 시세 100%로 팔아 와요.']]
    },
    fish: {
      t: '낚시 안내', ic: 'fish', steps: [
        ['fish', '던지고 기다리기', '<b>던지기</b>를 누르고 기다려요. 찌가 쏙 들어가기 전에 당기면 물고기가 도망가요.'],
        ['hand', '초록 구간에서 누르기', '움직이는 표시가 <b>초록 구간</b>에 들어왔을 때 눌러요. 희귀한 물고기일수록 여러 번 맞혀야 하고, 3번 놓치면 줄이 끊겨요.'],
        ['sparkles', '장소 · 계절 · 시간', '연못과 강, 계절, 낮과 밤, 비 오는 날마다 나오는 물고기가 달라요. 낚싯대를 바꾸면 초록 구간이 넓어져요.'],
        ['coins', '쓰임새', '물고기는 공방 생선 그릴 재료, 주문과 사연에 쓰이고 보관함에서 팔 수도 있어요.']]
    }
  };
  let helpEl = null;
  function closeHelp() { if (!helpEl) return; const h = helpEl; helpEl = null; h.classList.add('out'); setTimeout(() => h.remove(), 140); }
  function openHelp(k) {
    const H = HELP[k]; if (!H) return;
    if (helpEl) helpEl.remove();
    const d = document.createElement('div'); d.id = 'uihelp';
    d.innerHTML = `<div class="uihb paper" role="dialog" aria-label="${H.t}"><div class="uihh">${I(H.ic)}<b>${H.t}</b></div><ol class="uihs">${H.steps.map(([ic, t, x], i) => `<li><span class="uihn">${i + 1}</span><span class="uihi">${I(ic)}</span><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ol><button class="btn gold" id="uihok">${I('check')}알겠어요!</button></div>`;
    d.onclick = e => { if (e.target === d) closeHelp(); };
    d.addEventListener('pointerdown', e => e.stopPropagation());
    document.body.appendChild(d); helpEl = d;
    d.querySelector('#uihok').onclick = closeHelp;
    try { if (typeof sfx === 'function') sfx('open'); } catch (e) { }
  }
  addEventListener('keydown', e => { if (helpEl && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); e.stopImmediatePropagation(); closeHelp(); } }, true);

  function addQ(onclick) {
    const wt = document.getElementById('wtitle'); if (!wt || wt.querySelector('.uihq')) return;
    const b = document.createElement('button'); b.className = 'uihq'; b.type = 'button'; b.title = '도움말'; b.textContent = '?';
    b.onclick = e => { e.stopPropagation(); onclick(); };
    wt.appendChild(b);
  }
  /* 공방: 기계 설명 한 줄 · 레시피 한 줄 */
  const nm = id => { try { return itemN(id); } catch (e) { return id; } };
  function craftLines(B) {
    if (typeof craftTab === 'undefined' || craftTab !== 'make' || !G.built.workshop) return;
    const M = MACHS.find(x => x.id === craftSel), own = M && G.mach[M.id];
    const sl = B.querySelector('.mslots');
    if (M && own && sl && !B.querySelector('.uimd')) {
      sl.insertAdjacentHTML('beforebegin', `<div class="uimd">${I(M.ic)}<span><b>${M.n}</b> · ${M.d} · 동시에 ${own.s}개까지 만들어요</span></div>`);
    }
    const L = GOODS.filter(g => g.m === craftSel), cards = B.querySelectorAll('.rgrid .rcard');
    if (cards.length !== L.length) return;
    cards.forEach((c, i) => {
      if (c.querySelector('.uirl')) return;
      const g = L[i], ins = Object.entries(g.in).map(([k, n]) => `${nm(k)} ${n}개`).join(' + ');
      const rt = c.querySelector('.rt'); if (!rt) return;
      rt.insertAdjacentHTML('afterend', `<div class="uirl">${ins} → <b>${g.n}</b></div>`);
    });
  }
  let autoT = 0;
  const _rm = renderModal;
  renderModal = function () {
    const r = _rm.apply(this, arguments);
    try {
      if (modal === 'craft') {
        const B = document.getElementById('wbody');
        if (B) craftLines(B);
        if (G.built && G.built.workshop) {
          addQ(() => openHelp('craft'));
          if (!U.seen.craft && !autoT) {
            /* 처음 공방을 열 때 한 번: 이야기 장면이 떠 있으면 끝난 뒤에 */
            const tryOpen = () => {
              autoT = 0;
              if (modal !== 'craft' || U.seen.craft) return;
              if (typeof DLG !== 'undefined' && DLG) { autoT = setTimeout(tryOpen, 500); return; }
              U.seen.craft = 1; usave(); openHelp('craft');
            };
            autoT = setTimeout(tryOpen, 220);
          }
        }
      } else if (modal === 'market') addQ(() => openHelp('market'));
      else if (modal === 'fish') addQ(() => openHelp('fish'));
      else if (modal === 'gacha') addQ(() => { const b = document.getElementById('rates'); if (b) b.click(); });
    } catch (e) { }
    return r;
  };
  if (typeof closeModal === 'function') { const _cm = closeModal; closeModal = function () { closeHelp(); return _cm.apply(this, arguments); }; }

  window.uiState = { get: () => U, open: openHelp, toggle };
  try { if (typeof G !== 'undefined' && G && !TITLE) { renderParty(); renderQuests(); renderHotbar(); } } catch (e) { }
})();
