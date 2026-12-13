/* x_zfix — 통합 마무리: 좁은 화면에서 날짜 줄(축제 🎉·비 🌧 표시)이 물탱크 칩에 가려지지 않게 단계적으로 좁힌다 */
(function () {
  if (typeof updHUD !== 'function') return;
  let key = '';
  function fitDate() {
    const d = document.getElementById('day'), c = document.getElementById('clock'), t = document.getElementById('tankchip');
    if (!d || !c || !t) return;
    const r2 = d.parentElement; if (!r2) return;
    const k = d.textContent + '|' + innerWidth + '|' + innerHeight + '|' + document.documentElement.style.cssText.length;
    if (k === key) return; key = k;
    r2.classList.remove('xz1', 'xz2', 'xz3');
    const over = () => t.offsetParent && c.getBoundingClientRect().right > t.getBoundingClientRect().left - 3;
    for (const cl of ['xz1', 'xz2', 'xz3']) { if (!over()) break; r2.classList.add(cl); }
  }
  updHUD = (o => function () { const r = o.apply(this, arguments); try { fitDate(); } catch (_) { } return r; })(updHUD);
  if (typeof fitHUD === 'function') fitHUD = (o => function () { const r = o.apply(this, arguments); key = ''; try { fitDate(); } catch (_) { } return r; })(fitHUD);
  addEventListener('resize', () => { key = ''; setTimeout(() => { try { fitDate(); } catch (_) { } }, 60); });
})();
