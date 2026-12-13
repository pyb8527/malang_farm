/* ===================================================================
   v6 픽셀 효과 (fx.js)
   - 파티클 · 나비 · 계절 연출 · 밤 조명 · 안개 · 말풍선 · 그림자 · 뽑기 배지 · 장비 아이콘
   - engine.js 뒤, pxInstall() 앞에서 로드. 전역 함수는 재할당으로 교체
   - 이 파일의 최상위 이름은 모두 fx_/FX 접두어 (게임 스크립트와 같은 스코프)
   =================================================================== */

/* ---------- 파티클 스프라이트 ---------- */
pxDef('fx:heart', 7, 6, 3, 5, p => {
  p.map(['.r.r.', 'rWrrr', 'rrrrr', '.rrr.', '..r..'], { r: 'p3', W: 'p5' }, 1, 0);
  p.px(4, 2, 'p2'); p.px(3, 3, 'p2'); p.px(4, 3, 'p2');
  p.outline('p0');
});
pxDef('fx:spark:0', 5, 5, 2, 2, p => { p.map(['..y..', '..Y..', 'yYWYy', '..Y..', '..y..'], { y: 'y3', Y: 'y5' }); });
pxDef('fx:spark:1', 5, 5, 2, 2, p => { p.map(['y...y', '.Y.Y.', '..W..', '.Y.Y.', 'y...y'], { y: 'y3', Y: 'y5' }); });
pxDef('fx:spark:2', 3, 3, 1, 1, p => { p.map(['.Y.', 'YWY', '.Y.'], { Y: 'y4' }); });
pxDef('fx:leaf:0', 4, 3, 2, 1, p => { p.map(['.gG', 'gGg', 'd..'], { g: 'g4', G: 'g5', d: 'g2' }); });
pxDef('fx:leaf:1', 4, 3, 2, 1, p => { p.map(['d...', 'gGg.', '.gG.'], { g: 'g4', G: 'g5', d: 'g2' }); });
pxDef('fx:dust:0', 3, 3, 1, 1, p => { p.map(['.a.', 'aba', '.a.'], { a: 'd5', b: 'd6' }); });
pxDef('fx:dust:1', 2, 2, 1, 1, p => { p.map(['ab', 'aa'], { a: 'd5', b: 'd6' }); });
pxDef('fx:drop', 2, 3, 1, 2, p => { p.map(['.b', 'bc', 'bb'], { b: 'b4', c: 'b6' }); });
/* 나비 4색 (자연 팩 butterfly:0/1 모양을 색만 바꿔서) */
const FX_BF = [['y2', 'y4'], ['p2', 'p4'], ['s4', 'W'], ['v2', 'v4']];
FX_BF.forEach((c, k) => {
  pxDef('fx:bf:' + k + ':0', 5, 4, 2, 3, p => { p.map(['a...a', 'ab.ba', '.bob.', '..o..'], { a: c[0], b: c[1], o: 'o2' }); });
  pxDef('fx:bf:' + k + ':1', 5, 4, 2, 3, p => { p.map(['.....', 'bbobb', 'aboba', '.a.a.'], { a: c[0], b: c[1], o: 'o2' }); });
});
/* 뽑기권 · 편지 아이콘 */
pxDef('fx:ticket', 9, 7, 4, 3, p => {
  p.rect(0, 0, 9, 7, 'o'); p.rect(1, 1, 7, 5, 'y4'); p.hl(1, 1, 7, 'y5'); p.hl(1, 5, 7, 'y3');
  p.clear(0, 3); p.px(1, 3, 'o'); p.clear(8, 3); p.px(7, 3, 'o');
  p.vl(5, 1, 5, 'y2'); p.px(3, 3, 'r3'); p.px(2, 3, 'y5');
});
pxDef('fx:env', 11, 8, 5, 4, p => {
  p.rect(0, 0, 11, 8, 'o'); p.rect(1, 1, 9, 6, 'W'); p.hl(1, 6, 9, 's5');
  p.line(1, 1, 5, 4, 'p2'); p.line(9, 1, 5, 4, 'p2'); p.px(5, 5, 'r3');
});

/* ---------- 장비 아이콘 16×16 (중심 앵커) ---------- */
function fx_eq(id, fn) { pxDef('eq:' + id, 16, 16, 8, 8, p => { fn(p); p.outline('o'); }); }
/* 모자 */
fx_eq('straw', p => {
  p.map([
    '.....yyyyyy.....',
    '....yYYyyyyy....',
    '....yYyyyyyya...',
    '....yyyyyayya...',
    '....rrrrrrrrr...',
    '..BBRRRRRRRRRBB.',
    '.BbbbbbbbbbbbbbB',
    'Bbbbabbbbbbabbbb',
    '.dbbbbbbbbbbbbd.',
    '..dddddddddddd..',
  ], { Y: 'y5', y: 'y4', a: 'y2', r: 'r3', R: 'r2', B: 'y4', b: 'y3', d: 'y1' }, 0, 3);
});
fx_eq('bandana', p => {
  p.oval(8, 9, 6.5, 5.5, 'p3'); p.rect(1, 9, 14, 4, 'p3');
  for (let x = 0; x < 16; x++) p.clear(x, 13); for (let x = 0; x < 16; x++) p.clear(x, 14);
  p.hl(2, 12, 12, 'p2'); p.hl(4, 4, 4, 'p4'); p.px(3, 6, 'p4');
  for (const [x, y] of [[5, 7], [9, 6], [12, 8], [7, 10], [11, 11], [3, 10]]) p.px(x, y, 'W');
  p.map(['pp.', 'ppp', '.pP'], { p: 'p3', P: 'p2' }, 13, 10);
});
fx_eq('helmet', p => {
  p.oval(8, 9, 6, 6, 'y3'); for (let y = 11; y < 16; y++) for (let x = 0; x < 16; x++) p.clear(x, y);
  p.rect(1, 10, 14, 2, 'y2'); p.hl(1, 10, 14, 'y3'); p.vl(7, 3, 7, 'y5'); p.vl(8, 3, 7, 'y4');
  p.px(4, 5, 'y5'); p.px(4, 6, 'y5'); p.px(5, 4, 'y5'); p.hl(10, 9, 4, 'y2');
});
fx_eq('flower', p => {
  for (let x = 2; x <= 13; x++) { const y = 10 + Math.round(Math.abs(x - 7.5) * .35); p.px(x, y, 'g3'); p.px(x, y + 1, 'g2'); }
  const F = [[3, 8, 'p3'], [6, 6, 'W'], [10, 6, 'y4'], [13, 8, 'v3']];
  for (const [x, y, c] of F) { p.px(x, y - 1, c); p.px(x - 1, y, c); p.px(x + 1, y, c); p.px(x, y + 1, c); p.px(x, y, 'y3'); }
  p.px(8, 8, 'r4'); p.px(8, 7, 'r4'); p.px(7, 8, 'r4'); p.px(9, 8, 'r4'); p.px(8, 9, 'r4'); p.px(8, 8, 'y5');
  p.px(5, 10, 'g4'); p.px(11, 10, 'g4');
});
fx_eq('crown', p => {
  p.map([
    '..Y....Y....Y...',
    '..y...yYy...y...',
    '.yyy..yyy..yyy..',
    '.yyyy.yyy.yyyy..',
    '.yyyyyyyyyyyyy..',
    '.yyyyyyyyyyyyy..',
    '.yrryybbyyggyy..',
    '.yrryybbyyggyy..',
    '.yyyyyyyyyyyyy..',
    '.ddddddddddddd..',
  ], { y: 'y3', Y: 'y6', d: 'y1', r: 'r3', b: 'c3', g: 't3' }, 1, 3);
  p.vl(2, 7, 5, 'y5'); p.px(3, 7, 'y5'); p.px(3, 9, 'r5'); p.px(8, 9, 'c5'); p.px(12, 9, 't5');
});
fx_eq('beret', p => {
  p.oval(8, 9, 7, 4, 'r3'); p.hl(3, 12, 10, 'r2'); p.hl(2, 11, 12, 'r2'); p.rect(4, 12, 8, 1, 'r1');
  p.hl(4, 6, 4, 'r4'); p.px(3, 7, 'r4'); p.rect(7, 3, 2, 3, 'r1');
});
fx_eq('headset', p => {
  for (let x = 3; x <= 12; x++) { const d = (x - 7.5) / 5.5; const y = Math.round(10 - Math.sqrt(Math.max(0, 1 - d * d)) * 7); p.px(x, y, 's2'); p.px(x, y + 1, 's1'); }
  p.rect(1, 8, 4, 5, 'c3'); p.rect(11, 8, 4, 5, 'c3'); p.vl(1, 8, 5, 'c4'); p.vl(11, 8, 5, 'c4'); p.vl(4, 8, 5, 'c2'); p.vl(14, 8, 5, 'c2');
  p.line(3, 13, 6, 14, 's1'); p.rect(7, 13, 2, 2, 'r3');
});
/* 도구 */
fx_eq('wcan', p => {
  p.rect(3, 6, 8, 7, 'b3'); p.vl(3, 6, 7, 'b4'); p.vl(10, 6, 7, 'b2'); p.hl(3, 12, 8, 'b2'); p.hl(3, 6, 8, 'b4');
  p.line(11, 8, 14, 5, 'b2'); p.line(11, 9, 14, 6, 'b3'); p.rect(14, 4, 2, 2, 'b2');
  p.line(4, 5, 6, 3, 's2'); p.line(6, 3, 8, 3, 's2'); p.line(8, 3, 10, 5, 's2');
  p.px(5, 8, 'b5'); p.px(5, 9, 'b5');
});
fx_eq('trowel', p => {
  p.map(['....s', '...sss', '..ssSss', '..sSSss', '.ssSsss', '.sSssS', '..ssss', '...ss'], { s: 's4', S: 's5' }, 6, 1);
  p.px(11, 6, 's3'); p.px(10, 7, 's3'); p.px(9, 8, 's3');
  p.vl(8, 9, 1, 's2'); p.line(7, 10, 4, 13, 'w3'); p.line(8, 10, 5, 13, 'w2'); p.line(6, 10, 3, 13, 'w4'); p.rect(2, 13, 3, 2, 'w2');
});
fx_eq('mallet', p => {
  p.line(4, 14, 9, 8, 'y3'); p.line(5, 14, 10, 8, 'y2');
  p.rect(5, 2, 9, 6, 'r3'); p.hl(5, 2, 9, 'r4'); p.hl(5, 7, 9, 'r2'); p.rect(5, 2, 2, 6, 'W'); p.vl(6, 2, 6, 's5'); p.rect(12, 2, 2, 6, 's5'); p.vl(13, 2, 6, 's4');
});
fx_eq('sickle', p => {
  p.map(['....YYYY..', '..YYyyyyY.', '.Yyy...yyY', 'Yy......yy', 'y.......yy', '........y.', '.......y..'], { y: 'y3', Y: 'y5' }, 4, 2);
  p.line(9, 9, 4, 14, 'w3'); p.line(10, 9, 5, 14, 'w2'); p.px(9, 8, 's3'); p.px(10, 8, 's3');
});
fx_eq('multi', p => {
  p.disc(8, 4.5, 4, 's4');
  for (let y = 0; y < 4; y++) { p.clear(7, y); p.clear(8, y); }
  p.rect(7, 6, 2, 9, 's4'); p.vl(7, 6, 9, 's5'); p.vl(8, 6, 9, 's3'); p.px(5, 3, 's5'); p.px(5, 4, 's5');
  p.rect(6, 11, 4, 4, 'r3'); p.vl(6, 11, 4, 'r4'); p.px(9, 14, 'r2');
  p.px(2, 2, 'y4'); p.px(13, 1, 'y5'); p.px(14, 6, 'y4');
});
fx_eq('basket', p => {
  p.disc(6, 6, 2.5, 'y2'); p.disc(10, 5.5, 2.5, 'r3'); p.px(5, 5, 'y4'); p.px(9, 4, 'r5'); p.px(10, 2, 'g3');
  p.rect(2, 8, 12, 2, 'd4'); p.rect(3, 10, 10, 4, 'd3'); p.hl(2, 8, 12, 'd5');
  for (let x = 4; x < 13; x += 2) p.vl(x, 10, 4, 'd2'); p.hl(3, 12, 10, 'd2'); p.hl(4, 14, 8, 'd2');
  p.line(3, 7, 5, 2, 'd2'); p.line(12, 7, 10, 2, 'd2'); p.hl(5, 1, 6, 'd2');
});
fx_eq('scanner', p => {
  p.rect(4, 1, 8, 14, 's5'); p.vl(4, 1, 14, 'W'); p.vl(11, 1, 14, 's4'); p.hl(4, 14, 8, 's3');
  p.rect(5, 3, 6, 5, 'c0'); p.hl(6, 5, 4, 't3'); p.px(6, 4, 'c2');
  p.rect(7, 10, 2, 2, 'r3'); p.px(7, 10, 'r5'); p.px(5, 12, 's3'); p.px(10, 12, 's3');
});
/* 등 */
fx_eq('pack', p => {
  p.rect(3, 3, 10, 12, 'w4'); p.hl(4, 2, 8, 'w4'); p.vl(3, 3, 12, 'w5'); p.vl(12, 3, 12, 'w3'); p.hl(3, 14, 10, 'w3');
  p.rect(3, 3, 10, 5, 'w3'); p.hl(3, 8, 10, 'w2'); p.hl(4, 3, 8, 'w4');
  p.rect(5, 10, 6, 3, 'w3'); p.hl(5, 12, 6, 'w2'); p.rect(7, 7, 2, 2, 'y4');
});
fx_eq('mailbag', p => {
  p.line(1, 1, 8, 7, 'w2'); p.line(2, 1, 9, 7, 'w1');
  p.rect(2, 6, 12, 8, 'r3'); p.vl(2, 6, 8, 'r4'); p.hl(2, 13, 12, 'r2'); p.vl(13, 6, 8, 'r2');
  p.rect(2, 6, 12, 3, 'r2'); p.hl(3, 6, 10, 'r3'); p.rect(7, 9, 2, 2, 'y4'); p.px(7, 9, 'y5');
  p.rect(5, 11, 6, 1, 'r1');
});
fx_eq('solar', p => {
  p.map([
    '.dddddd..dddddd.',
    '.dCcdcd..dcdcCd.',
    '.dcCdcd..dcdCcd.',
    '.ddddddssdddddd.',
    '..dcCdcssCcdcd..',
    '..dccdcssccdcd..',
    '..ddddssssdddd..',
    '.......ss.......',
  ], { d: 'c1', c: 'c3', C: 'c5', s: 's3' }, 0, 4);
});
fx_eq('rocket', p => {
  for (const x0 of [2, 9]) {
    p.rect(x0, 4, 5, 8, 's5'); p.vl(x0, 4, 8, 'W'); p.vl(x0 + 4, 4, 8, 's4');
    p.rect(x0, 2, 5, 2, 'r3'); p.hl(x0 + 1, 1, 3, 'r3'); p.px(x0 + 1, 2, 'r4');
    p.px(x0 + 2, 7, 'c3');
    p.hl(x0 + 1, 12, 3, 'y3'); p.px(x0 + 2, 13, 'y4'); p.px(x0 + 2, 14, 'r4');
  }
  p.rect(7, 6, 2, 3, 's3');
});
fx_eq('cape', p => {
  p.map([
    '....bbbbbb....',
    '...bBBbbbbb...',
    '...bBbbbbbbb..',
    '..bBbbbbbbbb..',
    '..bBbbbbbbbbb.',
    '..bbbbbbbbbbb.',
    '.bbbbbbbbbbbb.',
    '.bbbbbbbbbbbbb',
    '.bbbbbbbbbbbbb',
    '.ddbbddbbbddbb',
    '..dd..dddd..dd',
  ], { b: 'b4', B: 'b5', d: 'b3' }, 1, 2);
  p.vl(9, 5, 6, 'b3'); p.vl(12, 6, 5, 'b3'); p.rect(5, 1, 6, 2, 'y3'); p.px(7, 1, 'y5');
});
fx_eq('umbrella', p => {
  p.oval(8, 7, 7, 5, 'p3'); for (let y = 7; y < 16; y++) for (let x = 0; x < 16; x++) p.clear(x, y);
  p.hl(1, 7, 14, 'p3'); for (const x of [1, 4, 8, 11, 14]) p.clear(x, 7);
  for (const x of [3, 6, 10, 13]) p.px(x, 8, 'p2'); p.hl(2, 7, 1, 'p2');
  p.vl(5, 3, 4, 'p2'); p.vl(10, 3, 4, 'p2'); p.hl(4, 3, 3, 'p4'); p.px(3, 4, 'p4');
  p.vl(8, 8, 6, 'w1'); p.px(7, 14, 'w1'); p.px(8, 1, 's4');
});

/* ===================================================================
   설치 (게임 안에서만; 시트 미리보기에서는 건너뜀)
   =================================================================== */
(function () {
  if (typeof pxBegin !== 'function' || typeof draw !== 'function' || typeof cv === 'undefined') return;
  const PR = CanvasRenderingContext2D.prototype;
  const SC = cv.getContext('2d');
  let T = 0, INDRAW = false, SWALLOW = false, REC = false, TL = false;
  const LREC = [], BUBQ = [], CLOUDC = new Map();

  /* Path2D 타원 기록: E(...)로 만든 경로를 알아보기 위해 */
  const _pel = Path2D.prototype.ellipse;
  Path2D.prototype.ellipse = function (x, y, rx, ry, rot) { this._e = this._e === undefined ? [x, y, rx, ry, rot || 0] : null; return _pel.apply(this, arguments); };

  /* 버퍼 좌표(항등 변환)에서 픽셀 타원 채우기 */
  function bOval(g, cx, cy, rx, ry, dith) {
    if (rx <= 0 || ry <= 0) return;
    const ya = Math.floor(cy - ry), yb = Math.ceil(cy + ry);
    for (let y = ya; y <= yb; y++) {
      const dy = (y + .5 - cy) / ry; if (dy * dy >= 1) continue;
      const hw = rx * Math.sqrt(1 - dy * dy), x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
      if (x1 <= x0) continue;
      if (dith) { for (let x = x0; x < x1; x++) if (((x + y) & 1) === 0) g.fillRect(x, y, 1, 1); }
      else g.fillRect(x0, y, x1 - x0, 1);
    }
  }
  /* 계단식 모서리 사각형 (모서리 1칸 깎음) */
  function sRect(g, x, y, w, h, q) { g.fillRect(x + q, y, w - 2 * q, h); g.fillRect(x, y + q, w, h - 2 * q); }

  /* ---------- 월드 버퍼 훅 ---------- */
  const RE_SH = /^rgba\(50, 80, 40, /, RE_CL = /^rgba\((40, 70, 40|30, 40, 70), /;
  function hookPX(g) {
    if (!g || g._fxh) return; g._fxh = 1;
    const of = g.fill;
    g.fill = function (a) {
      if (a instanceof Path2D && a._e) {
        if (SWALLOW) return;
        const st = this.fillStyle;
        if (typeof st === 'string' && (RE_SH.test(st) || RE_CL.test(st))) {
          const m = this.getTransform(), [x, y, rx, ry] = a._e;
          const cx = m.a * x + m.c * y + m.e, cy = m.b * x + m.d * y + m.f;
          const RX = rx * Math.hypot(m.a, m.b), RY = ry * Math.hypot(m.c, m.d);
          this.save(); this.setTransform(1, 0, 0, 1, 0, 0);
          if (RE_SH.test(st)) {
            /* 발밑 그림자: 진한 보라빛 반투명 픽셀 타원 */
            this.globalAlpha = 1; this.fillStyle = 'rgba(26,20,32,.2)';
            bOval(this, Math.round(cx), Math.round(cy), Math.max(2.5, Math.round(RX) + .5), Math.max(1.6, Math.round(RY * 2) / 2 + .3));
          } else {
            /* 구름 그림자: 픽셀 타원 + 가장자리 디더 */
            /* 미리 그린 조각을 재사용 (매 프레임 픽셀 수천 개를 찍지 않게) */
            const X = Math.round(cx), Y = Math.round(cy), rX = Math.round(RX), rY = Math.round(RY);
            const ox = X - rX - 1, oy = Y - rY - 1, key = rX + ',' + rY + ',' + ((ox + oy) & 1) + ',' + st;
            let cc = CLOUDC.get(key);
            if (!cc) {
              if (CLOUDC.size > 48) CLOUDC.clear();
              cc = document.createElement('canvas'); cc.width = 2 * rX + 3; cc.height = 2 * rY + 3;
              const q = cc.getContext('2d'); q.fillStyle = st;
              const px = (ox + oy) & 1;
              bOval(q, rX + 1, rY + 1, rX - 3, rY - 2);
              /* 디더 위상을 화면 좌표와 맞춤 */
              if (px) { q.translate(1, 0); bOval(q, rX, rY + 1, rX, rY, true); } else bOval(q, rX + 1, rY + 1, rX, rY, true);
              CLOUDC.set(key, cc);
            }
            this.drawImage(cc, ox, oy);
          }
          this.restore(); return;
        }
      }
      return of.apply(this, arguments);
    };
    /* 작물 반짝이 '✦' → 픽셀 반짝이 */
    const ft = g.fillText;
    g.fillText = function (t, x, y) {
      if (t === '✦') { const m = this.getTransform(), s = pxS('fx:spark:' + ((T * 6 | 0) % 2 ? 0 : 2)); this.save(); this.setTransform(1, 0, 0, 1, 0, 0); this.drawImage(s.c, Math.round(m.a * x + m.e) - s.pax, Math.round(m.d * y + m.f) - 3 - s.pay); this.restore(); return; }
      return ft.apply(this, arguments);
    };
  }
  const _pb = pxBegin;
  pxBegin = function () { const r = _pb.apply(this, arguments); hookPX(PXCTX); SWALLOW = false; return r; };
  const _pe = pxEnd;
  pxEnd = function () { SWALLOW = false; const r = _pe.apply(this, arguments); if (INDRAW) { REC = true; LREC.length = 0; } return r; };

  /* ---------- 화면 캔버스 훅 (draw() 안의 정해진 구간에서만) ---------- */
  SC.createRadialGradient = function (x0, y0, r0, x1, y1, r1) {
    if (REC && this.globalCompositeOperation === 'lighter') {
      const L = { x: x1, y: y1, r: r1, c: '255,220,120', a: .5 }; LREC.push(L);
      return { addColorStop(o, s) { if (o === 0) { const m = /\(([^)]*)\)/.exec(s); if (m) { const v = m[1].split(',').map(Number); L.c = v.slice(0, 3).join(','); L.a = v.length > 3 ? v[3] : 1; } } } };
    }
    return PR.createRadialGradient.apply(this, arguments);
  };
  SC.fillRect = function () { if (REC && this.globalCompositeOperation === 'lighter') return; return PR.fillRect.apply(this, arguments); };
  /* REC: 비(선·물결)는 픽셀로 다시 그림 / TL: 글자 층은 픽셀 UI로 다시 그림 */
  SC.fill = function () { if (REC || TL) return; return PR.fill.apply(this, arguments); };
  SC.stroke = function () { if (REC || TL) return; return PR.stroke.apply(this, arguments); };
  SC.fillText = function () { if (TL) return; return PR.fillText.apply(this, arguments); };
  SC.strokeText = function () { if (TL) return; return PR.strokeText.apply(this, arguments); };
  fs = (o => function (g) { if (TL && g === SC) return; return o.apply(this, arguments); })(fs);

  /* ---------- draw 감싸기 ---------- */
  const _draw = draw;
  draw = function (t) {
    T = t; INDRAW = true; REC = false; TL = false; BUBQ.length = 0;
    try { return _draw.apply(this, arguments); }
    finally { INDRAW = false; REC = false; TL = false; try { fx_textLayer(t); } catch (e) { console.error(e); } }
  };

  /* ---------- 1. 파티클 + 2. 나비 ---------- */
  const _dp = drawParts;
  drawParts = function () {
    const g = ctx; if (g !== PXCTX) return _dp.apply(this, arguments);
    const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const put = (n, wx, wy) => { const s = pxS(n); if (s) g.drawImage(s.c, Math.round(m.a * wx + m.e) - s.pax, Math.round(m.d * wy + m.f) - s.pay); };
    for (const q of parts) {
      const x = q.x * TS, y = (q.y - q.z) * TS, a = Math.min(1, q.l * 3);
      g.globalAlpha = a > .7 ? 1 : a > .35 ? .66 : .33;
      if (q.kind === 'heart') put('fx:heart', x, y);
      else if (q.kind === 'spark') put('fx:spark:' + ((q.l * 8 | 0) % 3), x, y);
      else if (q.kind === 'leaf') put('fx:leaf:' + ((q.l * 6 | 0) % 2), x, y);
      else if (q.kind === 'drop') put('fx:drop', x, y);
      else if (q.kind === 'dust') put(q.l > .45 ? 'fx:dust:0' : 'fx:dust:1', x, y);
      else { g.fillStyle = PCOL[q.kind] || '#FFFFFF'; g.fillRect(Math.round(m.a * x + m.e) - 1, Math.round(m.d * y + m.f) - 1, 2, 2); }
    }
    g.globalAlpha = 1;
    if (dayInfo().night < .5) {
      const t = T;
      for (let i = 0; i < 7; i++) {
        const tt = t * .5 + i * 3, x = (16 + i * 3.5 + Math.sin(tt) * 2.4) * TS, y = (9 + (i % 4) * 2.5 + Math.cos(tt * .8) * 1.6) * TS - 20;
        const fl = Math.abs(Math.sin(t * 14 + i));
        put('fx:bf:' + [0, 1, 2, 3][i % 4] + ':' + (fl > .5 ? 0 : 1), x, y);
      }
    }
    g.restore();
    SWALLOW = true; /* 뒤따르는 벡터 나비(E 타원)는 그리지 않음 */
  };

  /* ---------- 5. 잠긴 지역 안개: 픽셀 구름 ---------- */
  const _fog = drawFog;
  drawFog = function (t) {
    const g = ctx; if (g !== PXCTX) return _fog.apply(this, arguments);
    const m = g.getTransform(), A = m.a;
    const bx = wx => wx * A + m.e, by = wy => wy * A + m.f;
    const BW = PXBW, BH = PXBH;
    for (const k in REG) {
      if (G.built[k]) continue; const r = REG[k];
      const x0 = Math.round(bx(r.x0 * TS)), y0 = Math.round(by(r.y0 * TS)), x1 = Math.round(bx(r.x1 * TS)), y1 = Math.round(by(r.y1 * TS));
      if (x1 < -40 || y1 < -40 || x0 > BW + 40 || y0 > BH + 40) continue;
      /* 구름 덩어리 목록 */
      const puffs = [];
      if (k === 'east' || k === 'sea') for (let y = -1; y <= r.y1 + 1; y += 1.3) { const o = Math.round(Math.sin(t * .6 + y) * 2); puffs.push([x0 + o, Math.round(by(y * TS)), Math.round((44 + Math.sin(y * 3) * 12) / 3), 13]); }
      else for (let x = -1; x <= r.x1 + 1; x += 1.3) { const o = Math.round(Math.sin(t * .6 + x) * 2); puffs.push([Math.round(bx(x * TS)), y0 + o, 13, Math.round((44 + Math.sin(x * 3) * 12) / 3)]); }
      const vis = puffs.filter(([x, y, rx, ry]) => x + rx > -2 && y + ry > -2 && x - rx < BW + 2 && y - ry < BH + 2);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      /* 외곽선 → 바탕 → 그늘 → 몸통 → 하이라이트 (겹쳐도 깔끔한 합집합) */
      g.fillStyle = '#9FAACC'; for (const [x, y, rx, ry] of vis) bOval(g, x, y + 1, rx + 1, ry + 1);
      const cx0 = Math.max(x0, -2), cy0 = Math.max(y0, -2), cx1 = Math.min(x1, BW + 2), cy1 = Math.min(y1, BH + 2);
      if (cx1 > cx0 && cy1 > cy0) { g.fillStyle = '#DCE3F2'; g.fillRect(cx0, cy0, cx1 - cx0, cy1 - cy0); }
      g.fillStyle = '#C3CDE6'; for (const [x, y, rx, ry] of vis) bOval(g, x, y + 1, rx, ry);
      g.fillStyle = '#EEF2FA'; for (const [x, y, rx, ry] of vis) bOval(g, x, y - 1, rx - 1, ry - 1);
      g.fillStyle = '#FFFFFF'; for (const [x, y, rx, ry] of vis) bOval(g, x - Math.round(rx * .3), y - Math.round(ry * .4), Math.round(rx * .45), Math.round(ry * .35));
      /* 안쪽을 떠도는 큰 구름 */
      for (let i = 0; i < 8; i++) {
        const cx = Math.round(x0 + ((i * .618 + t * .004) % 1) * (x1 - x0)), cy = Math.round(y0 + ((i * .414) % 1) * (y1 - y0));
        if (cx + 44 < 0 || cy + 18 < 0 || cx - 44 > BW || cy - 18 > BH) continue;
        g.fillStyle = '#C9D2E8'; bOval(g, cx, cy + 2, 38, 13); bOval(g, cx - 18, cy + 1, 16, 10); bOval(g, cx + 20, cy + 2, 14, 9);
        g.fillStyle = '#F4F7FC'; bOval(g, cx, cy, 37, 12); bOval(g, cx - 18, cy - 2, 15, 10); bOval(g, cx + 6, cy - 6, 16, 10); bOval(g, cx + 20, cy, 13, 8);
        g.fillStyle = '#FFFFFF'; bOval(g, cx - 4, cy - 8, 9, 4); bOval(g, cx - 22, cy - 5, 6, 3);
        g.fillStyle = '#E1E7F4'; bOval(g, cx, cy, 37, 12, true); g.fillStyle = '#F4F7FC'; bOval(g, cx, cy - 1, 33, 10);
      }
      /* 안내판: 픽셀 패널 */
      const b = BB[k], ok = G.lv >= b.lv, [lx, ly] = r.lab, X = lx * TS, Y = ly * TS;
      const px = Math.round(bx(X)) - 46, py = Math.round(by(Y)) - 16, w = 92, h = 34;
      g.fillStyle = 'rgba(43,29,36,.3)'; sRect(g, px + 1, py + 2, w, h, 1);
      g.fillStyle = PAL.o; sRect(g, px, py, w, h, 1);
      g.fillStyle = '#FFF8EA'; g.fillRect(px + 1, py + 1, w - 2, h - 2);
      g.fillStyle = '#EADCC2'; g.fillRect(px + 1, py + h - 3, w - 2, 2);
      g.fillStyle = '#FFFFFF'; g.fillRect(px + 2, py + 1, w - 4, 1);
      g.fillStyle = ok ? PAL.y3 : PAL.s4; g.fillRect(px + 4, py + 4, 3, 3); g.fillRect(px + w - 7, py + 4, 3, 3);
      g.restore();
      g.textAlign = 'center'; g.fillStyle = '#232742'; g.font = "800 17px Galmuri11,'Pretendard Variable',Pretendard,sans-serif"; g.fillText(r.n, X, Y - 10);
      g.fillStyle = ok ? '#B8761A' : '#5D6283'; g.font = "700 12px Galmuri11,'Pretendard Variable',Pretendard,sans-serif"; g.fillText(ok ? '건설 메뉴에서 개척할 수 있어요' : `농장 Lv ${b.lv}에 개척 가능`, X, Y + 12);
      g.fillStyle = '#9A9DB8'; g.font = "600 11px Galmuri11,'Pretendard Variable',Pretendard,sans-serif"; g.fillText('안개 너머 새 땅이 기다려요', X, Y + 29);
    }
  };

  /* ---------- 9. 뽑기 배지 ---------- */
  const _nb = newBadge;
  newBadge = function (x, y, n) {
    const g = ctx; if (g !== PXCTX) return _nb.apply(this, arguments);
    const m = g.getTransform(), cx = Math.round(m.a * x + m.c * y + m.e), cy = Math.round(m.b * x + m.d * y + m.f);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = 'bold 4px Galmuri11';
    const tw = Math.ceil(g.measureText(String(n)).width * Math.max(1, (innerWidth < 700 ? 11 : 10.5) / (4 * PXK / DPR)));
    const w = 9 + 3 + tw + 5 + ((tw + 1) & 1), h = 11, x0 = cx - (w >> 1), y0 = cy - 7;
    g.fillStyle = 'rgba(43,29,36,.35)'; sRect(g, x0 + 1, y0 + 1, w, h, 1); g.fillRect(cx - 1, y0 + h + 1, 3, 1);
    g.fillStyle = PAL.o; sRect(g, x0, y0, w, h, 1); g.fillRect(cx - 2, y0 + h - 1, 5, 2); g.fillRect(cx - 1, y0 + h + 1, 3, 1); g.fillRect(cx, y0 + h + 2, 1, 1);
    g.fillStyle = PAL.r3; g.fillRect(x0 + 1, y0 + 1, w - 2, h - 2); g.fillRect(cx - 1, y0 + h - 1, 3, 1); g.fillRect(cx, y0 + h, 1, 1);
    g.fillStyle = PAL.r4; g.fillRect(x0 + 2, y0 + 1, w - 4, 1);
    g.fillStyle = PAL.r2; g.fillRect(x0 + 1, y0 + h - 2, w - 2, 1);
    const s = pxS('fx:ticket'); g.drawImage(s.c, x0 + 2, y0 + 2);
    g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(n), x0 + 11 + (w - 11) / 2 - .5, y0 + h / 2);
    g.restore();
  };

  /* ---------- 4. 밤 조명: 버퍼 해상도 빛 지도 (3단 + 디더 테두리) ---------- */
  const LSPR = {}; let LCV = null, LG = null;
  function lightSpr(R, c) {
    const key = R + '|' + c; if (LSPR[key]) return LSPR[key];
    const n = R * 2 + 1, cn = document.createElement('canvas'); cn.width = cn.height = n;
    const g2 = cn.getContext('2d'), im = g2.createImageData(n, n), [r, gg, b] = c.split(',').map(Number);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - R, y - R) / (R + .35);
      const I = d <= .34 ? .62 : d <= .64 ? .38 : d <= .86 ? .2 : d <= 1 && ((x + y) & 1) === 0 ? .14 : 0;
      const o = (y * n + x) * 4; im.data[o] = r; im.data[o + 1] = gg; im.data[o + 2] = b; im.data[o + 3] = Math.round(I * 255);
    }
    g2.putImageData(im, 0, 0); return (LSPR[key] = cn);
  }
  function fx_lights() {
    if (!LREC.length) return;
    if (!LCV) { LCV = document.createElement('canvas'); LG = LCV.getContext('2d'); }
    if (LCV.width !== PXBW || LCV.height !== PXBH) { LCV.width = PXBW; LCV.height = PXBH; }
    LG.setTransform(1, 0, 0, 1, 0, 0); LG.globalCompositeOperation = 'source-over'; LG.globalAlpha = 1; LG.clearRect(0, 0, PXBW, PXBH);
    LG.globalCompositeOperation = 'lighter'; LG.imageSmoothingEnabled = false;
    for (const L of LREC) {
      const R = Math.max(2, Math.round(L.r / PXK)), x = Math.round((L.x - PXDX) / PXK + 1), y = Math.round((L.y - PXDY) / PXK + 1);
      if (x + R < 0 || y + R < 0 || x - R > PXBW || y - R > PXBH) continue;
      LG.globalAlpha = Math.max(0, Math.min(1, L.a / .55));
      LG.drawImage(lightSpr(R, L.c), x - R, y - R);
    }
    const g = SC; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    g.drawImage(LCV, 0, 0, PXBW, PXBH, PXDX - PXK, PXDY - PXK, PXBW * PXK, PXBH * PXK);
    g.restore();
  }

  /* ---------- 화면 공간 픽셀 칸 ---------- */
  const snX = x => Math.round((x - PXDX) / PXK) * PXK + PXDX, snY = y => Math.round((y - PXDY) / PXK) * PXK + PXDY;
  function sq(g, x, y, w, h) { g.fillRect(snX(x), snY(y), (w || 1) * PXK, (h || 1) * PXK); }

  /* 비: 픽셀 빗줄기 + 물결 */
  function fx_rain(t) {
    if (!(G.rain > 0)) return;
    const g = SC, a = Math.min(1, G.rain / 6), W2 = cv.width, H2 = cv.height, K = Math.max(Math.round(2 * DPR), Math.round(PXK / 2));
    const snX = x => Math.round((x - PXDX) / K) * K + PXDX, snY = y => Math.round((y - PXDY) / K) * K + PXDY;
    const n = SET.q === 'low' ? 70 : SET.q === 'mid' ? 120 : 180, L = Math.max(3, Math.round(22 * DPR / K * .8));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = `rgba(214,230,252,${.6 * a})`;
    for (let i = 0; i < n; i++) {
      const fx0 = (i * 0.6180339) % 1, fy0 = (i * 0.4142135) % 1, sp = .8 + (i % 5) * .1;
      const x = snX((fx0 * W2 + t * 90 * DPR) % W2), y = snY((fy0 * H2 + t * 700 * DPR * sp) % H2);
      for (let k = 0; k < L; k++) g.fillRect(x - Math.round(k * 5 / 22) * K, y + k * K, K, K);
    }
    for (let i = 0; i < 24; i++) {
      const ph = (t * 1.7 + i * .37) % 1, x = snX(((i * 0.7548776) % 1) * W2), y = snY(((i * 0.5698403) % 1) * H2);
      const rx = Math.max(1, Math.round(ph * 10 * DPR / K)), ry = Math.max(1, Math.round(ph * 4 * DPR / K));
      g.globalAlpha = (1 - ph) * .8; g.fillStyle = `rgba(220,235,255,${.7 * a})`;
      g.fillRect(x - rx * K, y, K, K); g.fillRect(x + rx * K, y, K, K);
      g.fillRect(x - (rx - 1) * K, y - ry * K, Math.max(1, 2 * rx - 1) * K, K); g.fillRect(x - (rx - 1) * K, y + ry * K, Math.max(1, 2 * rx - 1) * K, K);
    }
    g.restore();
  }

  /* ---------- 3. 계절 연출 (화면 공간, 아트 픽셀 격자에 맞춤) ---------- */
  seasonFX = function (t, di) {
    REC = false;
    fx_lights(); fx_rain(t);
    const s = season(), Wc = cv.width, Hc = cv.height, g = SC;
    if (SET.q !== 'low') {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (s === 2) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(255,226,196,.5)'; g.fillRect(0, 0, Wc, Hc); g.globalCompositeOperation = 'source-over'; }
      if (s === 3) { g.fillStyle = `rgba(232,242,255,${.16 + .06 * (1 - di.night)})`; g.fillRect(0, 0, Wc, Hc); }
      if (s === 0) { g.fillStyle = 'rgba(255,214,230,.07)'; g.fillRect(0, 0, Wc, Hc); }
      const n = SET.q === 'mid' ? 12 : 22;
      if ((s === 0 || s === 2) && di.night < .6 && !G.rain) {
        for (let i = 0; i < n; i++) {
          const sp = .6 + (i % 5) * .12, ph = (t * .05 * sp + i * .137) % 1;
          const x = ((i * .618 + t * .018 * sp) % 1.2 - .1) * Wc + Math.sin(t * .9 + i) * 30 * DPR, y = (ph * 1.2 - .1) * Hc;
          const flat = Math.abs(Math.sin(t * 2 + i)) < .45, flip = Math.sin(t * 1.3 + i) > 0;
          g.globalAlpha = .9;
          if (s === 0) {
            g.fillStyle = i % 3 ? PAL.p4 : PAL.p5; if (flat) sq(g, x, y, 2, 1); else { sq(g, x, y, 2, 2); g.fillStyle = PAL.p3; sq(g, x + (flip ? PXK : 0), y + PXK, 1, 1); }
          } else {
            const c = [PAL.y2, PAL.r3, PAL.y3, PAL.y1][i % 4], d = [PAL.y1, PAL.r2, PAL.y2, PAL.y0][i % 4];
            g.fillStyle = c; if (flat) sq(g, x, y, 3, 1); else { sq(g, x + (flip ? PXK : 0), y, 2, 1); sq(g, x + (flip ? 0 : PXK), y + PXK, 2, 1); }
            g.fillStyle = d; sq(g, x + (flip ? 2 * PXK : 0), y + (flat ? 0 : PXK) , 1, 1);
          }
        }
        g.globalAlpha = 1;
      }
      if (s === 3 && !G.rain) {
        const m2 = n * 2; g.fillStyle = '#FFFFFF';
        for (let i = 0; i < m2; i++) {
          const sp = .5 + (i % 7) * .09, x = ((i * .381 + Math.sin(t * .4 + i) * .02) % 1) * Wc, y = ((t * .035 * sp + i * .0731) % 1) * Hc;
          g.globalAlpha = .9; if (i % 3 === 2) { sq(g, x, y, 2, 2); } else if (i % 3 === 1) { sq(g, x, y, 1, 1); g.globalAlpha = .45; sq(g, x - PXK, y, 1, 1); sq(g, x + PXK, y, 1, 1); sq(g, x, y - PXK, 1, 1); sq(g, x, y + PXK, 1, 1); } else sq(g, x, y, 1, 1);
        }
        g.globalAlpha = 1;
      }
      if (s === 1 && di.night > .4) {
        for (let i = 0; i < n; i++) {
          const x = ((i * .618) % 1) * Wc + Math.sin(t * .7 + i * 2) * 40 * DPR, y = (.25 + ((i * .414) % 1) * .7) * Hc + Math.cos(t * .9 + i) * 24 * DPR;
          const a = (Math.sin(t * 3 + i * 1.7) * .5 + .5) * di.night; if (a < .08) continue;
          g.globalAlpha = a * .45; g.fillStyle = '#DCFF8C'; sq(g, x - PXK, y, 3, 1); sq(g, x, y - PXK, 1, 3);
          g.globalAlpha = a; g.fillStyle = '#F4FFB0'; sq(g, x, y, 1, 1);
        }
        g.globalAlpha = 1;
        if (isFest()) {
          for (let k = 0; k < 4; k++) {
            const cyc = (t * .35 + k * .27) % 1, cx = (.2 + k * .2) * Wc, cy = (.18 + (k % 2) * .1) * Hc;
            if (cyc < .2) {
              const yy = Hc * .6 - (Hc * .6 - cy) * (cyc / .2);
              g.globalAlpha = .95; g.fillStyle = '#FFF1A8'; sq(g, cx, yy, 1, 1); g.globalAlpha = .5; g.fillStyle = '#F2B33D'; sq(g, cx, yy + PXK, 1, 2);
            } else {
              const r = (cyc - .2) / .8, col = ['#FF6B8B', '#FFD84D', '#7FC8FF', '#B7A8FF'][k];
              if (r < .08) { g.globalAlpha = di.night; g.fillStyle = '#FFFBE0'; sq(g, cx - PXK, cy, 3, 1); sq(g, cx, cy - PXK, 1, 3); }
              for (let j = 0; j < 18; j++) {
                const an = j / 18 * Math.PI * 2, R1 = r * 70 * DPR, R2 = r * 56 * DPR;
                g.globalAlpha = Math.min(1, (1 - r) * 1.5) * di.night; g.fillStyle = r < .3 ? '#FFFFFF' : col;
                sq(g, cx + Math.cos(an) * R1, cy + Math.sin(an) * R1 + r * r * 20 * DPR, 1, 1);
                if (j % 2 === 0) { g.globalAlpha = Math.min(1, (1 - r) * .9) * di.night; g.fillStyle = col; sq(g, cx + Math.cos(an) * R2, cy + Math.sin(an) * R2 + r * r * 14 * DPR, 1, 1); }
              }
            }
          }
          g.globalAlpha = 1;
        }
      }
      g.restore();
    }
    TL = INDRAW;
  };

  /* ---------- 6. 글자 층: 픽셀 말풍선 · 요청 · 공사 · 떠오르는 글자 ---------- */
  bubble = function (wx, wy, txt) { BUBQ.push([wx, wy, txt]); };
  const OL = '#2B1D24', SH = 'rgba(30,18,36,.38)';
  const qU = () => Math.max(2, Math.round(2 * DPR));
  const sn = (v, q) => Math.round(v / q) * q;
  /* 장치 픽셀 단위 상자: 외곽선 1q, 모서리 1q 깎음, 아래로 단단한 그림자 */
  function pBox(g, x, y, w, h, q, fill, low) {
    g.fillStyle = SH; sRect(g, x + q, y + q, w, h, q);
    g.fillStyle = OL; sRect(g, x, y, w, h, q);
    g.fillStyle = fill; g.fillRect(x + q, y + q, w - 2 * q, h - 2 * q);
    if (low) { g.fillStyle = low; g.fillRect(x + q, y + h - 2 * q, w - 2 * q, q); }
  }
  /* 꼬리: 상자 아래 가운데 (c: 가운데 칸의 왼쪽 x, yb: 상자 아래 끝) — 5·3·1칸 계단 */
  function pTail(g, c, yb, q, fill, low) {
    g.fillStyle = SH; g.fillRect(c - q, yb + q, 4 * q, q); g.fillRect(c, yb + 2 * q, 3 * q, q); g.fillRect(c + q, yb + 3 * q, q, q);
    g.fillStyle = OL; g.fillRect(c - 2 * q, yb, 5 * q, q); g.fillRect(c - q, yb + q, 3 * q, q); g.fillRect(c, yb + 2 * q, q, q);
    g.fillStyle = low || fill; g.fillRect(c - q, yb - q, 3 * q, q); g.fillRect(c, yb, q, q);
  }
  function pText(g, txt, x, y, col, font) { g.font = font; g.fillStyle = col; PR.fillText.call(g, txt, Math.round(x), Math.round(y)); }
  const FF = ",Galmuri11,'Pretendard Variable',Pretendard,sans-serif";
  let F12 = '12px Galmuri11', F12B = 'bold 12px Galmuri11';

  function fx_textLayer(t) {
    if (typeof TITLE !== 'undefined' && TITLE) return;
    const g = SC, q = qU(), D = DPR;
    F12 = Math.round(12 * D) + 'px Galmuri11' + FF; F12B = 'bold ' + Math.round(12 * D) + 'px Galmuri11' + FF;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.textAlign = 'center'; g.textBaseline = 'middle';
    /* 로봇 말풍선 */
    for (const [wx, wy, txt] of BUBQ) {
      const s = toScreen(wx, wy); if (s.x < -30 || s.x > VW + 30 || s.y < -10 || s.y > VH + 40) continue;
      g.font = F12; const tw = g.measureText(txt).width;
      const w = sn(tw + 8 * q + 6 * D, q), h = sn(Math.max(24 * D, 12 * D + 7 * q), q);
      const sx = sn(s.x * D, q), cx = Math.max(6 * D + w / 2, Math.min(VW * D - 6 * D - w / 2, sx));
      const x = sn(cx - w / 2, q), y = sn(s.y * D - 5 * PXK, q) - 3 * q - h;
      pBox(g, x, y, w, h, q, '#FFFFFF', '#E9E4EE');
      pTail(g, Math.max(x + 3 * q, Math.min(x + w - 4 * q, sx)), y + h, q, '#FFFFFF', '#E9E4EE');
      pText(g, txt, x + w / 2, y + (h - q) / 2 + D * .5, '#232742', F12);
    }
    /* 주민 요청 풍선 */
    const env = pxS('fx:env');
    for (const k in PPL) {
      const p = PPL[k]; if (!(p.vis && G.reqs.some(r => r.who === k))) continue;
      const s = toScreen(p.x, p.y); const bb = Math.round(Math.sin(t * 4) * 1.5) * q;
      const w = sn(env.pw * 2 * D + 8 * q, q), h = sn(env.ph * 2 * D + 8 * q, q), sx = sn(s.x * D, q);
      const x = sx - sn(w / 2, q), y = sn(s.y * D - 27 * PXK, q) - 3 * q - h + bb;
      pBox(g, x, y, w, h, q, '#FF6B8B', '#E04E72');
      g.fillStyle = '#FF9DB4'; g.fillRect(x + 2 * q, y + q, w - 4 * q, q);
      pTail(g, sx - q, y + h, q, '#FF6B8B', '#E04E72');
      g.imageSmoothingEnabled = false; const es = Math.max(1, Math.round(2 * D));
      g.drawImage(env.c, Math.round(x + w / 2 - env.pw * es / 2), Math.round(y + h / 2 - env.ph * es / 2 - q / 2), env.pw * es, env.ph * es);
    }
    /* 공사 진행 */
    if (G.cons) {
      const b = BB[G.cons.id], si = siteInfo(b.id), s = toScreen(si.x, si.y - 2.9), pr = Math.min(1, G.cons.prog / b.work);
      const txt = b.n + ' · ' + Math.floor(pr * 100) + '%'; g.font = F12B; const tw = g.measureText(txt).width;
      const w = sn(Math.max(128 * D, tw + 8 * q + 8 * D), q), h = sn(42 * D, q), x = sn(s.x * D - w / 2, q), y = sn((s.y - 21) * D, q);
      pBox(g, x, y, w, h, q, '#FFF8EA', '#EADCC2');
      g.fillStyle = '#FFFFFF'; g.fillRect(x + 2 * q, y + q, w - 4 * q, q);
      pText(g, txt, x + w / 2, y + 2 * q + 8 * D, '#232742', F12B);
      const bw = sn(w - 8 * q, q), bx = x + sn((w - bw) / 2, q), bh = sn(10 * D, q), by = y + h - 3 * q - bh;
      g.fillStyle = OL; g.fillRect(bx, by, bw, bh);
      g.fillStyle = '#E3D8C6'; g.fillRect(bx + q, by + q, bw - 2 * q, bh - 2 * q);
      const seg = 2 * q, inner = bw - 2 * q, fw = Math.round(inner * pr / seg) * seg;
      if (fw > 0) { g.fillStyle = PAL.y3; g.fillRect(bx + q, by + q, fw, bh - 2 * q); g.fillStyle = PAL.y5; g.fillRect(bx + q, by + q, fw, q); g.fillStyle = PAL.y2; for (let i = seg; i < fw; i += seg * 3) g.fillRect(bx + q + i, by + q, q, bh - 2 * q); }
    }
    /* 떠오르는 글자: 픽셀 폰트 + 단단한 1칸 외곽선 */
    g.font = F12B; const o = Math.max(1, Math.round(D));
    for (const f of floats) {
      const s = toScreen(f.x, f.y - f.t * .8), x = Math.round(s.x * D), y = Math.round(s.y * D);
      g.globalAlpha = Math.max(0, Math.min(1, (f.life - f.t) * 2.5));
      g.fillStyle = '#FFFFFF';
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) PR.fillText.call(g, f.txt, x + dx * o, y + dy * o);
      g.fillStyle = 'rgba(43,29,36,.35)'; PR.fillText.call(g, f.txt, x, y + 2 * o);
      g.fillStyle = '#FFFFFF'; for (const dx of [-1, 0, 1]) PR.fillText.call(g, f.txt, x + dx * o, y + o);
      g.fillStyle = f.col; PR.fillText.call(g, f.txt, x, y);
    }
    g.restore(); g.globalAlpha = 1;
  }

  /* ---------- 10. 장비 아이콘: 16×16 픽셀을 정수배로 ---------- */
  const _eq = drawEquipIcon;
  drawEquipIcon = function (g, id) {
    const n = 'eq:' + id; if (!pxHas(n)) return _eq.apply(this, arguments);
    const s = pxS(n), W = g.canvas.width, H = g.canvas.height, k = Math.max(1, Math.floor(Math.min(W, H) * .76 / 16));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(43,29,36,.18)'; const sw = 12 * k, sx = Math.round(W / 2 - sw / 2 + k), sy = Math.round(H / 2 + 7 * k);
    g.fillRect(sx + k, sy, sw - 2 * k, k); g.fillRect(sx, sy + k, sw, k); g.fillRect(sx + k, sy + 2 * k, sw - 2 * k, k);
    g.drawImage(s.c, Math.round(W / 2 - 8 * k), Math.round(H / 2 - 8 * k), 16 * k, 16 * k);
    g.restore();
  };
})();
