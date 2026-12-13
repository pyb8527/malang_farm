/* ===================================================================
   v10 밭 아트: 마른 밭 금 · 비료 알갱이 · 익음 표시 · 품질 별 · 비료 자루 · 스킬 폭죽 · 로봇 기지개/앉기
   (patch12_xfarm.py 가 메인 스크립트 끝에 넣음 · v8 모듈보다 먼저 실행)
   =================================================================== */

/* ---------- 마른 밭(심었는데 물이 없음): 갈라진 금 (색이 아니라 모양으로 구분) ---------- */
pxDef('xf:crack', 16, 16, 0, 0, p => {
  const c = 'd0', h = 'd4';
  /* 왼쪽 위 금 */
  p.px(2, 3, c); p.px(3, 4, c); p.px(4, 4, c); p.px(5, 5, c); p.px(5, 6, c); p.px(6, 7, c); p.px(4, 6, c);
  p.px(3, 5, h); p.px(6, 6, h);
  /* 오른쪽 금 */
  p.px(13, 5, c); p.px(12, 6, c); p.px(12, 7, c); p.px(11, 8, c); p.px(13, 8, c); p.px(10, 9, c);
  p.px(13, 7, h); p.px(11, 7, h);
  /* 아래 금 */
  p.px(4, 12, c); p.px(5, 12, c); p.px(6, 13, c); p.px(7, 13, c); p.px(8, 12, c); p.px(6, 11, c);
  p.px(5, 13, h); p.px(8, 13, h);
});

/* ---------- 비료 표시: 거름(갈색 덩이) · 황금 비료(노란 알갱이 + 십자 반짝) · 작물에 덜 가리게 아래 가장자리에 ---------- */
pxDef('xf:fert1', 16, 16, 0, 0, p => {
  for (const x of [1, 4, 10, 13]) { p.rect(x, 14, 2, 1, 'o2'); p.px(x, 13, 'w1'); p.px(x + 1, 13, x % 2 ? 'g5' : 'g4'); }
});
pxDef('xf:fert2', 16, 16, 0, 0, p => {
  for (const x of [1, 4, 10]) { p.px(x, 14, 'y2'); p.px(x + 1, 14, 'y3'); p.px(x, 13, 'y4'); p.px(x + 1, 13, 'y5'); }
  /* 오른쪽 아래 십자 반짝 */
  p.px(14, 11, 'y6'); p.px(13, 12, 'y5'); p.px(14, 12, 'W'); p.px(15, 12, 'y5'); p.px(14, 13, 'y6');
});
/* 작물 앞에 그리는 작은 비료 표시: 알갱이 셋 (거름 갈색 · 황금 노랑 + 반짝 점) */
for (const t of [1, 2]) pxDef('xf:fm' + t, 9, 7, 1, 6, p => {
  const A = t === 2 ? 'y2' : 'w2', H = t === 2 ? 'y5' : 'd5';
  for (const [x, y] of [[1, 3], [3, 1], [5, 3]]) { p.px(x, y, H); p.px(x + 1, y, A); p.px(x, y + 1, A); p.px(x + 1, y + 1, A); }
  p.outline('o');
  if (t === 2) { p.px(7, 0, 'W'); p.px(8, 1, 'y6'); }
});

/* ---------- 물이 필요한 칸: 속이 빈 물방울 (작물 앞에 그림 · 색이 아니라 모양으로) ---------- */
pxDef('xf:dry', 7, 8, 3, 7, p => {
  p.map(['...a...', '..aba..', '.ab.ba.', '.ab.ba.', 'ab...ba', 'ab...ba', '.abbba.', '..aaa..'], { a: 'o2', b: 'W' });
});

/* ---------- 익음 표시: 네 갈래 반짝이 (두 프레임) ---------- */
pxDef('xf:ripe:0', 9, 9, 4, 4, p => {
  p.map(['....y....', '....y....', '...yWy...', '..yWWWy..', 'yyWWWWWyy', '..yWWWy..', '...yWy...', '....y....', '....y....'], { y: 'y4', W: 'W' });
  p.outline('o2');
});
pxDef('xf:ripe:1', 9, 9, 4, 4, p => {
  p.map(['.........', '....y....', '....y....', '...yWy...', '.yyWWWyy.', '...yWy...', '....y....', '....y....', '.........'], { y: 'y5', W: 'W' });
  p.outline('o2');
});

/* ---------- 품질 별: 은(작은 별 · 테두리 회색) · 금(큰 별 + 빛줄기) ---------- */
pxDef('xf:qs1', 9, 9, 4, 4, p => {
  p.map(['.........', '....a....', '...aba...', '.aaabaaa.', '..abbba..', '...aaa...', '..aa.aa..', '..a...a..', '.........'], { a: 's4', b: 'W' });
  p.outline('s1');
});
pxDef('xf:qs2', 11, 11, 5, 5, p => {
  p.map(['.....a.....', '.....a.....', '....aba....', '.aaaabaaaa.', '..aabbbaa..', '...abbba...', '...aaaaa...', '..aaa.aaa..', '..aa...aa..', '.a.......a.', '...........'], { a: 'y3', b: 'y6' });
  p.px(5, 4, 'W');
  p.outline('y0');
});

/* ---------- 비료 자루 (핫바 · 창 썸네일) ---------- */
function xf_bag(p, body, hi, sh, tie, mark) {
  p.oval(8, 10.5, 5.6, 4.8, body);
  p.rect(5, 4, 6, 4, body);
  p.oval(6.5, 9, 2.2, 2.6, hi);
  p.oval(10.5, 12.5, 2.6, 1.6, sh);
  p.hl(5, 5, 6, tie); p.px(4, 3, body); p.px(11, 3, body); p.hl(6, 3, 4, hi);
  mark(p);
  p.outline('o');
}
pxDef('xf:bag1', 16, 16, 8, 8, p => xf_bag(p, 'w3', 'w4', 'w2', 'w1', q => { q.px(8, 9, 'g4'); q.px(9, 10, 'g3'); q.px(7, 10, 'g3'); q.px(8, 11, 'g2'); q.px(8, 12, 'g2'); }));
pxDef('xf:bag2', 16, 16, 8, 8, p => xf_bag(p, 'y3', 'y5', 'y2', 'y1', q => { q.px(8, 9, 'W'); q.px(7, 10, 'y6'); q.px(9, 10, 'y6'); q.px(8, 10, 'W'); q.px(8, 11, 'y6'); q.px(6, 12, 'y6'); q.px(10, 12, 'y6'); }));

/* ---------- 스킬 발동 폭죽: 빛줄기 8개가 퍼짐 (3 프레임) ---------- */
for (let f = 0; f < 3; f++) {
  const S = 23, C = 11;
  pxDef('xf:burst:' + f, S, S, C, C, p => {
    const r0 = 3 + f * 3, r1 = r0 + 3 - f;
    for (let a = 0; a < 8; a++) {
      const ang = a * Math.PI / 4, dx = Math.cos(ang), dy = Math.sin(ang);
      for (let r = r0; r <= r1; r++) p.px(Math.round(C + dx * r), Math.round(C + dy * r), r === r1 ? 'y4' : 'W');
    }
    if (f === 0) { p.px(C, C, 'W'); p.px(C - 1, C, 'y5'); p.px(C + 1, C, 'y5'); p.px(C, C - 1, 'y5'); p.px(C, C + 1, 'y5'); }
  });
}

/* ---------- 로봇 쉬는 동작: s0 기지개(팔 위로) · s1 앉아 졸기 ---------- */
if (typeof ac_BOT_FR === 'object' && typeof ac_BOTS === 'object' && typeof ac_bot === 'function') {
  ac_BOT_FR.s0 = { dy: -1, face: 'happy', aF: [15, 15, 17, 11], aB: [5, 15, 3, 11], ear: -1 };
  ac_BOT_FR.s1 = { dy: 2, face: 'blink', fl: [6, 21], fr: [13, 21], aF: [15, 18, 17, 19], aB: [5, 18, 3, 19] };
  for (const k in ac_BOTS) for (const fr of ['s0', 's1']) pxDef(`bot:${k}:${fr}`, 20, 24, 10, 23, P => ac_bot(P, k, ac_BOT_FR[fr]));
}
