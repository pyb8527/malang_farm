/* ===================================================================
   v6 픽셀 아이콘 팩: 가공품(item:goods) · 물고기(item:fish) · 공방 기계(mach:)
   - item:* 16x16, 앵커 (8,8) 아이콘 중심
   - mach:* 24x24, 앵커 (12,22) 바닥 중앙
   - 헬퍼는 모두 ai_ 접두어
   =================================================================== */

/* ---------- 색 도우미: c1/c2 같은 임의 색에서 5단 램프를 만든다 ---------- */
function ai_rgb(h) { h = PAL[h] || h; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function ai_hex(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function ai_mix(a, b, t) { const A = ai_rgb(a), B = ai_rgb(b); return ai_hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function ai_lum(h) { const c = ai_rgb(h); return (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255; }
/* [가장 어두움, 어두움, 기본, 밝음, 하이라이트] : 그림자는 보라 쪽, 밝은 쪽은 노랑 쪽 */
function ai_ramp(h) {
  let base = PAL[h] || h;
  if (ai_lum(base) > .93) base = ai_mix(base, '#C8BED6', .1);
  return [ai_mix(base, '#2A1838', .6), ai_mix(base, '#3B2A5E', .3), base, ai_mix(base, '#FFF1BE', .4), ai_mix(base, '#FFFCEC', .75)];
}
/* 공용 범례: 1~5 = c1 램프, a~e = c2 램프, 나머지는 고정 팔레트 */
function ai_leg(c1, c2, ext) {
  const A = ai_ramp(c1), B = ai_ramp(c2 || c1);
  const L = { 1: A[0], 2: A[1], 3: A[2], 4: A[3], 5: A[4], a: B[0], b: B[1], c: B[2], d: B[3], e: B[4],
    o: 'o', W: 'W', g: 'g2', G: 'g3', h: 'g4', H: 'g5', w: 'w1', x: 'w2', X: 'w3', Z: 'w4', z: 'w5',
    k: 'd6', K: 'd5', n: 's2', m: 's3', M: 's4', N: 's5', q: 'b3', Q: 'b4', j: 'b5', J: 'b6',
    r: 'r2', R: 'r3', y: 'y3', Y: 'y4', u: 'y5', v: 'v2', V: 'v3', p: 'p3', P: 'p4', t: 't3', T: 't4', s: 's1' };
  return Object.assign(L, ext || {});
}
/* 행 길이 검사 + 그리기 */
function ai_map(p, rows, leg, ox, oy) {
  rows.forEach((r, i) => { if (r.length !== p.w && !ox) throw new Error('ai_map row ' + i + ' len ' + r.length); });
  p.map(rows, leg, ox, oy);
}
/* 아이콘 하나 등록: 그림 → 외곽선 → (외곽선 밖) 반짝임 */
function ai_icon(id, rows, c1, c2, ext, after) {
  pxDef('item:' + id, 16, 16, 8, 8, p => {
    ai_map(p, rows, ai_leg(c1, c2, ext));
    p.outline('o');
    if (after) after(p);
  });
}
/* 4방향 작은 반짝임(외곽선 없음) */
function ai_spark(p, x, y, c) { p.px(x, y, c || 'y6'); p.px(x - 1, y, c || 'y5'); p.px(x + 1, y, c || 'y5'); p.px(x, y - 1, c || 'y5'); p.px(x, y + 1, c || 'y5'); }
/* 김(스팀) 두 가닥 */
function ai_steam(p, x, y) { const S = ['s5', 's6']; [[0, 0], [1, -1], [0, -2], [3, 0], [4, -1], [3, -2]].forEach(([dx, dy], i) => p.px(x + dx, y + dy, S[i % 2])); }

/* ===================================================================
   가공품 34종
   =================================================================== */
const ai_GOODS = {"flour":["bag","#F7EEDC","#E8C27A"],"cornmeal":["bag","#FFE9A8","#F2B630"],"ricepowder":["bag","#FFFFFF","#C9D6E8"],"carrotjuice":["bottle","#FF9A4A","#7BD389"],"tomatojuice":["bottle","#FF5A5A","#7BD389"],"smoothie":["cup","#FF8FB0","#FFFFFF"],"grapejuice":["bottle","#9B6BE0","#7BD389"],"blueshake":["cup","#7A86E8","#FFFFFF"],"pinejuice":["bottle","#FFC93C","#7BD389"],"bread":["bread","#E8B26A","#FFF1D6"],"potatobread":["bread","#C99A66","#F5E3C8"],"cornbread":["bread","#F5C84A","#FFF1C2"],"pumpkinpie":["pie","#FF9F43","#E8B26A"],"berrycake":["cake","#FFFFFF","#FF5A7A"],"ricecake":["cake","#FFD6E6","#B7E4A8"],"berryjam":["jar","#E8384F","#FFFFFF"],"grapejam":["jar","#7B4FC0","#FFFFFF"],"bluejam":["jar","#4A5FC0","#FFFFFF"],"starjam":["jar","#FFD84D","#FFFFFF"],"tomatopickle":["jar","#FF6B6B","#7BD389"],"kimchi":["bowl","#E8534A","#FFF3DC"],"pepperpickle":["jar","#C0392B","#7BD389"],"eggplantdish":["bowl","#7A4FA0","#FFF3DC"],"grilledfish":["plate","#C98E58","#FFFFFF"],"trouttoast":["plate","#F2A0A0","#FFFFFF"],"spicystew":["bowl","#E8534A","#FFF3DC"],"salmonsteak":["plate","#FF9A7A","#FFFFFF"],"eelrice":["bowl","#8A5A3A","#FFFFFF"],"lavtea":["cup","#B7A8FF","#FFFFFF"],"ginsengtea":["cup","#D9A15F","#FFFFFF"],"coffeecup":["cup","#6B4527","#FFFFFF"],"sunbouquet":["bouquet","#FFD84D","#7BD389"],"lavbag":["bag","#C9B8FF","#8A6AD0"],"rosebouquet":["bouquet","#FF6B8B","#7BD389"]};
const ai_g = id => ai_GOODS[id];

/* --- 자루 (가루류): c1 자루, c2 라벨 --- */
const ai_SACK = [
  '................',
  '.....4.44.3.....',
  '....45443332....',
  '.....444332.....',
  '......ZXXx......',
  '.....443332.....',
  '....45333332....',
  '...4433333322...',
  '..443333333322..',
  '..43dddddddc22..',
  '..43dccbcccc22..',
  '..43dcbbbccc22..',
  '..43ccccccbb22..',
  '..433333333222..',
  '...2222222221...',
  '................'];
ai_icon('flour', ai_SACK, '#F7EEDC', '#E8C27A');
ai_icon('cornmeal', ai_SACK, '#FFE9A8', '#F2B630');
ai_icon('ricepowder', ai_SACK, '#FFFFFF', '#C9D6E8');
/* 라벤더 향주머니: 작은 천 주머니 + 리본 + 라벤더 가지 */
ai_icon('lavbag', [
  '.......V.v......',
  '......Vv.Vv.....',
  '.......vVv......',
  '........G.......',
  '.....4.4G43.....',
  '....4544433.....',
  '.....ddcbbb.....',
  '....4bc3abb3....',
  '...4433333322...',
  '..453333333322..',
  '..433333333322..',
  '..433332333322..',
  '..433322233322..',
  '..433333233222..',
  '...2222222221...',
  '................'], '#C9B8FF', '#8A6AD0');

/* --- 주스 병: c1 주스, 초록 잎 라벨, 코르크 --- */
const ai_BOTTLE = [
  '................',
  '......ZXXx......',
  '......XXxx......',
  '......JjjQ......',
  '......JjQQ......',
  '.....JjjjQQ.....',
  '....J5433332....',
  '....J4333332....',
  '....kkkkhkkK....',
  '....kkk43kkK....',
  '....kkk32kkK....',
  '....J4333332....',
  '....J4333322....',
  '....43333222....',
  '.....222221.....',
  '................'];
['carrotjuice', 'tomatojuice', 'grapejuice', 'pinejuice'].forEach(id => ai_icon(id, ai_BOTTLE, ai_g(id)[1], ai_g(id)[2]));

/* --- 스무디 / 셰이크: 투명 컵 + 휘핑 + 빨대 --- */
const ai_SHAKE = [
  '...........RW...',
  '..........RW....',
  '......eeeRWe....',
  '.....eeddRddc...',
  '....edddRdddcb..',
  '....JJJJJJJJQQ..',
  '....J543333322..',
  '....J43333332Q..',
  '.....J4333332...',
  '.....J4333322...',
  '.....J4333322...',
  '......J33332....',
  '......J33322....',
  '.....JjjjjjQQ...',
  '......QQQQQQ....',
  '................'];
ai_icon('smoothie', ai_SHAKE, '#FF8FB0', '#FFFFFF', {}, p => { p.px(6, 3, 'r3'); p.px(7, 3, 'r4'); p.px(6, 4, 'r2'); p.px(7, 4, 'r3'); });
ai_icon('blueshake', ai_SHAKE, '#7A86E8', '#FFFFFF', {}, p => { p.px(6, 3, 'c2'); p.px(7, 3, 'c1'); p.px(6, 4, 'c1'); p.px(5, 3, 'c4'); });

/* --- 찻잔 + 받침 (차): c1 찻물, 흰 잔 --- */
const ai_TEACUP = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '...cddddddddc...',
  '..d2233333334c..',
  '..dd23333333cc..',
  '..edddddddddcbbb',
  '...dddddddddcb.b',
  '...edddddddcbbbb',
  '....dddddccbb...',
  '.edddddddddddcb.',
  '..bccccccccccbb.',
  '....bbbbbbbbb...',
  '................'];
ai_icon('lavtea', ai_TEACUP, '#B7A8FF', '#FFFFFF', {}, p => { ai_steam(p, 5, 3); p.px(10, 3, 'v3'); p.px(11, 2, 'v4'); p.px(11, 4, 'g3'); });
ai_icon('ginsengtea', ai_TEACUP, '#D9A15F', '#FFFFFF', {}, p => { ai_steam(p, 5, 3); p.px(10, 6, 'k4'); p.px(11, 6, 'k3'); p.px(11, 5, 'g3'); });
/* --- 머그 (커피) --- */
ai_icon('coffeecup', [
  '................',
  '................',
  '................',
  '................',
  '....edddddddc...',
  '...d122222223c..',
  '...dd1222222cc..',
  '...edddddddcbbb.',
  '...edddddddcb.bb',
  '...edrrdddccb.bb',
  '...edrrrddccb.b.',
  '...eddrddcccbbb.',
  '...edddddcccb...',
  '....dccccccb....',
  '.....bbbbbb.....',
  '................'], '#6B4527', '#FFFFFF', {}, p => ai_steam(p, 6, 3));

/* --- 식빵 / 감자빵 / 옥수수빵 --- */
ai_icon('potatobread', [
  '................',
  '................',
  '................',
  '.....443333.....',
  '...44533e33332..',
  '..4553333333332.',
  '..45332333333322',
  '.443333333233322',
  '.433e333333333221',
  '.43333333e3332211'.slice(0, 16),
  '.433323333333321',
  '..43333333332221',
  '..2333333322221.',
  '...22222222211..',
  '.....11111111...',
  '................'].map(r => (r + '................').slice(0, 16)), '#C99A66', '#F5E3C8', {}, p => {
  [[5, 5], [9, 6], [6, 9], [11, 9], [8, 11]].forEach(([x, y]) => p.px(x, y, '#E8D8C0'));
  [[4, 4], [5, 4]].forEach(([x, y]) => p.px(x, y, '#E2B888'));
});
ai_icon('cornbread', [
  '................',
  '................',
  '................',
  '................',
  '....44444443....',
  '...4554455433...',
  '..434343434343..',
  '..443333333332..',
  '..eddddddddddcb.',
  '..eddddddddddcb.',
  '..edd4dddd4ddcb.',
  '..eddddd4ddddcb.',
  '..dcccccccccccb.',
  '..bbbbbbbbbbbba.',
  '................',
  '................'], '#F5C84A', '#FFF1C2', {}, p => { p.px(11, 9, 'g3'); });

/* 식빵: 뒤의 통식빵 + 앞에 세운 한 조각 */
pxDef('item:bread', 16, 16, 8, 8, p => {
  const A = ai_ramp('#E8B26A'), B = ai_ramp('#FFF1D6'), D = ai_mix('#E8B26A', '#7A3A20', .45);
  /* 통식빵 */
  p.rect(6, 5, 9, 9, A[1]); p.oval(8.5, 5, 2.5, 2, A[2]); p.oval(12.5, 5, 2.5, 2, A[1]);
  p.oval(8, 4, 1.5, 1, A[3]); p.px(7, 3, A[4]); p.vl(14, 5, 9, D);
  /* 조각: 크러스트 테두리 */
  p.rect(1, 6, 9, 9, D); p.oval(3.5, 6, 2.5, 2.2, D); p.oval(7.5, 6, 2.5, 2.2, D);
  p.rect(2, 7, 7, 7, B[2]); p.oval(3.5, 6.5, 1.5, 1.4, B[2]); p.oval(7.5, 6.5, 1.5, 1.4, B[2]);
  p.vl(2, 6, 7, B[3]); p.px(3, 5, B[3]); p.px(3, 6, B[4]); p.px(4, 7, B[4]);
  p.hl(3, 13, 6, B[1]); p.vl(8, 8, 6, B[1]);
  p.px(4, 10, B[1]); p.px(6, 9, B[1]); p.px(6, 12, B[1]);
  p.outline('o');
});
/* 호박 파이: 둥근 파이 + 주름 크러스트 + 생크림 */
pxDef('item:pumpkinpie', 16, 16, 8, 8, p => {
  const F = ai_ramp('#FF9F43'), C = ai_ramp('#E8B26A');
  p.oval(8, 10, 7.5, 4.5, C[0]); p.rect(1, 9, 15, 3, C[0]);
  p.oval(8, 9, 7.5, 4.5, C[2]);
  for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, x = Math.round(8 + Math.cos(t) * 6.6 - .5), y = Math.round(9 + Math.sin(t) * 3.7 - .5); p.px(x, y, a % 2 ? C[3] : C[2]); }
  p.oval(8, 9, 5.6, 3, F[1]); p.oval(7.6, 8.6, 5.2, 2.6, F[2]); p.oval(6, 7.8, 2.2, 1, F[3]);
  p.hl(5, 14, 7, C[1]); p.hl(3, 13, 11, C[1]);
  p.px(7, 8, 'k5'); p.px(8, 8, 'W'); p.px(9, 8, 'k5'); p.px(8, 7, 'W'); p.px(8, 9, 'k4'); p.px(9, 9, 'k4');
  p.px(5, 7, F[4]);
  p.outline('o');
});

/* --- 딸기 케이크 조각 --- */
ai_icon('berrycake', [
  '................',
  '......cd........',
  '.....bcdd.......',
  '.....bcce.......',
  '...44443W44.....',
  '..4553333334433.',
  '..43333333333332',
  '..dddddddddddcb2',
  '..44433344433332',
  '..433333333333322',
  '..dddddddddddcbb',
  '..443333333334322',
  '..433333333333322',
  '..23333333333222.',
  '...2222222222211',
  '................'].map(r => (r + '................').slice(0, 16)), '#FFFFFF', '#FF5A7A', {}, p => { p.px(6, 1, 'g3'); p.px(7, 1, 'g4'); });
/* --- 무지개떡: 층층이 색 --- */
ai_icon('ricecake', [
  '................',
  '................',
  '................',
  '................',
  '....kkkkkkkkk...',
  '...kzkkkkkkkkK..',
  '..kkkkkkkkkkKK..',
  '..44444444443d..',
  '..33333333332c..',
  '..eeeeeeeeeedb..',
  '..ddddddddddca..',
  '..uuuuuuuuuuYy..',
  '..YYYYYYYYYYy1..',
  '..PPPPPPPPPPpa..',
  '..ppppppppppVV..',
  '................'], '#FFD6E6', '#B7E4A8', { V: 'p2' });

/* --- 잼병: 체크무늬 천 뚜껑 + 끈 + 라벨 --- */
function ai_jam(id, c1, label) {
  ai_icon(id, [
    '................',
    '....W1W1W1W1....',
    '...1W1W1W1W1W...',
    '..W1W1W1W1W1W1..',
    '...ZXXXXXXXXx...',
    '....JJJJJJJQ....',
    '...J54333332Q...',
    '...J43333332Q...',
    '...Jkkkkkkkk2...',
    '...4kkkkkkkKK...',
    '...4kkkkkkkKK...',
    '...J43333332Q...',
    '...J43333322Q...',
    '....43333222....',
    '.....222221.....',
    '................'], c1, '#FFFFFF', { 1: ai_ramp(c1)[2] }, p => {
    p.swap('W', '#FFF6EE');
    label(p);
  });
}
ai_jam('berryjam', '#E8384F', p => { p.px(7, 9, 'r3'); p.px(8, 9, 'r3'); p.px(7, 10, 'r2'); p.px(8, 10, 'r2'); p.px(7, 8, 'g3'); p.px(8, 8, 'g4'); });
ai_jam('grapejam', '#7B4FC0', p => { p.px(7, 9, 'v3'); p.px(8, 9, 'v3'); p.px(9, 9, 'v3'); p.px(7, 10, 'v2'); p.px(8, 10, 'v2'); p.px(8, 8, 'g3'); });
ai_jam('bluejam', '#4A5FC0', p => { p.px(7, 9, 'c3'); p.px(9, 9, 'c3'); p.px(8, 10, 'c2'); p.px(8, 8, 'g3'); });
ai_jam('starjam', '#FFD84D', p => { p.px(8, 8, 'y2'); p.px(7, 9, 'y2'); p.px(8, 9, 'y3'); p.px(9, 9, 'y2'); p.px(7, 10, 'y2'); p.px(9, 10, 'y2'); });

/* --- 절임 병: 금속 뚜껑 + 맑은 국물 속 건더기 --- */
function ai_pickle(id, c1, bits) {
  ai_icon(id, [
    '................',
    '................',
    '....NMMMMMMn....',
    '....MMMMMMmn....',
    '....nnnnnnns....',
    '...JjjjjjjjQ....',
    '...JTTTTTTTt....',
    '...JTTTTTTTt....',
    '...JTTTTTTTt....',
    '...JTTTTTTTt....',
    '...JTTTTTTTt....',
    '...JTTTTTTTt....',
    '...JTTTTTTtt....',
    '....tTTTTtt.....',
    '.....ttttt......',
    '................'], c1, '#7BD389', { T: '#CFE6A6', t: '#A8C985' }, p => { bits(p); p.px(4, 6, 'W'); p.px(4, 7, 'b6'); });
}
ai_pickle('tomatopickle', '#FF6B6B', p => {
  [[5, 7], [8, 9], [5, 11], [9, 12]].forEach(([x, y]) => { p.px(x, y, 'r4'); p.px(x + 1, y, 'r3'); p.px(x, y + 1, 'r3'); p.px(x + 1, y + 1, 'r2'); });
  p.px(9, 7, 'g3'); p.px(10, 8, 'g2'); p.px(7, 11, 'g3');
});
ai_pickle('pepperpickle', '#C0392B', p => {
  p.line(5, 7, 8, 10, 'r2'); p.line(6, 7, 9, 10, 'r3'); p.px(4, 6, 'g2');
  p.line(9, 7, 7, 12, 'g3'); p.line(10, 8, 8, 12, 'g2');
  p.line(5, 11, 6, 13, 'r2'); p.px(9, 12, 'r3');
});

/* --- 그릇 음식 --- */
ai_icon('kimchi', [
  '................',
  '................',
  '................',
  '.......44.......',
  '.....4433h3.....',
  '....43G3332G....',
  '...4335332h33...',
  '..43h332333232..',
  '..eddddddddddcb.',
  '..eeddddddddcbb.',
  '...edddddddcbb..',
  '....dccccccbb...',
  '.....bbbbbba....',
  '......aaaa......',
  '................',
  '................'], '#E8534A', '#FFF3DC', {}, p => { p.px(5, 7, 'k5'); p.px(9, 6, 'k5'); });
ai_icon('eggplantdish', [
  '................',
  '................',
  '................',
  '......H.........',
  '.....4hh43......',
  '....45h4332.....',
  '...4334h3423....',
  '..4334332h332...',
  '..eddddddddddcb.',
  '..eeddddddddcbb.',
  '...edddddddcbb..',
  '....dccccccbb...',
  '.....bbbbbba....',
  '......aaaa......',
  '................',
  '................'], '#7A4FA0', '#FFF3DC', {}, p => { p.px(6, 6, 'y5'); p.px(9, 7, 'y5'); p.px(4, 7, 'y5'); });
/* 매운탕: 뚝배기(검은 질그릇) + 붉은 국물 + 김 */
ai_icon('spicystew', [
  '................',
  '................',
  '................',
  '................',
  '...nmmmmmmmmn...',
  '..n2333443333n..',
  '..n33k333333 n..'.replace(' ', '3'),
  '.sn233333h332ns.',
  '.ssmmmmmmmmmmss.',
  '..ssMmmmmmmmss..',
  '..sMmmmmmmmmns..',
  '...snnnnnnnss...',
  '....ssssssss....',
  '................',
  '................',
  '................'], '#E8534A', '#FFF3DC', { s: 's1', n: 's2', m: 'w1', M: 'w2' }, p => { ai_steam(p, 6, 2); p.px(7, 6, 'y4'); p.px(10, 5, 'k5'); });
/* 장어 덮밥 */
ai_icon('eelrice', [
  '................',
  '................',
  '................',
  '.....eeeeee.....',
  '...eeH44344ee...',
  '..ee4332h3333e..',
  '..e133h2433321..',
  '..yuyyyyyyyyyy2.',
  '..rRRRRRRRRRRrr.',
  '..rRRRRRRRRRRrr.',
  '...rRRrrrrRrrr..',
  '....rrrrrrrrr...',
  '.....waaaaaw....',
  '................',
  '................',
  '................'], '#8A5A3A', '#FFFFFF', { r: 'r1', R: 'r2', w: 'r0', a: 'r0', y: 'y2', u: 'y3' }, p => { p.px(5, 5, 'y4'); p.px(10, 4, 'y4'); });

/* --- 접시 요리 --- */
/* 붕어구이: 접시 위 노릇하게 구운 붕어 + 석쇠 자국 + 레몬 */
pxDef('item:grilledfish', 16, 16, 8, 8, p => {
  ai_plate(p, ai_ramp('#FFFFFF'));
  ai_fish(p, { x0: 4, x1: 13, cy: 8, h: 3, back: '#8A5530', body: '#C98E58', light: '#E2B07A', belly: '#F0CC94', fin: '#A86A3A', finD: '#6E3E20', dorsal: 'small', pt: .5, hl2: '#FFF1C8', noAnal: true });
  for (const x of [6, 9]) { p.px(x, 7, '#5A3420'); p.px(x + 1, 8, '#5A3420'); p.px(x + 2, 9, '#5A3420'); }
  p.px(14, 11, 'y3'); p.px(13, 11, 'y4'); p.px(14, 12, 'y2'); p.px(2, 11, 'g3'); p.px(3, 11, 'g4');
  p.outline('o');
});
/* 접시 (흰 타원 + 테두리 그림자) */
function ai_plate(p, B) {
  p.oval(8, 11.5, 7.5, 3, B[1]); p.oval(8, 11, 7.5, 2.8, B[3]); p.oval(8, 11, 6, 2, B[2]); p.oval(7, 10.5, 4, 1.2, B[3]);
}
pxDef('item:trouttoast', 16, 16, 8, 8, p => {
  const F = ai_ramp('#F2A0A0'), B = ai_ramp('#FFFFFF');
  ai_plate(p, B);
  /* 송어 살 (분홍 + 흰 결) */
  p.oval(6.5, 8, 4.5, 2.6, F[1]); p.oval(6, 7.5, 4, 2.2, F[2]); p.oval(5, 7, 2, 1, F[3]);
  for (const x of [4, 7]) { p.px(x, 7, F[0]); p.px(x + 1, 8, F[0]); p.px(x + 2, 9, F[0]); } p.px(9, 7, F[4]);
  p.px(4, 6, 'W');
  /* 감자 두 조각 */
  for (const [x, y] of [[11, 8], [12, 10]]) { p.rect(x, y, 3, 2, 'y3'); p.px(x, y, 'y5'); p.hl(x, y + 1, 3, 'y2'); p.px(x + 2, y, 'w3'); }
  p.px(9, 11, 'g3'); p.px(10, 11, 'g4'); p.px(3, 10, 'g3');
  p.outline('o');
});
pxDef('item:salmonsteak', 16, 16, 8, 8, p => {
  const F = ai_ramp('#FF9A7A'), B = ai_ramp('#FFFFFF');
  ai_plate(p, B);
  p.oval(7, 7.5, 5, 3.6, 's3'); p.oval(7, 8, 4.6, 3.2, F[1]); p.oval(6.6, 7.6, 4.2, 2.8, F[2]);
  for (const [x, y] of [[5, 6], [5, 7], [6, 8], [7, 8], [8, 8], [9, 7], [9, 6], [3, 7], [3, 8], [4, 9], [10, 9], [11, 8]]) if (p.get(x, y)) p.px(x, y, '#FFE4D6');
  p.px(4, 6, F[4]); p.px(5, 5, 'W');
  p.oval(12.5, 9.5, 2, 1.6, 'y3'); p.px(12, 9, 'y5'); p.px(13, 10, 'y5'); p.px(14, 10, 'y2');
  p.px(3, 10, 'g3'); p.px(4, 11, 'g4');
  p.outline('o');
});

/* --- 꽃다발: 종이 원뿔 포장 + 리본 --- */
ai_icon('sunbouquet', [
  '..444....444....',
  '.4yyy4..4yyy4...',
  '.4y11y4.4y11y...',
  '.4y11y44y11yy...',
  '..4yy4yyy4yy....',
  '...hG4y11y4hG...',
  '..hGg.4yy4.Gh...',
  '...gKkkkkkkKg...',
  '....KkkkkkkK....',
  '....RrRRRRrR....',
  '.....KkkkkK.....',
  '.....KkkkkK.....',
  '......KkkK......',
  '......KkkK......',
  '.......KK.......',
  '................'], '#FFD84D', '#7BD389', { 4: 'y4', y: 'y3', 1: 'w1', k: 'd6', K: 'd4', r: 'r1' });
ai_icon('rosebouquet', [
  '................',
  '...44...vv......',
  '..4334.vVVv.uu..',
  '..4224.vvVv.uYu.',
  '...44GQQjG.yuY..',
  '..PPhGQqqjhyy...',
  '.PppPGQQhGGG....',
  '..PPGhGgGhg.....',
  '...gKkkkkkkKg...',
  '....KkkkkkkK....',
  '....RrRRRRrR....',
  '.....KkkkkK.....',
  '......KkkK......',
  '......KkkK......',
  '.......KK.......',
  '................'], '#FF6B8B', '#7BD389', { k: 'd6', K: 'd4', r: 'r1', Q: 'b4', q: 'b3', j: 'b5', p: 'p2' });

/* ===================================================================
   물고기 17종 (머리 오른쪽)
   =================================================================== */
/* 몸 윤곽을 프로필로 그리고 등/몸/배 3단 + 비늘 하이라이트 */
function ai_fish(p, o) {
  const x0 = o.x0, x1 = o.x1, cy = o.cy, H = o.h, len = x1 - x0;
  const col = { b: o.back, m: o.body, l: o.light, e: o.belly };
  const tops = {}, bots = {};
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0 + .5) / (len + 1);
    const s = Math.pow(t, o.k || 1.35);
    let f = Math.pow(Math.sin(Math.PI * s), o.pt || .6);
    f = Math.max(f, o.minf || .22);
    const top = Math.round(cy - H * f), bot = Math.round(cy + H * f * (o.bb || .9));
    tops[x] = top; bots[x] = bot;
    for (let y = top; y <= bot; y++) {
      const r = (y - top) / Math.max(1, bot - top);
      p.px(x, y, r < .28 ? col.b : r < .62 ? col.m : col.e);
    }
  }
  /* 꼬리 */
  const tx = x0 - 1, F = o.fin, FD = o.finD;
  if (o.tail === 'fork' || !o.tail) {
    p.map(['FF..', '.Ff.', '..fF', '..ff', '.Ff.', 'FF..'], { F: FD, f: F }, tx - 3, cy - 3 + (o.ty || 0));
  } else if (o.tail === 'round') {
    p.map(['.ff.', 'fFff', 'fFff', 'fFff', '.ff.'], { F: FD, f: F }, tx - 3, cy - 2);
  } else if (o.tail === 'fan') {
    p.map(['Ff...', 'FFf..', '.FFff', '..fFf', '.FFff', 'FFf..', 'Ff...'], { F: FD, f: F }, tx - 4, cy - 3);
  } else if (o.tail === 'shark') {
    p.map(['F...', 'FF..', '.FF.', '..Ff', '..ff', '.f..'], { F: FD, f: F }, tx - 3, cy - 4);
  }
  /* 등지느러미 */
  const dx = Math.round(x0 + len * (o.dpos || .45));
  if (o.dorsal === 'long') { for (let i = 0; i < 6; i++) p.px(dx - 2 + i, tops[dx - 2 + i] - 1, i < 2 ? FD : F); p.px(dx - 1, tops[dx - 1] - 2, FD); p.px(dx, tops[dx] - 2, FD); }
  else if (o.dorsal === 'tall') { p.px(dx, tops[dx] - 1, F); p.px(dx + 1, tops[dx + 1] - 1, F); p.px(dx - 1, tops[dx - 1] - 1, FD); p.px(dx, tops[dx] - 2, FD); p.px(dx - 1, tops[dx - 1] - 2, FD); p.px(dx - 1, tops[dx - 1] - 3, FD); }
  else if (o.dorsal === 'spiny') { for (let i = 0; i < 5; i++) { p.px(dx - 2 + i, tops[dx - 2 + i] - 1, F); if (i % 2 === 0) p.px(dx - 2 + i, tops[dx - 2 + i] - 2, FD); } }
  else if (o.dorsal !== 'none') { p.px(dx, tops[dx] - 1, FD); p.px(dx + 1, tops[dx + 1] - 1, F); }
  /* 배지느러미 */
  if (!o.noAnal) { const ax = Math.round(x0 + len * .35); p.px(ax, bots[ax] + 1, FD); p.px(ax + 1, bots[ax + 1] + 1, F); }
  /* 비늘 하이라이트 */
  if (o.scales) for (let x = x0 + 2; x < x1 - 3; x++) for (let y = tops[x] + 1; y < bots[x] - 1; y++) { if (((x * 2 + y * 3) % 5) === 0 && p.is(x, y, col.m)) p.px(x, y, col.l); }
  /* 몸 상단 하이라이트 줄 */
  if (o.hl !== false) { const hx = Math.round(x0 + len * .5); p.px(hx, tops[hx] + 1, o.hlc || col.l); p.px(hx + 1, tops[hx + 1] + 1, o.hlc || col.l); p.px(hx + 2, tops[hx + 2] + 1, o.hl2 || 'W'); }
  /* 아가미 선 + 가슴지느러미 */
  const gx = x1 - (o.gill || 3);
  for (let y = Math.max(tops[gx] + 1, cy - 1); y <= Math.min(bots[gx] - 1, cy + 1); y++) if (p.get(gx, y)) p.px(gx, y, o.gc || col.b);
  if (o.pect !== false) { p.px(gx - 1, cy + 1, F); p.px(gx - 2, cy + 1, FD); p.px(gx - 1, cy + 2, FD); }
  /* 눈 */
  const ex = x1 - (o.ex || 1), ey = o.ey != null ? o.ey : tops[ex] + 1;
  p.px(ex, ey, 'o'); p.px(ex - 1, ey, o.ew || 'W');
  return { tops, bots };
}
function ai_fishDef(id, o, extra, rare) {
  pxDef('item:' + id, 16, 16, 8, 8, p => {
    const r = ai_fish(p, o);
    if (extra) extra(p, r);
    p.outline(o.ol || 'o');
    if (rare) ai_spark(p, 2, 2);
  });
}
/* 붕어: 높은 몸, 올리브 금색 */
ai_fishDef('crucian', { x0: 4, x1: 14, cy: 8, h: 4.5, back: '#7A6A3A', body: '#A8955A', light: '#D6C68A', belly: '#E6DCB0', fin: '#A89058', finD: '#6E5E30', scales: true, dorsal: 'long', pt: .5 });
/* 미꾸라지: 가늘고 긴 몸 + 점무늬 + 수염 */
ai_fishDef('loach', { x0: 3, x1: 14, cy: 8, h: 2, back: '#6A5A38', body: '#8A7A52', light: '#B8A878', belly: '#E0D4A0', fin: '#9A8A5E', finD: '#5A4A2A', tail: 'round', dorsal: 'small', minf: .6, pt: .3, noAnal: true, pect: false, gill: 3 }, p => {
  [[5, 7], [8, 7], [11, 7], [6, 8], [10, 8]].forEach(([x, y]) => p.px(x, y, '#4E3E22'));
  p.px(15, 9, '#3E3420'); p.px(15, 10, '#3E3420');
});
/* 잉어: 큰 금빛 + 수염 */
ai_fishDef('carp', { x0: 4, x1: 14, cy: 8, h: 4, back: '#B8782A', body: '#E0A040', light: '#F2C870', belly: '#FCEBB8', fin: '#D8804A', finD: '#A85A2A', scales: true, dorsal: 'long', pt: .5 }, p => { p.px(15, 10, '#5A3E14'); p.px(15, 11, '#5A3E14'); });
/* 메기: 넓적한 머리 + 긴 수염, 회청색 */
ai_fishDef('catfish', { x0: 4, x1: 13, cy: 9, h: 3, back: '#4A525C', body: '#6A7480', light: '#8E98A4', belly: '#D4D8DC', fin: '#56606A', finD: '#363C46', tail: 'round', dorsal: 'small', k: .9, pt: .35, ex: 2 }, p => {
  p.line(13, 8, 15, 5, '#262C34'); p.line(13, 10, 15, 13, '#262C34'); p.px(12, 7, '#262C34'); p.px(12, 6, '#262C34');
  [[6, 8], [8, 7], [10, 8]].forEach(([x, y]) => p.px(x, y, '#4A525C'));
});
/* 금붕어: 둥근 몸 + 큰 부채꼬리 */
ai_fishDef('goldfish', { x0: 6, x1: 14, cy: 8, h: 4, back: '#E2501E', body: '#FF8A3D', light: '#FFB070', belly: '#FFD0A0', fin: '#FFB070', finD: '#F2662A', tail: 'fan', dorsal: 'tall', scales: true, pt: .4, k: 1.1 }, null, true);
/* 비단잉어: 흰 바탕 + 주홍/검정 무늬 */
ai_fishDef('koi', { x0: 4, x1: 14, cy: 8, h: 3.5, back: '#E6DDD6', body: '#FFF8F0', light: '#FFFFFF', belly: '#FFFFFF', fin: '#FFE8DA', finD: '#E8B8A0', dorsal: 'long', pt: .5, hl: false }, p => {
  [[9, 5], [10, 5], [11, 5], [9, 6], [10, 6], [11, 6], [12, 6], [10, 7], [11, 7], [12, 5], [13, 5]].forEach(([x, y]) => p.get(x, y) && p.px(x, y, '#E8533A'));
  [[5, 7], [6, 7], [6, 8], [7, 8], [5, 6]].forEach(([x, y]) => p.get(x, y) && p.px(x, y, '#E8533A'));
  [[8, 6], [7, 7], [8, 9]].forEach(([x, y]) => p.get(x, y) && p.px(x, y, '#2E2A2A'));
  p.px(15, 10, '#7A3A2A');
}, true);
/* 송어: 녹회색 등 + 분홍 옆줄 + 검은 점 */
ai_fishDef('trout', { x0: 3, x1: 14, cy: 8, h: 3, back: '#6A8068', body: '#B8C0A8', light: '#D8DCC8', belly: '#F4F2EA', fin: '#B0A090', finD: '#7A6A5A', pt: .45 }, p => {
  for (let x = 4; x < 12; x++) if (p.get(x, 8)) p.px(x, 8, x % 2 ? '#E88096' : '#F0A0B0');
  [[5, 6], [7, 6], [9, 6], [11, 6], [6, 7], [10, 7]].forEach(([x, y]) => p.get(x, y) && p.px(x, y, '#2E2A2A'));
});
/* 은어: 은녹색 + 노란 반점 */
ai_fishDef('sweetfish', { x0: 3, x1: 14, cy: 8, h: 2.6, back: '#7A8A58', body: '#C6CEB4', light: '#E8ECDC', belly: '#F6F8F2', fin: '#D8C070', finD: '#A89040', dorsal: 'tall', pt: .5, scales: true }, p => { p.px(10, 7, 'y4'); p.px(11, 7, 'y3'); p.px(10, 8, 'y3'); });
/* 빙어: 작은 반투명 은빛 */
ai_fishDef('icefish', { x0: 4, x1: 13, cy: 8, h: 1.8, back: '#9CC0D4', body: '#D6ECF6', light: '#F0FAFF', belly: '#F5FCFF', fin: '#C8E4F0', finD: '#88AEC4', minf: .5, pt: .4, dorsal: 'small', pect: false, gill: 2, ol: '#3E5A6E' }, p => {
  for (let x = 5; x < 12; x++) p.px(x, 8, '#B0D0E0');
  p.px(6, 9, '#8AB0C4'); p.px(8, 9, '#8AB0C4'); p.px(10, 9, '#8AB0C4');
});
/* 연어: 은회색 등 + 주홍 몸 + 갈고리 턱 */
ai_fishDef('salmon', { x0: 3, x1: 14, cy: 8, h: 3.4, back: '#5E6270', body: '#E8735A', light: '#F49A80', belly: '#F2D0C4', fin: '#7A6E6A', finD: '#4E4442', pt: .4 }, p => {
  [[5, 6], [7, 5], [9, 6], [11, 5]].forEach(([x, y]) => p.get(x, y) && p.px(x, y, '#2E2A2A'));
  p.px(14, 10, '#3A2A2A');
});
/* 쏘가리: 황금빛 + 표범 무늬 + 가시 지느러미 */
ai_fishDef('mandarin', { x0: 4, x1: 14, cy: 8, h: 4, back: '#A88438', body: '#D8B060', light: '#ECCE84', belly: '#F2E4B8', fin: '#C09040', finD: '#7A5420', tail: 'round', dorsal: 'spiny', pt: .55 }, p => {
  [[5, 7], [7, 6], [8, 9], [10, 6], [6, 9], [11, 8], [9, 7]].forEach(([x, y]) => { p.px(x, y, '#5A3A14'); if (p.get(x + 1, y)) p.px(x + 1, y, '#8A6420'); });
}, true);
/* 철갑상어: 긴 몸 + 뾰족 주둥이 + 등의 골판 */
ai_fishDef('sturgeon', { x0: 3, x1: 14, cy: 8, h: 2.6, back: '#4E5E70', body: '#8E9EAE', light: '#B6C4D2', belly: '#E2E8EE', fin: '#5E6E7E', finD: '#36404E', tail: 'shark', dorsal: 'small', dpos: .3, pt: .35, ex: 3 }, (p, r) => {
  for (let x = 4; x < 13; x += 2) { p.px(x, r.tops[x] - 1, '#D8E0E8'); p.px(x, r.tops[x], '#F2F6FA'); }
  for (let x = 5; x < 12; x += 2) p.px(x, 8, '#D8E0E8');
  p.px(15, 9, '#36404E'); p.px(13, 11, '#243040');
}, true);

/* 뱀장어: S자 몸 */
pxDef('item:eel', 16, 16, 8, 8, p => {
  p.map([
    '................',
    '................',
    '................',
    '...........bbb..',
    '..........bmmmb.',
    '.bb.......bmlmWo',
    'bmmb.....bmmmmmm',
    'bmlmb...bmmeeeee',
    'mmeemb..bmmeee..',
    '.eeemb.bmmmee...',
    '..eeembbmmmee...',
    '...eemmmmmee....',
    '....eeeeeee.....',
    '................',
    '................',
    '................'], { b: '#3E4A2A', m: '#56663A', l: '#7A8A52', e: '#C9C070', W: 'W', o: 'o' });
  p.outline('#1E2618');
  ai_spark(p, 3, 2);
});
/* 남생이: 등딱지 육각무늬 */
pxDef('item:turtle', 16, 16, 8, 8, p => {
  p.map([
    '................',
    '................',
    '................',
    '.....aaaaaa.....',
    '....abbcbbca....',
    '...abcdcbcdca...',
    '..abcbbcdcbbca..',
    '..abbccbbccbba.ll',
    '..acbbcdcbbcbaLlW',
    '..kkkkkkkkkkkkLllo',
    '..l.kkkkkkkk.lLll.',
    '.lL.LL....LL..lL..',
    '....Ll....Ll......',
    '................',
    '................',
    '................'].map(r => (r + '................').slice(0, 16)), { a: '#3E5A2A', b: '#6E8A4A', c: '#86A45C', d: '#A8C47A', k: '#D9C27A', l: '#9AB070', L: '#6E8A4A', W: 'W', o: 'o' });
  p.px(15, 8, '#9AB070'); p.px(15, 9, 'o');
  p.px(5, 5, '#C8DC9A'); p.px(6, 4, '#C8DC9A');
  p.outline('#2E3A1E');
  ai_spark(p, 2, 2);
});
/* 낡은 장화: 이끼 낀 고무 장화 + 물방울 + 수초 */
pxDef('item:boot', 16, 16, 8, 8, p => {
  p.map([
    '....g...........',
    '...gG.g.........',
    '..KkkkkkK.......',
    '..lddddddd......',
    '..lmmmmmmd......',
    '..lmmmmmmd......',
    '..lmmlmmmd......',
    '..lmmmmmmd......',
    '..lmmmmmmmdd....',
    '..lmmmmmmmmmmd..',
    '..lmmmmlmmmmmmd.',
    '..lmmmmmmmmmmmd.',
    '..ssssssssssssd.',
    '..SS.SSS.SSSSS..',
    '................',
    '................'], { k: '#2A3022', K: '#3A4A2E', d: '#4A6038', m: '#6E8A5A', l: '#8AA472', s: '#3A3A30', S: '#26261E', g: 'g3', G: 'g2' });
  p.px(3, 4, '#B4CC98'); p.px(3, 5, '#B4CC98'); p.px(11, 9, '#8AA472'); p.px(12, 9, '#8AA472');
  p.rect(5, 7, 2, 2, '#9A7A4A'); p.px(5, 7, '#C8A870');
  p.outline('o');
  p.px(13, 6, 'b4'); p.px(13, 5, 'b5'); p.px(14, 3, 'b4');
});

/* 민물게 */
pxDef('item:crab', 16, 16, 8, 8, p => {
  p.map([
    '................',
    '.rr..........rr.',
    'rRRr........rRRr',
    'rRr.r......r.rRr',
    '.rRRr.W..W.rRRr.',
    '..rr..o..o..rr..',
    '...r.rrrrrr.r...',
    '....rRRRRRRrr...',
    '...rRRhRRRRRRr..',
    '..rRRRRRRRRRRRr.',
    '..rRRRRRRRRRRRr.',
    '...dddddddddd...',
    '..d.d.d..d.d.d..',
    '.d.d.d....d.d.d.',
    '................',
    '................'], { r: '#B84A2A', R: '#D8603A', h: '#F49A70', d: '#9A3A1E', W: 'W', o: 'o' });
  p.px(7, 9, '#FF8FAA'); p.px(10, 9, '#FF8FAA');
  p.outline('#4A1A0A');
});
/* 병 속의 편지 */
pxDef('item:bottle', 16, 16, 8, 8, p => {
  p.map([
    '................',
    '................',
    '............xX..',
    '...........xXw..',
    '..........jQQ...',
    '.........jJQq...',
    '.......jJjjQq...',
    '.....jJkkkQq....',
    '....jJkkrkqq....',
    '...jJkkrkkQq....',
    '..jJkkKkkQq.....',
    '..jJKkkQqq......',
    '..jjQQQqq.......',
    '...qqqqq........',
    '................',
    '................'], { j: '#BEE6D6', J: '#E4FAF0', Q: '#9ED0BC', q: '#6EA894', k: 'd6', K: 'd4', r: 'r2', x: 'w2', X: 'w3', w: 'w1' });
  p.outline('#2E5A4E');
  ai_spark(p, 3, 3, 'W');
});

/* ===================================================================
   공방 기계 8종 (24x24, 바닥 앵커 12,22)
   =================================================================== */
function ai_mach(id, fn, post) {
  pxDef('mach:' + id, 24, 24, 12, 22, p => { fn(p); p.outline('o'); p.shadow(13, 21.6, 9.5, 1.4, .25); if (post) post(p); });
}
/* 3/4 원통: 윗면 타원 + 옆면 (색 [어두움,중간,밝음,윗면]) */
function ai_cyl(p, cx, top, rx, ry, hgt, C) {
  for (let y = top; y <= top + hgt; y++) p.oval(cx, y, rx, ry, C[1]);
  p.oval(cx, top + hgt, rx, ry, C[0]);
  for (let y = top; y < top + hgt; y++) { p.rect(Math.round(cx - rx), y, 2, 1, C[2]); p.rect(Math.round(cx + rx) - 2, y, 2, 1, C[0]); }
  p.oval(cx, top, rx, ry, C[3]);
}
/* 작업대 (나무) */
function ai_bench(p, x, y, w, h) {
  p.rect(x, y, w, 2, 'w4'); p.hl(x, y, w, 'w5'); p.rect(x, y + 2, w, 1, 'w2');
  p.rect(x + 1, y + 3, 2, h - 3, 'w2'); p.rect(x + w - 3, y + 3, 2, h - 3, 'w1');
  p.vl(x + 1, y + 3, h - 3, 'w3');
}

/* 맷돌: 받침 나무판 + 두 개의 돌 + 손잡이 */
ai_mach('quern', p => {
  p.rect(3, 17, 18, 4, 'w2'); p.hl(3, 17, 18, 'w4'); p.hl(3, 18, 18, 'w3'); p.hl(3, 20, 18, 'w1');
  p.px(2, 18, 'w3'); p.px(21, 18, 'w2'); p.px(22, 18, 'w1');
  ai_cyl(p, 12, 13, 8, 3, 3, ['s2', 's3', 's4', 's4']);
  ai_cyl(p, 12, 8, 7, 2.5, 3, ['s2', 's3', 's4', 's5']);
  p.rect(11, 8, 2, 1, 's1'); p.px(11, 7, 's2');
  p.hl(7, 12, 10, 's2');
  p.rect(17, 2, 2, 7, 'w3'); p.vl(17, 2, 7, 'w4'); p.rect(16, 1, 4, 2, 'w2'); p.hl(16, 1, 3, 'w4');
  p.px(7, 7, 's6'); p.px(8, 7, 's6');
  p.oval(5, 17, 2, 1, 'd6'); p.px(4, 16, 'd6'); p.px(19, 17, 'd6');
  p.px(9, 15, 's2'); p.px(14, 14, 's2');
});
/* 주스 믹서: 빨간 받침 + 유리 통 속 주황 주스 */
ai_mach('juicer', p => {
  p.rect(6, 15, 12, 6, 'r2'); p.rect(6, 15, 12, 1, 'r4'); p.vl(6, 16, 5, 'r3'); p.vl(17, 16, 5, 'r1'); p.hl(6, 20, 12, 'r1');
  p.rect(9, 17, 6, 2, 'r1'); p.px(10, 17, 's5'); p.px(13, 17, 'y4');
  p.rect(7, 4, 10, 11, 'b5');
  p.rect(8, 8, 8, 6, 'y2'); p.hl(8, 8, 8, 'y3'); p.vl(15, 8, 6, 'y1'); p.px(10, 10, 'y4'); p.px(12, 12, 'y4');
  p.vl(7, 4, 11, 'b6'); p.vl(8, 5, 3, 'b6'); p.vl(16, 4, 11, 'b4');
  p.rect(7, 2, 10, 2, 's3'); p.hl(7, 2, 10, 's5'); p.rect(11, 1, 2, 1, 's2');
  p.rect(17, 6, 2, 6, 'b4'); p.px(18, 6, 'b3'); p.px(18, 11, 'b3');
  p.oval(4, 19, 2, 2, 'y2'); p.px(3, 18, 'y4'); p.px(4, 16, 'g3');
});
/* 빵 오븐: 벽돌 돔 + 불빛 아치 입구 + 굴뚝 */
ai_mach('oven', p => {
  p.rect(2, 18, 20, 3, 's2'); p.hl(2, 18, 20, 's4'); p.hl(2, 20, 20, 's1');
  p.oval(12, 13, 9, 8, 'r2'); p.rect(3, 13, 18, 6, 'r2');
  p.oval(11, 11, 7, 6, 'r3'); p.oval(9, 9, 3, 2.5, 'r4');
  for (let y = 9; y < 18; y += 3) for (let x = 3 + ((y / 3) % 2) * 2; x < 21; x += 4) if (p.get(x, y)) p.px(x, y, 'r1');
  p.rect(16, 1, 3, 5, 's2'); p.vl(16, 1, 5, 's3'); p.rect(15, 0, 5, 1, 's3');
  p.oval(12, 15.5, 4, 4, 'o'); p.rect(8, 15, 8, 4, 'o');
  p.oval(12, 16, 3, 3, 'y2'); p.rect(9, 16, 6, 3, 'y2'); p.rect(10, 17, 4, 2, 'y3'); p.px(11, 17, 'y5'); p.px(12, 18, 'y4');
  p.hl(9, 18, 6, 'w3');
});
/* 잼 냄비: 구리 냄비 + 끓는 잼 + 나무 주걱, 받침 화덕 */
ai_mach('jam', p => {
  p.rect(5, 17, 14, 4, 's2'); p.hl(5, 17, 14, 's3'); p.rect(8, 19, 8, 2, 's1'); p.px(10, 19, 'y3'); p.px(12, 19, 'r3'); p.px(14, 19, 'y3');
  ai_cyl(p, 12, 9, 8, 2.5, 7, ['y0', 'y1', 'y2', 'y1']);
  p.oval(12, 9, 6.5, 1.8, 'r1'); p.oval(11.5, 9, 5, 1.2, 'r2'); p.px(9, 9, 'r4'); p.px(13, 8, 'r3'); p.px(14, 9, 'r4');
  p.hl(5, 11, 1, 'y3'); p.vl(5, 11, 4, 'y3'); p.px(6, 11, 'y4');
  p.rect(2, 11, 2, 2, 'y1'); p.rect(20, 11, 2, 2, 'y0');
  p.line(14, 8, 18, 1, 'w3'); p.line(15, 8, 19, 1, 'w2');
}, p => { ai_steam(p, 7, 5); });
/* 절임 항아리: 짙은 갈색 유약 옹기 + 뚜껑 + 유약 반사 */
ai_mach('pickle', p => {
  p.oval(12, 13.5, 8.5, 7.5, 'w0');
  p.oval(11.5, 13, 8, 7, 'w1');
  p.oval(10.5, 12, 6, 5.5, 'w2');
  p.hl(5, 15, 15, 'w0'); p.hl(5, 14, 14, 'w3'); 
  p.vl(6, 9, 4, 'w4'); p.px(7, 8, 'w4'); p.px(7, 10, 'd5');
  p.rect(9, 20, 7, 1, 'w0');
  p.oval(12, 6, 6.5, 2, 'w1'); p.oval(12, 5, 6, 1.6, 'w2'); p.oval(11, 4.6, 4, 1, 'w3');
  p.rect(10, 2, 4, 2, 'w2'); p.hl(10, 2, 3, 'w4');
  p.hl(7, 7, 10, 'w0');
  p.px(18, 20, 'g3'); p.px(19, 19, 'g4'); p.px(20, 20, 'g2'); p.px(4, 20, 'g3'); p.px(3, 19, 'g4');
});
/* 생선 그릴: 화로 + 석쇠 위 생선 + 숯불 통풍구 */
ai_mach('grill', p => {
  p.rect(4, 11, 16, 7, 's1'); p.hl(4, 12, 16, 's2'); p.vl(4, 12, 6, 's2'); p.vl(19, 12, 6, 's0');
  p.rect(7, 14, 10, 2, 'r1'); p.rect(8, 14, 2, 2, 'y2'); p.rect(11, 14, 2, 2, 'r3'); p.rect(14, 14, 2, 2, 'y3'); p.px(8, 14, 'y4'); p.px(14, 14, 'y5');
  p.rect(5, 18, 2, 3, 's1'); p.rect(17, 18, 2, 3, 's0');
  p.rect(3, 10, 18, 2, 's3'); p.hl(3, 10, 18, 's4');
  ai_fish(p, { x0: 8, x1: 18, cy: 6, h: 2.6, back: '#8A5530', body: '#C98E58', light: '#E2B07A', belly: '#F0CC94', fin: '#A86A3A', finD: '#6E3E20', dorsal: 'small', pt: .5, hl2: '#FFF1C8', noAnal: true, pect: false });
  for (const x of [10, 13]) { p.px(x, 5, '#5A3420'); p.px(x + 1, 6, '#5A3420'); p.px(x + 2, 7, '#5A3420'); }
  for (let x = 4; x < 21; x += 3) p.px(x, 9, 's4');
}, p => { p.px(8, 2, 's5'); p.px(9, 1, 's6'); p.px(8, 0, 's5'); p.px(14, 2, 's5'); p.px(15, 1, 's6'); });

/* 찻주전자 스테이션: 작은 나무 상 + 주전자 + 찻잔 */
ai_mach('tea', p => {
  ai_bench(p, 2, 15, 20, 6);
  /* 손잡이 고리 (왼쪽) */
  p.vl(3, 8, 4, 't1'); p.px(4, 7, 't1'); p.px(4, 12, 't1');
  /* 주전자 몸 */
  p.oval(10, 10.5, 5.5, 4, 't1'); p.oval(9.6, 10, 5, 3.6, 't2'); p.oval(8.5, 9, 3, 2, 't3'); p.px(7, 8, 't5'); p.px(8, 8, 't4');
  p.hl(6, 11, 9, 'k5'); p.hl(6, 12, 9, 't1');
  /* 뚜껑 + 꼭지 */
  p.oval(10, 6.5, 3.5, 1.2, 't3'); p.hl(7, 7, 7, 't1'); p.rect(9, 4, 2, 2, 't4'); p.px(9, 4, 't5');
  /* 주둥이 */
  p.line(15, 11, 18, 8, 't2'); p.line(15, 10, 17, 8, 't3'); p.px(18, 7, 't2');
  p.rect(17, 12, 4, 3, 'k5'); p.hl(17, 12, 4, 'y3'); p.px(20, 13, 'k3'); p.vl(21, 12, 2, 'k4');
}, p => { ai_steam(p, 17, 3); });
/* 꽃꽂이대: 나무 작업대 + 화병 꽃 + 꽃 양동이 */
ai_mach('florist', p => {
  ai_bench(p, 1, 14, 22, 7);
  p.rect(5, 8, 5, 6, 'c2'); p.vl(5, 8, 6, 'c3'); p.vl(9, 8, 6, 'c1'); p.hl(5, 8, 5, 'c4');
  p.vl(6, 4, 4, 'g2'); p.vl(8, 3, 5, 'g3'); p.px(4, 5, 'g3'); p.px(10, 5, 'g4');
  [[6, 3, 'r3', 'r4'], [9, 2, 'y3', 'y5'], [4, 4, 'p3', 'p4'], [11, 4, 'v3', 'v4']].forEach(([x, y, c, h]) => { p.rect(x - 1, y - 1, 2, 2, c); p.px(x - 1, y - 1, h); p.px(x, y, 'y4'); });
  /* 꽃 양동이 */
  p.rect(14, 9, 6, 5, 's3'); p.vl(14, 9, 5, 's4'); p.vl(19, 9, 5, 's2'); p.hl(14, 9, 6, 's5'); p.hl(14, 11, 6, 's2');
  p.vl(15, 6, 3, 'g2'); p.vl(18, 5, 4, 'g3'); p.px(16, 7, 'g4');
  [[15, 5, 'p3', 'p5'], [18, 4, 'W', 'W'], [17, 6, 'y3', 'y5'], [20, 6, 'r3', 'r5']].forEach(([x, y, c, h]) => { p.rect(x - 1, y, 2, 2, c); p.px(x - 1, y, h); });
  /* 가위 */
  p.line(10, 13, 13, 13, 's4'); p.px(9, 12, 'r2'); p.px(9, 13, 'r2');
});
