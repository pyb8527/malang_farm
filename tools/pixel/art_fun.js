/* ===================================================================
   v9 놀이 아트: 곤충 12종(16×16, 2프레임) · 우편 분류(우편함 · 편지 · 기호) · 곤충 꾸미기 5종
   =================================================================== */

/* ---------- 곤충 ---------- 위에서 본 모습. 왼쪽 절반을 그리고 symX 로 대칭 */
const AF_BUG = {};
{
  const ant = (p, c, open) => { p.px(6, 3, c); p.px(5, 2, c); p.px(4, open ? 1 : 2, c); };
  /* 나비 날개: open=펼침, 아니면 접힘(좁게) */
  const wings = (p, open, up, lo) => {
    if (open) { p.oval(4.2, 5.6, 4.1, 3.7, up); p.oval(4.9, 10.6, 3.2, 2.8, lo); }
    else { p.oval(5.8, 5.8, 2.3, 3.6, up); p.oval(6.2, 10.4, 1.8, 2.5, lo); }
  };
  const body = (p, c, hi) => { p.vl(7, 4, 9, c); p.px(7, 4, hi || c); p.px(7, 3, c); };
  const fin = (p, oc) => { p.symX(); p.outline(oc || 'o'); };
  const def = (id, fn) => { AF_BUG[id] = 1; for (let f = 0; f < 2; f++) pxDef('bug:' + id + ':' + f, 16, 16, 8, 8, p => fn(p, f === 0)); };

  /* 1 배추흰나비 */
  def('whitebf', (p, o) => {
    wings(p, o, 'W', 's6');
    if (o) { p.px(1, 3, 's2'); p.px(2, 3, 's2'); p.px(1, 4, 's3'); p.px(3, 6, 's2'); p.px(4, 11, 's4'); p.px(2, 6, 's5'); }
    else { p.px(5, 3, 's2'); p.px(5, 6, 's3'); }
    body(p, 's2', 's3'); ant(p, 's1', o); fin(p, 'o2');
  });
  /* 2 무당벌레 */
  def('ladybug', (p, o) => {
    const k = o ? 0 : 1;
    p.line(3, 6 + k, 1, 5 + k, 'o'); p.line(3, 9, 1, 10 - k, 'o'); p.line(3, 12 - k, 2, 14, 'o');
    p.oval(8, 9.5, 5.6, 5.2, 'r3'); p.oval(6.2, 7.6, 2, 1.6, 'r4'); p.px(5, 7, 'r5');
    p.oval(8, 12.5, 4.5, 2, 'r2');
    p.px(5, 10, 'o'); p.px(5, 11, 'o'); p.px(4, 10, 'o'); p.px(6, 13, 'o'); p.px(3, 8, 'o');
    p.oval(8, 4.4, 3.3, 2.2, 'o2'); p.px(6, 4, 'W'); p.px(5, 4, 's5');
    p.vl(7, 6, 9, 'r1');
    fin(p);
  });
  /* 3 호랑나비 */
  def('swallow', (p, o) => {
    wings(p, o, 'y4', 'y3');
    if (o) {
      for (const x of [2, 4]) p.vl(x, 2, 7, 'o2'); p.px(0, 5, 'o2'); p.px(1, 3, 'o2'); p.hl(1, 8, 6, 'o2');
      p.px(3, 12, 'c3'); p.px(4, 12, 'c3'); p.px(5, 13, 'r3'); p.px(3, 14, 'o2'); p.px(2, 13, 'o2');
      p.px(4, 14, 'y3'); p.px(4, 15, 'o2');
    } else { p.vl(5, 3, 5, 'o2'); p.px(6, 12, 'c3'); p.px(6, 13, 'r3'); }
    body(p, 'o2', 's1'); ant(p, 'o2', o); fin(p);
  });
  /* 4 매미 */
  def('cicada', (p, o) => {
    const s = o ? 0 : 1;
    p.oval(4.6 + s, 10, 2.8, 5.6, 'b6'); p.line(6 + s, 5, 3 + s, 14, 'b4'); p.line(6 + s, 7, 5 + s, 13, 'b5'); p.px(3 + s, 12, 'b4');
    p.oval(8, 7.4, 3.2, 4.4, 't1'); p.oval(8, 6.2, 2.4, 2.4, 't2'); p.px(6, 5, 't3');
    p.oval(8, 3.2, 3.4, 1.8, 'o2'); p.px(5, 3, 'r3'); p.px(5, 2, 'r4');
    p.vl(7, 8, 5, 'g1');
    fin(p);
  });
  /* 5 반딧불이 */
  def('firefly', (p, o) => {
    p.oval(6.4, 8, 1.8, 4, o ? 'c5' : 'b6');
    p.oval(8, 7, 2.4, 4, 'o2'); p.px(7, 4, 's2');
    p.oval(8, 3.2, 2, 1.4, 'r2'); p.px(7, 3, 'r4');
    p.oval(8, 12, 2.6, 2.4, o ? 'y5' : 'y4'); p.px(7, 11, 'y6');
    p.symX();
    p.outline('o');
    if (o) { for (const [x, y] of [[4, 12], [11, 12], [8, 15], [5, 14], [10, 14]]) if (!p.get(x, y) || x === 8) p.px(x, y, '#FAD86799'); }
  });
  /* 6 장수풍뎅이 */
  def('rhino', (p, o) => {
    const k = o ? 0 : 1;
    p.line(3, 7 + k, 1, 6 + k, 'o'); p.line(3, 10, 1, 11 - k, 'o'); p.line(4, 13 - k, 2, 15, 'o');
    p.oval(8, 10.4, 5, 5, 'w1'); p.oval(6.4, 9, 1.6, 2.6, 'w2'); p.px(5, 8, 'w3'); p.px(5, 9, 'w3');
    p.vl(7, 7, 8, 'w0');
    p.oval(8, 5.6, 4, 2.4, 'w2'); p.px(5, 5, 'w3'); p.px(6, 5, 'w4');
    p.vl(7, 0, 4, 'w2'); p.px(7, 0, 'w3'); p.px(6, 1, 'w2');
    fin(p);
  });
  /* 7 고추잠자리 */
  def('dragonfly', (p, o) => {
    const d = o ? 0 : 1;
    p.oval(3.6, 5.6 - d, 3.9, 1.5, 'b6'); p.hl(1, 5 - d, 6, 'b5'); p.px(0, 5 - d, 'r4');
    p.oval(3.8, 8.6 + d, 3.6, 1.4, 'b6'); p.hl(1, 8 + d, 6, 'b5');
    p.vl(7, 4, 12, 'r3'); p.px(7, 6, 'r4'); p.px(7, 10, 'r2'); p.px(7, 13, 'r2');
    p.oval(8, 3, 2.6, 1.6, 'r2'); p.px(6, 2, 'r4');
    fin(p);
  });
  /* 8 귀뚜라미 */
  def('cricket', (p, o) => {
    const k = o ? 0 : 1;
    p.line(6, 3, 3, 0, 'w1'); p.line(3, 0, 0, 1 + k, 'w1');
    p.line(5, 9, 2, 12 + k, 'w1'); p.line(2, 12 + k, 3, 15, 'w0'); p.px(3, 11 + k, 'w2');
    p.line(5, 6, 3, 5 - k, 'w0');
    p.oval(8, 9.4, 3, 5.4, 'w1'); p.oval(7, 8.4, 1.2, 3, 'w2'); p.px(6, 7, 'w3');
    p.oval(8, 4, 2.4, 1.8, 'w0'); p.px(6, 4, 'y4');
    p.vl(7, 7, 7, 'w0');
    fin(p);
  });
  /* 9 사마귀 */
  def('mantis', (p, o) => {
    const k = o ? 0 : 1;
    p.line(5, 7, 3, 4 - k, 'g4'); p.line(3, 4 - k, 4, 2 - k, 'g5'); p.px(3, 5 - k, 'g3');
    p.line(6, 10, 3, 12, 'g2'); p.line(6, 12, 4, 15, 'g2');
    p.oval(8, 11, 2.6, 4.4, 'g4'); p.oval(7.2, 10, 1, 3, 'g5');
    p.vl(7, 5, 3, 'g3');
    p.hl(5, 2, 3, 'g4'); p.hl(6, 3, 2, 'g4'); p.px(5, 1, 'y4'); p.px(7, 4, 'g4');
    fin(p, 'g1');
  });
  /* 10 겨울자나방 */
  def('moth', (p, o) => {
    if (o) { p.oval(4, 6.2, 4, 3.4, 'd5'); p.oval(4.6, 10.6, 3, 2.4, 'd4'); p.hl(1, 6, 5, 'd3'); p.px(3, 4, 'd6'); p.px(2, 5, 'd6'); p.px(4, 8, 'd3'); }
    else { p.oval(5.6, 7, 2.4, 4.4, 'd5'); p.vl(5, 5, 4, 'd3'); }
    p.vl(7, 4, 9, 'd3'); p.vl(7, 5, 6, 'd2'); p.px(7, 4, 'd4');
    p.px(6, 3, 'd2'); p.px(5, 2, 'd3'); p.px(4, 2, 'd2'); p.px(5, 1, 'd2');
    fin(p, 'w1');
  });
  /* 11 눈꽃나비 */
  def('snowbf', (p, o) => {
    wings(p, o, 'c5', 'c4');
    if (o) { p.px(2, 4, 'W'); p.px(1, 5, 'W'); p.px(3, 5, 'W'); p.px(2, 6, 'W'); p.px(2, 5, 'c3'); p.px(4, 10, 'W'); p.px(5, 11, 'W'); p.hl(0, 6, 1, 'c3'); p.px(1, 3, 'c3'); }
    else { p.px(5, 5, 'W'); p.px(5, 7, 'W'); }
    body(p, 'c1', 'c2'); ant(p, 'c1', o); fin(p, 'c0');
  });
  /* 12 무지개나비 */
  def('rainbow', (p, o) => {
    wings(p, o, 'r4', 'v3');
    const band = (x0, x1, c) => { for (let y = 0; y < 16; y++) for (let x = x0; x <= x1; x++) if (p.get(x, y) && y < 9) p.px(x, y, c); };
    if (o) { band(0, 1, 'v3'); band(2, 3, 'c3'); band(4, 4, 't3'); band(5, 5, 'y4'); p.px(3, 4, 'W'); p.px(4, 11, 'p4'); p.px(3, 10, 'W'); }
    else { band(4, 5, 'c3'); band(6, 6, 'y4'); p.px(5, 5, 'W'); }
    body(p, 'v1', 'v2'); ant(p, 'v1', o); fin(p, 'v0');
  });
}

/* ---------- 우편 분류 ---------- 0 빨강 하트 · 1 파랑 물방울 · 2 노랑 별 · 3 초록 잎 */
const AF_MC = [['r1', 'r2', 'r3', 'r4', 'r5'], ['c1', 'c2', 'c3', 'c4', 'c5'], ['y1', 'y2', 'y3', 'y4', 'y5'], ['t1', 't2', 't3', 't4', 't5']];
const AF_SYM = [
  ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...', '.......'],
  ['...X...', '..XXX..', '.XXXXX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..'],
  ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'],
  ['....XXX', '..XXXXX', '.XXXXXX', '.XXXXX.', 'XXXXX..', '.X.....', 'X......']];
for (let i = 0; i < 4; i++) {
  const C = AF_MC[i];
  /* 기호 (UI 용) */
  pxDef('mg:sym:' + i, 9, 9, 4, 4, p => { p.map(AF_SYM[i], { X: C[2] }, 1, 1); p.outline('o'); });
  /* 우편함: 깃발 내림(0) · 올림(1) */
  for (let f = 0; f < 2; f++) pxDef('mg:box:' + i + ':' + f, 24, 30, 11, 29, p => {
    p.rect(9, 17, 4, 12, 'w2'); p.vl(9, 17, 12, 'w3'); p.vl(12, 17, 12, 'w1'); p.rect(7, 27, 8, 2, 'w1'); p.hl(7, 27, 8, 'w2');
    p.rect(2, 6, 18, 12, C[2]); p.oval(11, 6.5, 9, 3.6, C[2]);
    p.oval(9, 5.2, 6, 1.6, C[3]); p.hl(5, 4, 4, C[4]);
    p.vl(2, 6, 12, C[3]); p.hl(2, 17, 18, C[1]); p.vl(19, 6, 12, C[1]);
    p.rect(5, 7, 12, 2, 'o'); p.hl(5, 9, 12, C[1]);
    p.rect(6, 10, 10, 8, 'y6'); p.hl(6, 17, 10, 'd5'); p.map(AF_SYM[i], { X: C[2] }, 7, 10);
    if (f) { p.vl(21, 1, 9, 's3'); p.rect(21, 1, 3, 3, 'r3'); p.px(21, 1, 'r4'); }
    else { p.hl(20, 9, 3, 's3'); p.rect(22, 8, 2, 4, 'r2'); }
    p.outline('o');
    p.shadow(12, 29, 7, 1.3, .3);
  });
  /* 편지 */
  pxDef('mg:let:' + i, 19, 14, 9, 7, p => {
    p.rect(0, 0, 19, 14, 'y6'); p.hl(0, 13, 19, 'd5');
    for (let x = 0; x < 19; x += 4) { p.hl(x, 0, 2, C[2]); p.hl(x + 2, 13, 2, C[2]); }
    p.line(1, 1, 9, 7, 'd5'); p.line(17, 1, 9, 7, 'd5');
    p.rect(10, 4, 8, 8, C[4]); p.frame(10, 4, 8, 8, C[3]);
    p.map(AF_SYM[i], { X: C[2] }, 10, 5);
    p.outline('o');
  });
}
pxDef('mg:let:gold', 19, 14, 9, 7, p => {
  p.rect(0, 0, 19, 14, 'y4'); p.hl(0, 0, 19, 'y5'); p.hl(0, 13, 19, 'y2');
  p.line(1, 1, 9, 7, 'y2'); p.line(17, 1, 9, 7, 'y2');
  p.rect(10, 4, 8, 8, 'y6'); p.frame(10, 4, 8, 8, 'y2'); p.map(AF_SYM[2], { X: 'y3' }, 10, 5); p.px(13, 6, 'W');
  p.px(2, 3, 'W'); p.px(3, 2, 'y6');
  p.outline('y1');
});
/* 위쪽 편지 투입구 */
pxDef('mg:chute', 30, 16, 15, 0, p => {
  p.rect(2, 0, 26, 10, 's3'); p.hl(2, 0, 26, 's4'); p.vl(2, 0, 10, 's4'); p.vl(27, 0, 10, 's2');
  p.rect(0, 9, 30, 5, 's2'); p.hl(0, 9, 30, 's4'); p.hl(0, 13, 30, 's1');
  p.rect(5, 11, 20, 2, 'o');
  for (const x of [5, 24]) { p.px(x, 4, 's5'); p.px(x, 5, 's1'); }
  p.rect(12, 2, 6, 4, 'r3'); p.hl(12, 2, 6, 'r4');
  p.outline('o');
});

/* ---------- 곤충 꾸미기 ---------- */
pxDef('deco:bfgarden', 32, 26, 16, 24, p => {
  p.oval(16, 18, 14, 6.5, 'g2'); p.oval(11, 15, 7, 5, 'g3'); p.oval(21, 15, 7, 5, 'g3'); p.oval(16, 12, 6, 4.5, 'g4'); p.oval(14, 10.5, 3, 2, 'g5');
  const fl = [[7, 14, 'p3'], [12, 10, 'y4'], [19, 11, 'W'], [24, 15, 'p4'], [10, 18, 'W'], [17, 16, 'p3'], [22, 19, 'y4'], [14, 20, 'p4'], [26, 19, 'W'], [5, 19, 'y4']];
  for (const [x, y, c] of fl) { p.px(x, y, c); p.px(x + 1, y, c); p.px(x, y + 1, c); p.px(x + 1, y + 1, c); p.px(x, y, 'y5'); }
  p.rect(4, 21, 24, 3, 'w2'); p.hl(4, 21, 24, 'w3'); p.hl(4, 23, 24, 'w1');
  p.outline('g1');
  /* 나비 두 마리 */
  p.map(['a.a', '.o.'], { a: 'p4', o: 'o2' }, 4, 2); p.map(['b.b', 'bob'], { b: 'y4', o: 'o2' }, 25, 3);
  p.shadow(17, 24.5, 13, 1.5, .28);
});
pxDef('deco:firejar', 18, 26, 9, 24, p => {
  p.oval(9, 21, 7.5, 3.5, 'w2'); p.rect(2, 17, 15, 5, 'w2'); p.oval(9, 17, 7.5, 2.4, 'w4'); p.oval(9, 17, 5, 1.4, 'w3'); p.vl(2, 17, 5, 'w3'); p.vl(16, 17, 5, 'w1');
  p.rect(4, 6, 10, 11, 'b5'); p.oval(9, 6, 5, 1.6, 'b5'); p.vl(4, 6, 11, 'b6'); p.vl(13, 6, 11, 'b4'); p.hl(4, 16, 10, 'b4');
  p.rect(5, 3, 8, 3, 'w3'); p.hl(5, 3, 8, 'w4'); p.hl(5, 5, 8, 'w1'); p.hl(6, 2, 6, 'w2');
  for (const [x, y] of [[7, 9], [10, 11], [8, 14], [11, 8]]) { p.px(x, y, 'y5'); p.px(x + 1, y, 'y4'); }
  p.px(6, 8, 'W'); p.px(6, 9, 'b6');
  p.outline('o');
  p.shadow(10, 24.5, 7, 1.3, .28);
});
pxDef('deco:bughotel', 24, 34, 12, 32, p => {
  p.rect(10, 24, 4, 8, 'w1'); p.vl(10, 24, 8, 'w2');
  for (let j = 0; j < 7; j++) p.hl(11 - j - 1, 2 + j, 4 + j * 2, j < 2 ? 'r3' : 'r2'); for (let j = 0; j < 7; j++) p.px(11 - j - 1, 2 + j, 'r4');
  p.rect(3, 9, 18, 16, 'w3'); p.frame(3, 9, 18, 16, 'w1'); p.hl(3, 16, 18, 'w1'); p.vl(11, 9, 16, 'w1');
  for (const [x, y] of [[5, 11], [8, 11], [5, 13], [8, 13]]) { p.rect(x, y, 2, 2, 'd5'); p.px(x, y, 'd1'); }
  for (let y = 11; y < 16; y++) p.hl(13, y, 6, y % 2 ? 'y3' : 'y4');
  p.rect(4, 17, 7, 7, 'w2'); for (let y = 18; y < 24; y += 2) p.hl(5, y, 5, 'w4');
  for (const [x, y] of [[13, 18], [16, 18], [13, 21], [16, 21]]) { p.rect(x, y, 3, 3, 'd4'); p.px(x + 1, y + 1, 'o2'); }
  p.outline('o');
  p.shadow(13, 32.5, 6, 1.2, .28);
});
pxDef('deco:bugframe', 26, 32, 13, 30, p => {
  p.line(6, 18, 3, 30, 'w1'); p.line(19, 18, 22, 30, 'w1'); p.line(13, 18, 13, 30, 'w2');
  p.rect(2, 2, 22, 17, 'w2'); p.frame(2, 2, 22, 17, 'w3'); p.hl(2, 2, 22, 'w4');
  p.rect(4, 4, 18, 13, 'd6'); p.hl(4, 4, 18, 'y6');
  const mini = (x, y, a, b) => { p.px(x, y, a); p.px(x + 2, y, a); p.px(x, y + 1, b); p.px(x + 2, y + 1, b); p.px(x + 1, y, 'o2'); p.px(x + 1, y + 1, 'o2'); p.px(x + 1, y + 2, 'o2'); };
  mini(6, 7, 'y4', 'y3'); mini(12, 6, 'c4', 'c3'); mini(17, 8, 'r4', 'r3'); mini(9, 12, 'v4', 'p3'); mini(15, 12, 'W', 's5');
  p.px(20, 5, 'W'); p.px(19, 6, 'W');
  p.outline('o');
  p.shadow(13, 30.5, 9, 1.3, .26);
});
pxDef('deco:goldnet', 18, 38, 9, 36, p => {
  p.rect(4, 31, 10, 5, 's3'); p.hl(4, 31, 10, 's4'); p.hl(4, 35, 10, 's1'); p.oval(9, 31, 5, 1.2, 's4');
  p.vl(8, 13, 18, 'y2'); p.vl(9, 13, 18, 'y3'); p.px(9, 20, 'y5'); p.px(9, 24, 'y5');
  p.oval(9, 7, 7.4, 6.4, 'y3'); p.oval(9, 7, 6, 5, 's6'); p.dith(4, 3, 11, 9, 's5', 0);
  p.oval(6, 4, 1.4, 1, 'W'); p.px(4, 2, 'y5'); p.px(3, 4, 'y5');
  p.outline('y0');
  p.shadow(10, 36.5, 6, 1.2, .26);
});
