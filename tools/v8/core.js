/* v8 코어: 창 다시 그릴 때 스크롤 위치 유지 · 업적 뽑기권 조정 */
(function () {
  /* 1. renderModal 이 innerHTML 을 통째로 바꿔도 스크롤이 위로 튀지 않게 */
  const _rm = renderModal;
  let lastKey = null;
  renderModal = function () {
    const B = document.getElementById('wbody'), key = modal + '|' + (typeof marg === 'undefined' ? '' : marg);
    let saved = null;
    if (B && key === lastKey) {
      saved = [[null, 0, B.scrollTop]];
      B.querySelectorAll('*').forEach(e => {
        if (e.scrollTop > 0 || e.scrollLeft > 0) {
          const cls = e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName;
          let idx = 0; try { idx = [...B.querySelectorAll(cls)].indexOf(e); } catch (x) { return; }
          saved.push([cls, idx, e.scrollTop, e.scrollLeft]);
        }
      });
    }
    const r = _rm.apply(this, arguments);
    lastKey = modal ? key : null;
    if (saved && B) {
      for (const [cls, idx, st, sl] of saved) {
        if (!cls) { B.scrollTop = st; continue; }
        let el = null; try { el = B.querySelectorAll(cls)[idx]; } catch (x) { }
        if (el) { el.scrollTop = st; if (sl) el.scrollLeft = sl; }
      }
    }
    return r;
  };
  /* 2. 업적 뽑기권 절반 (최소 1) */
  if (typeof ACH !== 'undefined') for (const a of ACH) if (a.r > 1) a.r = Math.max(1, Math.ceil(a.r / 2));
})();
