/* ===================================================================
   v8 스토리 퀘스트: 메인 8부 · 주민 사이드 퀘스트 · 퀘스트 로그 · HUD 추적기
   상태: G.quest = {a:{id:{b:[기준값],r:알림}}, d:{id:1}, n:{id:1}}
=================================================================== */
const QCH=[
 {n:'우편부의 첫날',ok:()=>true,h:''},
 {n:'편지가 왔어요',ok:()=>!!G.story.c1,h:'농장 Lv 2'},
 {n:'꼬마 이웃',ok:()=>!!G.story.c2,h:'민준이네 집 (Lv 3)'},
 {n:'빵집의 아침',ok:()=>!!G.story.c3,h:'보람 빵집 (Lv 5)'},
 {n:'강가의 낚시꾼',ok:()=>!!G.built.house4,h:'덕배 할아버지네 오두막 (Lv 6)'},
 {n:'안개 너머 언덕',ok:()=>!!G.story.c4,h:'농장 Lv 7'},
 {n:'설계도의 비밀',ok:()=>!!G.story.c6,h:'로봇 정비소 (Lv 10)'},
 {n:'숲의 시계탑',ok:()=>!!G.story.c7,h:'남쪽 숲 개척 (Lv 12)'}];
/* o: k(카운터 증가분)·b(건설)·lv·bots·botlv·give(전해 주기·보고 때 차감)·deco(놓은 꾸미기 증가분)·fl(특정 물고기)
   r: c 코인 · g 부품 · x 경험치(현재 레벨 필요량 비율) · h 하트 · t 뽑기권(부 마지막만) · d 꾸미기 */
const QM=[
 {id:'q11',ch:0,g:'m',t:'직접 심기',o:[{plant:6}],r:{c:30,x:.3},
  i:[['m','우편부장님, 첫 업무예요! 씨앗은 우편부장님 손으로 직접 심어 주세요.'],['m','빈 밭을 눌러서 씨앗을 여섯 번 심어 봐요. 물은 제가 줄게요!']],
  e:[['m','손으로 심은 씨앗은 더 잘 자란대요. 순자 할머니 말씀이에요!'],['m','센서에 "뿌듯함 98%"가 찍혔어요. 고장은 아니겠죠?']]},
 {id:'q1b',ch:0,g:'m',t:'첫 수확',o:[{k:'h_carrot',n:5}],r:{c:40,x:.25},
  i:[['m','싹이 났어요! 다 자라면 밭을 눌러서 수확해요.'],['m','당근 5개를 거둬 봐요. 당근은 이 마을의 인사 같은 거래요!']],
  e:[['m','와아, 첫 수확! 흙 냄새가 이렇게 좋은 거였군요.'],['m','이 당근… 순자 할머니가 좋아하실 것 같은 냄새예요.']]},
 {id:'q12',ch:0,g:'gran',t:'할머니의 당근',o:[{give:'carrot',n:3}],r:{c:60,x:.25,h:1},
  i:[['gran','어머, 벌써 당근이 났니? 하나만… 아니, 셋만 맛보여 주련?'],['gran','옛 우편부장도 첫 당근은 꼭 나한테 가져왔단다. 호호.']],
  e:[['gran','아삭아삭… 그래, 이 맛이야! 이 농장 흙은 여전하구나.'],['gran','고맙다, 우편부장. 오늘 저녁은 당근전이다!']]},
 {id:'q13',ch:0,g:'m',t:'첫 장사',o:[{k:'earn',n:80}],r:{c:50,g:5,x:.25},
  i:[['m','창고에 작물이 모이면 시장에 팔 수 있어요. 코인으로 씨앗도 사고, 제 전기도 사요!'],['m','작물을 팔아서 80 코인을 벌어 봐요.']],
  e:[['m','짤랑짤랑! 우체국 금고에서 이런 소리가 난 게 몇 년 만이래요.'],['m','소중히 쓸게요. 반짝이 스티커는… 꾹 참을게요.']]},
 {id:'q14',ch:0,g:'gran',t:'농장의 첫걸음',o:[{lv:2}],r:{c:80,g:10,x:.2,d:'flowerbed'},
  i:[['gran','밭을 부지런히 돌보면 농장도 쑥쑥 자란단다.'],['gran','농장 레벨이 오르면 할 수 있는 일도 훨씬 많아질 게야.']],
  e:[['gran','벌써 이만큼 컸구나! 이건 내가 아끼던 꽃모종이란다.'],['sys','「꽃밭」을 받았어요! 건설 → 꾸미기 보관함에서 놓을 수 있어요.']]},

 {id:'q20',ch:1,g:'gran',t:'새 씨앗 들이기',o:[{crop:1}],r:{c:60,g:5,x:.2},
  i:[['gran','당근만 키우면 밥상이 좀 심심하지 않겠니?'],['gran','코인을 모아 새 작물을 들여 보렴. 아래 작물 칸에서 씨앗을 살 수 있단다.']],
  e:[['gran','새 씨앗이구나! 이제 밭이 알록달록해지겠어.'],['w','킁킁… 처음 맡는 냄새! 빨리 수확하고 싶어요!']]},
 {id:'q21',ch:1,g:'w',t:'킁킁, 토마토',o:[{k:'h_tomato',n:6}],r:{c:70,x:.25},
  i:[['w','킁킁… 우편부장님! 바람에서 새콤한 냄새가 나요.'],['w','토마토예요! 씨앗이 없으면 먼저 사 와서, 6개만 키워 주세요. 꼭이요!']],
  e:[['w','빨갛고 동글동글! 냄새만 맡아도 꼬리가 막 흔들려요.'],['w','…저 꼬리 없는데. 아무튼 기분이 그래요!']]},
 {id:'q22',ch:1,g:'m',t:'첫 사연 배달',o:[{k:'quest',n:1}],r:{c:80,g:5,x:.25},
  i:[['m','게시판의 사연을 해결하면 마을 사람들 마음이 쌓여요.'],['m','로봇 창에서 [사연 해결] 일을 맡기고, 부탁한 물건은 창고에 모아 두면 돼요!']],
  e:[['m','사연 하나 배달 완료! 받는 분 얼굴이 환해지는 거 보셨어요?'],['m','이게 바로 우편부의 일이에요. 마음을 배달하는 일!']]},
 {id:'q23',ch:1,g:'gran',t:'물 주는 날',o:[{k:'water',n:12}],r:{c:70,x:.2,h:1},
  i:[['gran','요즘 볕이 좋아서 밭이 금방 마른단다.'],['gran','로봇들만 믿지 말고 우편부장도 물 좀 주렴. 정이 들어야 잘 크거든.']],
  e:[['gran','잎이 반들반들하구나. 밭도 주인 손길을 아는 법이야.'],['gran','수고했으니 식혜 한 잔 들고 가렴.']]},
 {id:'q24',ch:1,g:'m',t:'더 넓은 밭',o:[{b:'field4'}],r:{c:120,g:15,x:.2,t:1},
  i:[['m','밭이 좁아서 친구들이랑 자꾸 부딪혀요. 삐빗, 아야!'],['m','건설 메뉴에서 밭을 4×4로 넓혀 봐요.']],
  e:[['m','넓은 밭이다! 이제 마음껏 날아다닐 수 있어요.'],['w','저는 마음껏 뛰어다닐래요! 킁킁!']]},

 {id:'q31',ch:2,g:'kid',t:'팝콘 파티',o:[{give:'corn',n:3}],r:{c:90,x:.25,h:1},
  i:[['kid','우편부장님! 오늘 로봇들이랑 팝콘 파티 할 거예요!'],['kid','근데 옥수수가 없어요… 옥수수 3개만 주세요, 네?']],
  e:[['kid','펑! 펑! 팝콘이 터져요! 냐미가 놀라서 점프했어요!'],['n','냐앗… 놀란 거 아니에요. 점프 연습이었어요.']]},
 {id:'q32',ch:2,g:'kid',t:'로봇 친구들',o:[{bots:4}],r:{c:100,g:10,x:.25},
  i:[['kid','로봇이 더 있으면 좋겠어요! 넷이면 술래잡기도 할 수 있잖아요.'],['m','농장이 자라거나 캡슐을 뽑으면 새 친구가 와요. 로봇 4대를 모아 봐요!']],
  e:[['kid','와아, 넷이다! 이제 술래는… 우편부장님이에요!'],['m','삐빗, 저는 날 수 있는데 반칙 아닌가요?']]},
 {id:'q33',ch:2,g:'gran',t:'감자 캐는 날',o:[{k:'h_potato',n:10}],r:{c:110,x:.25},
  i:[['gran','민준이가 감자를 캐 보고 싶다는구나.'],['gran','감자 10개만 거둬 주련? 쪄 먹으면 그만이란다.']],
  e:[['gran','포슬포슬하게 잘 쪄졌다. 민준아, 호호 불어 먹어라.'],['kid','앗 뜨거! 그래도 맛있어요!']]},
 {id:'q34',ch:2,g:'kid',t:'꼬마 우편부',o:[{k:'quest',n:2}],r:{c:140,g:15,x:.2,d:'mailbox'},
  i:[['kid','저도 우편부 일 해 보고 싶어요! 사연 해결하는 거 옆에서 볼래요.'],['kid','딱 두 개만 같이 해요. 저 진짜 조용히 있을게요!']],
  e:[['kid','봤어요? 편지 받은 할머니가 웃었어요! 저 커서 꼭 우편부장 될래요.'],['kid','이건 제 저금통으로 산 거예요. 농장에 우체통을 달아 주세요!']]},

 {id:'q41',ch:3,g:'baker',t:'공방 열기',o:[{b:'workshop'}],r:{c:150,g:10,x:.2},
  i:[['baker','우편부장님, 빵을 구우려면 밀가루가 필요해요.'],['baker','말랑 공방을 지으면 맷돌로 밀을 갈 수 있대요. 건설 메뉴에서 지어 주세요!']],
  e:[['baker','공방이다! 나무 냄새랑 기계 기름 냄새… 이거 꽤 좋은데요?'],['n','기계 정비는 저한테 맡겨요. 냐!']]},
 {id:'q42',ch:3,g:'baker',t:'고소한 밀가루',o:[{k:'g_flour',n:3}],r:{c:150,x:.25,h:1},
  i:[['baker','밀을 맷돌에 갈면 밀가루가 돼요. 세 포대만 만들어 주세요!'],['baker','밀은 Lv 2부터 심을 수 있어요. 공방 → 맷돌이에요!']],
  e:[['baker','이 고운 결 좀 보세요! 시장 밀가루랑은 비교가 안 돼요.'],['baker','벌써 반죽하고 싶어서 손이 근질근질해요.']]},
 {id:'q43',ch:3,g:'baker',t:'첫 식빵',o:[{k:'g_bread',n:2}],r:{c:200,g:10,x:.25},
  i:[['baker','이제 오븐 차례예요. 공방에 빵 오븐을 들이고 식빵 두 개를 구워 봐요.'],['baker','제 레시피는 비밀이지만… 오븐이 알아서 잘 해 줄 거예요.']],
  e:[['baker','오븐 문을 여는 이 순간이 제일 좋아요. 음~ 이 냄새!'],['w','킁킁킁킁! 저 오늘부터 빵 냄새 담당 할래요!']]},
 {id:'q4s',ch:3,g:'n',t:'자동 파종기',o:[{sow:1}],r:{c:250,g:15,x:.2},opt:()=>!!qSow(),
  i:[['n','우편부장님, 매일 씨앗 심느라 손목 아프죠? 냐.'],['n','자동 파종기를 들이면 다 거둔 밭에 로봇들이 알아서 다시 심어 줘요!']],
  e:[['n','철컥, 착착! 파종기가 씨앗을 척척 넣어요.'],['m','이제 우편부장님은 어떤 작물을 키울지 고르는 데만 집중하세요!']]},
 {id:'q44',ch:3,g:'baker',t:'빵 배달',o:[{k:'order',n:2}],r:{c:220,g:10,x:.2,t:1,d:'picnic'},
  i:[['baker','공방 주문 게시판에 주문이 들어왔대요!'],['baker','주문 2건을 납품하면 보람 빵집도 덩달아 유명해질 거예요.']],
  e:[['baker','손님들이 "그 농장 빵 어디서 사요?" 하고 물어봐요!'],['baker','보답으로 피크닉 테이블을 드릴게요. 거기서 같이 빵 먹어요!']]},

 {id:'q51',ch:4,g:'fisher',t:'첫 입질',o:[{k:'fish',n:3}],r:{c:180,x:.25},
  i:[['fisher','허허, 자네가 그 우편부장인가. 낚싯대는 잡아 봤나?'],['fisher','연못에서 세 마리만 낚아 오게. 서두르면 도망가는 법이여.']],
  e:[['fisher','오호, 손맛 좀 봤구먼! 첫 입질의 떨림은 평생 가는 법이지.'],['fisher','옛 우편부장도 처음엔 장화만 낚았다네. 허허.']]},
 {id:'q52',ch:4,g:'fisher',t:'붕어찜 재료',o:[{give:'crucian',n:2}],r:{c:200,x:.25,h:1},
  i:[['fisher','오늘 저녁엔 붕어찜이 당기는구먼.'],['fisher','붕어 두 마리만 가져다주겠나? 국물은 내가 기가 막히게 내지.']],
  e:[['fisher','싱싱하구먼! 자네 몫도 끓일 테니 저녁에 꼭 오게.'],['m','저도 가도 돼요? 저는 냄새만 맡을게요!']]},
 {id:'q53',ch:4,g:'fisher',t:'강변 낚시터',o:[{b:'dock'}],r:{c:300,g:15,x:.2},
  i:[['fisher','연못은 좁아. 진짜 물고기는 강에 산다네.'],['fisher','강변에 낚시터를 지어 주게. 내 젊을 적 단골 자리가 거기였지.']],
  e:[['fisher','이 바람, 이 물소리… 수십 년 전 그대로구먼.'],['fisher','고맙네, 우편부장. 덕분에 강이 다시 살아났어.']]},
 {id:'q54',ch:4,g:'fisher',t:'강의 은빛',o:[{fl:'trout',n:1}],r:{c:350,g:20,x:.2,h:1},
  i:[['fisher','강에는 송어가 산다네. 은빛 비늘이 햇살에 반짝이지.'],['fisher','한 마리만 낚아 보게. 그 녀석을 보면 자네도 강에 반할 걸세.']],
  e:[['fisher','이야, 이 은빛 좀 보게! 자네 이제 진짜 강태공이구먼.'],['fisher','이건 내가 쓰던 행운의 찌라네. 부품으로 녹여 써도 좋고. 허허.']]},

 {id:'q61',ch:5,g:'r',t:'안개를 걷어요',o:[{b:'east'}],r:{c:300,g:15,x:.2},
  i:[['r','우편부장님, 옛 우편부장님 편지 봤죠? 동쪽 언덕 안개가 마음에 걸려요.'],['r','건설 메뉴에서 동쪽 언덕을 개척해 봐요. 제 안테나에 뭔가 잡혀요!']],
  e:[['r','안개가 걷혔어요! 언덕 위에 풍차 터가 보여요!'],['r','안테나가 찌릿찌릿해요. 옛 우편부장님 신호 같아요.']]},
 {id:'q62',ch:5,g:'m',t:'풍차를 다시',o:[{b:'mill'}],r:{c:350,g:15,x:.2},
  i:[['m','편지에 나온 풍차예요! 날개만 덩그러니 남아 있네요.'],['m','풍차를 다시 세우면 바람이 옛이야기를 들려줄지도 몰라요.']],
  e:[['m','돌아간다, 돌아가요! 바람 소리가 노래 같아요.'],['w','킁킁, 바람에서 빵 냄새… 아니, 밀 냄새가 나요!']]},
 {id:'q63',ch:5,g:'r',t:'화가의 이사',o:[{b:'house5'}],r:{c:350,g:10,x:.2},
  i:[['r','언덕 쪽에서 새 마음 신호가 잡혀요. 색깔이 알록달록해요!'],['r','언덕에 화실을 지어 주면 누군가 이사 올 것 같아요.']],
  e:[['painter','안녕하세요! 언덕 풍경이 너무 예뻐서 짐 싸 들고 왔어요!'],['painter','저는 하늘이에요. 이 마을 색을 전부 그림에 담을 거예요!']]},
 {id:'q64',ch:5,g:'painter',t:'보라색 물감',o:[{give:'grape',n:3}],r:{c:380,x:.25,h:1},
  i:[['painter','큰일이에요, 보라색 물감이 똑 떨어졌어요!'],['painter','포도 3송이만 주시면 직접 물감을 만들어 볼게요.']],
  e:[['painter','보세요, 이 보라색! 노을 지는 언덕 색이랑 똑같죠?'],['painter','남은 포도는… 그림 그리면서 하나씩 먹을게요. 헤헤.']]},
 {id:'q65',ch:5,g:'r',t:'언덕의 장터',o:[{k:'earn',n:2500}],r:{c:500,g:20,x:.2,t:1,d:'arch'},
  i:[['r','풍차가 돌고부터 시장 사람들이 우리 농장 이야기를 해요.'],['r','이 기회에 작물을 팔아 2,500 코인을 벌어 봐요!']],
  e:[['r','시장에서 "우편부 농장 작물 주세요!" 소리가 들렸어요!'],['painter','축하 선물로 꽃 아치를 준비했어요. 사진 찍기 딱 좋죠?']]},

 {id:'q71',ch:6,g:'n',t:'정비소 점검',o:[{k:'facsum',n:2}],r:{c:400,g:20,x:.2},
  i:[['n','설계도 귀퉁이에 "시설이 튼튼해야 로봇이 웃는다"고 써 있어요.'],['n','건설 메뉴에서 시설을 두 번 강화해 봐요. 냐!']],
  e:[['n','나사 조이는 소리 들었어요? 끼익이 아니라 딸깍이에요. 완벽해요!'],['n','옛 우편부장님도 꼼꼼한 분이었나 봐요. 저랑 잘 맞았을 거예요.']]},
 {id:'q72',ch:6,g:'m',t:'친구가 생길 때',o:[{bots:5}],r:{c:400,g:20,x:.2},
  i:[['m','"모든 로봇은 친구가 생길 때 가장 강해진다." 설계도 메모예요.'],['m','친구가 다섯이 되면… 저 진짜 강해질 것 같아요!']],
  e:[['m','다섯 친구! 삐빗, 출력이 올라가는 게 느껴져요!'],['n','그건 그냥 기분 탓… 어, 진짜 올라갔네요?']]},
 {id:'q73',ch:6,g:'painter',t:'모델을 서 주세요',o:[{deco:2}],r:{c:420,x:.2,h:1},
  i:[['painter','농장 풍경화를 그리는데 뭔가 허전해요.'],['painter','꾸미기를 두 개만 더 놓아 주실래요? 구도가 확 살 거예요!']],
  e:[['painter','바로 이거예요! 제목은 「우편부장님의 정원」으로 할래요.'],['painter','모비, 움직이지 마! …아, 날아갔다.']]},
 {id:'q74',ch:6,g:'fisher',t:'그릴 위의 붕어',o:[{k:'g_grilledfish',n:2}],r:{c:450,g:15,x:.2,h:1},
  i:[['fisher','공방에 생선 그릴을 들일 수 있다면서? 붕어구이 맛 좀 보세.'],['fisher','두 마리만 구워 주게. 소금은 살짝, 그게 비결이여.']],
  e:[['fisher','겉은 바삭, 속은 촉촉! 자네 손맛이 보통이 아니구먼.'],['fisher','옛 우편부장이 이걸 먹었으면 울었을 게야. 허허.']]},
 {id:'q75',ch:6,g:'n',t:'설계도의 마지막 장',o:[{b:'fount'}],r:{c:600,g:25,x:.2,d:'statue'},
  i:[['n','설계도 마지막 장에 광장 그림이 있어요. 물이 솟는 분수예요!'],['n','분수 광장을 지으면 설계도가 완성돼요.']],
  e:[['m','분수에 무지개가 떠요! 설계도 그림이랑 똑같아요.'],['n','완성 기념으로 모비 동상을 드려요. …제 동상은 언제 세워 줘요?']]},

 {id:'q81',ch:7,g:'kid',t:'숲길 탐험',o:[{k:'h_eggplant',n:8}],r:{c:500,x:.2,h:1},
  i:[['kid','남쪽 숲 근처에서 보라색 열매를 봤어요! 엄청 반짝였어요!'],['kid','가지래요. 가지 8개 수확해서 숲 탐험 도시락 싸 가요!']],
  e:[['kid','가지 무침 도시락 완성! …근데 저 가지 싫어해요.'],['gran','호호, 한 입만 먹어 보렴. 우편부장이 키운 거란다.']]},
 {id:'q82',ch:7,g:'gran',t:'약초방 짓기',o:[{b:'house6'}],r:{c:550,g:20,x:.2},
  i:[['gran','요즘 무릎이 쑤시는구나. 숲에 약초 선생이 오면 좋으련만.'],['gran','숲속에 약초방 자리를 마련해 주련?']],
  e:[['herb','안녕하세요, 은비예요. 이 숲은 약초가 정말 많네요!'],['herb','할머니 무릎엔 따뜻한 찜질이 최고예요. 오늘 바로 해 드릴게요.']]},
 {id:'q83',ch:7,g:'r',t:'마을과 마을',o:[{b:'annex'}],r:{c:700,g:25,x:.2},
  i:[['r','옆 마을에서도 편지가 와요. 우체국이 꽉 찼어요!'],['r','우체국 별관을 지으면 더 많은 마음을 배달할 수 있어요.']],
  e:[['r','별관 개국! 마음 신호가 은하수처럼 쏟아져요!'],['m','라비, 진정해. 안테나에서 김 나.']]},
 {id:'q84',ch:7,g:'baker',t:'카페가 온대요',o:[{b:'house7'}],r:{c:800,g:25,x:.2},
  i:[['baker','옆 마을 바리스타가 우리 마을에 카페를 내고 싶대요!'],['baker','빵이랑 커피라니, 꿈의 조합이에요. 카페 자리를 지어 주세요!']],
  e:[['cafe','카페 루이, 오늘 개업합니다! 첫 잔은 우편부장님께.'],['baker','으음~ 제 빵이랑 완벽하게 어울려요!']]},
 {id:'q85',ch:7,g:'gran',t:'시계탑의 종',o:[{b:'clock'}],r:{c:1200,g:40,x:.25,t:1,d:'gazebo'},
  i:[['gran','옛 우편부장은 시계탑 종이 울리면 돌아오겠다고 했지.'],['gran','우편부장, 그 종을 다시 울려 주겠니? 이 할미 마지막 부탁이야.'],['m','할머니, 마지막이라니요! 앞으로도 부탁 많이 해 주세요!']],
  e:[['gran','…들리니? 종소리야. 정말 오랜만이구나.'],['gran','고맙다, 우편부장. 이 마을은 네 덕에 다시 살아났단다.']]}];

/* 사이드: 주민이 살고 ♥h 이상 · Lv lv 이상이면 열림 (직접 수락) */
const QS=[
 {id:'s_gran1',g:'gran',hh:2,lv:5,t:'손자 생일 호박죽',o:[{give:'pumpkin',n:3}],r:{c:200,g:10,x:.15,h:1},
  i:[['gran','다음 주가 손자 생일이란다. 호박죽을 쑤어 보내고 싶구나.'],['gran','잘 익은 호박 세 덩이만 구해 주련?']],
  e:[['gran','노랗고 달큰하게 잘 쑤어졌다. 택배… 아니, 우편으로 보내 주련?'],['m','말랑 우편부, 따끈따끈 배송 출발!']]},
 {id:'s_gran2',g:'gran',hh:6,lv:5,t:'할머니의 당근 주스',o:[{k:'g_carrotjuice',n:3}],r:{c:350,g:15,x:.15,h:2,d:'bench'},
  i:[['gran','요즘 노인정에서 당근 주스가 유행이란다.'],['gran','공방에서 세 병만 짜 주겠니? 친구들한테 자랑 좀 하게.']],
  e:[['gran','다들 "이 집 당근은 왜 이렇게 달아?" 하더구나. 호호.'],['gran','이 벤치는 옛날 우체국 앞에 있던 거란다. 농장에 두렴.']]},
 {id:'s_kid1',g:'kid',hh:2,lv:4,t:'딸기 케이크 작전',o:[{give:'berry',n:5}],r:{c:180,g:5,x:.15,h:1},
  i:[['kid','쉿! 엄마 생일 깜짝 케이크를 만들 거예요.'],['kid','딸기 5개만 몰래 주세요. 비밀 작전이에요!']],
  e:[['kid','케이크는 좀 찌그러졌는데 엄마가 울었어요. 좋아서요!'],['kid','작전 대성공! 우편부장님은 제 비밀 요원이에요.']]},
 {id:'s_kid2',g:'kid',hh:6,lv:6,t:'로봇 박사',o:[{botlv:10}],r:{c:400,g:20,x:.15,h:2},
  i:[['kid','저 로봇 박사가 될 거예요! 로봇이 얼마나 강해지는지 연구할래요.'],['kid','로봇 하나를 Lv 10까지 키워 주세요. 관찰 일지 쓸게요!']],
  e:[['kid','관찰 일지 1쪽: "로봇은 칭찬하면 더 빨리 큰다." 맞죠?'],['m','삐빗, 정확한 관찰이에요. 칭찬 더 해 주세요!']]},
 {id:'s_baker1',g:'baker',hh:2,lv:5,t:'호박 파이 주문',o:[{k:'g_pumpkinpie',n:2}],r:{c:300,g:10,x:.15,h:1},
  i:[['baker','호박 파이 주문이 밀렸는데 제 오븐이 고장 났어요!'],['baker','농장 공방에서 두 판만 구워 주시면 안 될까요?']],
  e:[['baker','살았다! 손님들이 우리 가게 파이인 줄 알아요. 쉿이에요.'],['baker','다음엔 제가 우편부장님 몫으로 한 판 구울게요.']]},
 {id:'s_baker2',g:'baker',hh:6,lv:7,t:'옆 마을 주문',o:[{k:'order',n:5}],r:{c:500,g:20,x:.15,h:2,d:'cart'},
  i:[['baker','옆 마을에서 "말랑 농장 재료로 만든 빵" 주문이 와요!'],['baker','공방 주문 5건만 함께 납품해요. 이름 좀 날려 봐요!']],
  e:[['baker','옆 마을 신문에 우리 이야기가 실렸어요! 「빵과 로봇의 농장」!'],['baker','이 꽃 수레는 축하 선물이에요. 농장 입구에 어울릴 거예요.']]},
 {id:'s_fisher1',g:'fisher',hh:2,lv:6,t:'손자에게 잉어를',o:[{give:'carp',n:1}],r:{c:250,g:10,x:.15,h:1},
  i:[['fisher','손자 녀석이 큰 물고기를 보고 싶다는구먼.'],['fisher','잉어 한 마리면 눈이 휘둥그레질 텐데. 낮에 연못에 가 보게.']],
  e:[['fisher','허허, 녀석이 잉어 보고 소리를 지르더군. 다 자네 덕이야.'],['fisher','다 보고 나선 연못에 다시 놓아줬다네. 착하지?']]},
 {id:'s_fisher2',g:'fisher',hh:6,lv:8,t:'전설을 쫓아서',o:[{k:'fishR3',n:1}],r:{c:600,g:25,x:.15,h:2},
  i:[['fisher','옛 우편부장이랑 나는 귀한 물고기를 쫓아다녔지.'],['fisher','★3 이상 귀한 녀석을 한 마리 낚아 보게. 그 시절 생각이 나서 말이야.']],
  e:[['fisher','이야… 이 녀석이구먼! 손이 다 떨리네.'],['fisher','자네는 이제 내 낚시 친구일세. 옛 친구처럼 말이야.']]},
 {id:'s_painter1',g:'painter',hh:2,lv:11,t:'해바라기 정물화',o:[{give:'sunflower',n:3}],r:{c:350,g:10,x:.15,h:1},
  i:[['painter','해바라기 정물화를 그리고 싶어요! 노란색이 제일 어렵거든요.'],['painter','해바라기 세 송이만 꽃병에 꽂아 주세요.']],
  e:[['painter','완성! 해바라기가 모두 우편부장님 쪽을 보고 있죠?'],['painter','해님 같은 분이라서 그래요. 헤헤.']]},
 {id:'s_painter2',g:'painter',hh:6,lv:9,t:'야외 전시회',o:[{deco:3}],r:{c:500,g:15,x:.15,h:2,d:'pinwheel'},
  i:[['painter','농장에서 야외 전시회를 열고 싶어요!'],['painter','꾸미기를 세 개 더 놓아서 전시장을 꾸며 주세요.']],
  e:[['painter','관람객이 줄을 섰어요! 로봇들이 도슨트를 해 줬고요.'],['painter','전시회 기념 바람개비예요. 바람 부는 날 예쁘게 돌아요.']]},
 {id:'s_herb1',g:'herb',hh:2,lv:13,t:'속 편한 양배추',o:[{give:'cabbage',n:4}],r:{c:400,g:10,x:.15,h:1},
  i:[['herb','덕배 할아버지가 매운탕을 너무 드셔서 속이 쓰리시대요.'],['herb','양배추 네 통이면 속 편한 즙을 만들 수 있어요.']],
  e:[['herb','할아버지가 "이제 매운탕 두 그릇도 끄떡없다"고 하세요.'],['herb','…그건 안 되는데. 다음엔 잔소리 약을 지어야겠어요.']]},
 {id:'s_herb2',g:'herb',hh:6,lv:15,t:'꿀잠 라벤더 차',o:[{k:'g_lavtea',n:2}],r:{c:650,g:20,x:.15,h:2,d:'windchime'},
  i:[['herb','요즘 마을 사람들이 잠을 설친대요. 별관 편지가 많아져서요.'],['herb','라벤더 차 두 잔만 우려 주세요. 찻주전자가 있으면 금방이에요.']],
  e:[['herb','어젯밤엔 마을 전체가 새근새근 잤대요. 로봇들까지요!'],['herb','이 풍경을 처마에 달아 두세요. 바람이 자장가를 불러 줄 거예요.']]},
 {id:'s_cafe1',g:'cafe',hh:2,lv:20,t:'오늘의 원두',o:[{give:'coffee',n:3}],r:{c:700,g:15,x:.15,h:1},
  i:[['cafe','오늘의 원두가 바닥났어요! 손님들이 기다리는데…'],['cafe','농장 커피콩 세 개만 주세요. 직접 볶아 볼게요.']],
  e:[['cafe','이 향 좀 맡아 보세요. 농장 햇살 맛이 나요!'],['cafe','이름은 「우편부 블렌드」로 할게요. 괜찮죠?']]},
 {id:'s_cafe2',g:'cafe',hh:6,lv:17,t:'환상의 조합',o:[{give:'berrycake',n:1},{give:'coffeecup',n:1}],r:{c:900,g:30,x:.15,h:2},
  i:[['cafe','보람 씨랑 신메뉴를 준비 중이에요. 케이크와 커피 세트!'],['cafe','딸기 케이크 하나와 따뜻한 커피 한 잔으로 시식회를 열어요.']],
  e:[['baker','케이크 한 입, 커피 한 모금… 이건 반칙이에요!'],['cafe','세트 이름은 「마음 배달 세트」예요. 우편부장님 이름을 땄죠.']]}];
/* 자동 파종기: 건설 · 시설 어느 쪽이든 이름으로 찾음 (밭 담당 모듈이 넣으면 열림) */
function qSow(){const b=typeof BUILDS!=='undefined'&&BUILDS.find(b=>/파종/.test(b.n||''));if(b)return{n:b.n,ok:()=>!!G.built[b.id]};
  const f=typeof FAC!=='undefined'&&FAC.find(f=>/파종/.test(f.n||''));if(f)return{n:f.n,ok:()=>facLv(f.id)>0};
  if(typeof G!=='undefined'&&G&&G.autoSow!==undefined)return{n:'자동 파종기',ok:()=>!!G.autoSow};return null}
/* 보유 작물 수: G.cropOwn(코인 해금)이 있으면 그것, 없으면 레벨로 열린 작물 */
const qCrops=()=>typeof G.cropOwn==='object'&&G.cropOwn?Object.keys(G.cropOwn).filter(k=>G.cropOwn[k]).length:CROPS.filter(c=>c.lv<=G.lv).length;
const qOn=q=>!q.opt||q.opt();
const QALL=[...QM,...QS],QB=Object.fromEntries(QALL.map(q=>[q.id,q]));
let qTab='main',qBusyT=0,qSig='';

const qSt=()=>{if(!G.quest||typeof G.quest!=='object'){G.quest={a:{},d:{},n:{}};
    /* 진행 중인 세이브: 다음 부가 이미 열린 부는 건너뜀 (보상 없이) */
    for(let c=0;c<QCH.length-1;c++){if(!QCH[c+1].ok())break;QM.filter(q=>q.ch===c&&qOn(q)).forEach(q=>G.quest.d[q.id]=1)}}
  const Q=G.quest;if(!Q.a)Q.a={};if(!Q.d)Q.d={};if(!Q.n)Q.n={};return Q};
const qWho=k=>CH[k]?{n:CH[k].name,img:TH.bot[k]}:RES[k]?{n:RES[k].n,img:TH.res[k]}:{n:'',img:''};
const qN=o=>o.lv||o.bots||o.botlv||o.crop||o.plant||o.n||1;
const qBase=o=>o.k?(o.abs?0:gval(o.k)):o.deco?G.deco.length:o.fl?(G.fishLog[o.fl]||0):o.plant?(G.cnt.qplant||0):o.crop?qCrops():0;
function qVal(o,b){b=b||0;let v;
  if(o.k)v=o.abs?gval(o.k):gval(o.k)-b;else if(o.b)v=G.built[o.b]?1:0;else if(o.lv)v=G.lv;else if(o.bots)v=Object.keys(G.bots).length;
  else if(o.botlv)v=maxBotLv();else if(o.give)v=have(o.give);else if(o.deco)v=G.deco.length-b;else if(o.fl)v=(G.fishLog[o.fl]||0)-b;else if(o.plant)v=(G.cnt.qplant||0)-b;else if(o.crop)v=qCrops()-b;else if(o.sow){const w=qSow();v=w&&w.ok()?1:0}else v=0;
  return Math.max(0,Math.min(qN(o),v))}
function qObjT(o){const n=qN(o);
  if(o.k){const k=o.k;if(k.startsWith('h_'))return`${itemN(k.slice(2))} ${n}개 수확`;if(k.startsWith('g_'))return`${itemN(k.slice(2))} ${n}개 만들기`;
    return{earn:`작물 팔아 ${n.toLocaleString()} 코인 벌기`,quest:`마을 사연 ${n}개 해결`,order:`공방 주문 ${n}건 납품`,fish:`물고기 ${n}마리 낚기`,fishR3:`★3 이상 물고기 ${n}마리 낚기`,water:`밭에 물 ${n}번 주기`,facsum:`시설 강화 ${n}번`,pulls:`캡슐 ${n}번 뽑기`}[k]||k}
  if(o.b)return`${BB[o.b]?BB[o.b].n:o.b} 짓기`;if(o.lv)return`농장 Lv ${n} 달성`;if(o.bots)return`로봇 ${n}대 모으기`;if(o.botlv)return`로봇 하나를 Lv ${n}까지`;
  if(o.give)return`${itemN(o.give)} ${n}개 전해 주기`;if(o.deco)return`꾸미기 ${n}개 놓기`;if(o.fl)return`${itemN(o.fl)} ${n}마리 낚기`;if(o.plant)return`씨앗 직접 ${n}번 심기`;if(o.crop)return`새 작물 ${n}종 해금하기`;if(o.sow){const w=qSow();return`${w?w.n:'자동 파종기'} 짓기`}return''}
function qIc(o){if(o.k){const k=o.k;if(k.startsWith('h_'))return'sprout';if(k.startsWith('g_'))return'cooking-pot';return{earn:'coins',quest:'mail',order:'clipboard-check',fish:'fish',fishR3:'fish',water:'droplet',facsum:'trending-up',pulls:'gift'}[k]||'flag'}
  return o.b?'hammer':o.lv?'star':o.bots||o.botlv?'bot':o.give?'hand-heart':o.deco?'flower-2':o.fl?'fish':o.plant?'sprout':o.crop?'store':o.sow?'wrench':'flag'}
const qProg=id=>{const q=QB[id],a=qSt().a[id];return q.o.map((o,i)=>qVal(o,a&&a.b?a.b[i]:0))};
const qReady=id=>{const p=qProg(id);return QB[id].o.every((o,i)=>p[i]>=qN(o))};
const qChOf=q=>q.ch!=null?QCH[q.ch]:null;
const qLabel=q=>q.ch!=null?`${q.ch+1}부 · ${QCH[q.ch].n}`:`${qWho(q.g).n} 사이드`;
/* 지금 메인: 아직 안 끝난 첫 퀘스트 (부 조건이 안 되면 잠김) */
function qMain(){const Q=qSt();const q=QM.find(x=>!Q.d[x.id]&&qOn(x));if(!q)return{q:null};return{q,act:!!Q.a[q.id],open:!!Q.a[q.id]||QCH[q.ch].ok()}}
const qHere=k=>!!CH[k]?!!G.bots[k]:residents().includes(k);
const qSideOpen=q=>residents().includes(q.g)&&(G.hearts[q.g]||0)>=q.hh&&G.lv>=q.lv;
function qAccept(id){const Q=qSt(),q=QB[id];if(Q.a[id]||Q.d[id])return;Q.a[id]={b:q.o.map(qBase),r:0};Q.n[id]=1;bump();save()}
function qRwT(r,html){const a=[];if(r.c)a.push(html?`${ICON.coin}${r.c.toLocaleString()}`:`💰${r.c.toLocaleString()}`);if(r.g)a.push(html?`${ICON.gear}${r.g}`:`🔩${r.g}`);
  if(r.t)a.push(html?`${ICON.ticket}${r.t}`:`🎫${r.t}`);if(r.x)a.push(html?'<span class="qxp">EXP</span>':'경험치');if(r.h)a.push(`♥${r.h}`);if(r.d&&DECO_B[r.d])a.push(html?`<span class="qdc">${I('flower-2')}${DECO_B[r.d].n}</span>`:`🌷${DECO_B[r.d].n}`);return a.join(html?' ':' · ')}
function qClaim(id){const Q=qSt(),q=QB[id];if(!q||!Q.a[id]||Q.d[id]||!qReady(id))return false;
  q.o.forEach(o=>{if(o.give)takeIt(o.give,qN(o))});
  delete Q.a[id];Q.d[id]=1;const r=q.r;G.coins+=r.c||0;G.gear+=r.g||0;G.tix+=r.t||0;
  if(r.h&&RES[q.g])G.hearts[q.g]=(G.hearts[q.g]||0)+r.h;if(r.d&&DECO_B[r.d]){G.decoInv[r.d]=(G.decoInv[r.d]||0)+1;G.decoSeen[r.d]=1}
  if(r.x)addXP(Math.max(1,Math.round(need(G.lv)*r.x)));
  G.cnt.qdone=(G.cnt.qdone||0)+1;bump();save();
  if(modal)closeModal();
  const fin=q.ch!=null&&!QM.some(x=>x.ch===q.ch&&qOn(x)&&!Q.d[x.id]);
  playScene(q.e,()=>{sfx('ach');toast('scroll',`퀘스트 완료 · ${q.t}`,qRwT(r));
    if(fin)setTimeout(()=>banner(`📜 ${q.ch+1}부 「${QCH[q.ch].n}」 완료!`,q.ch+1<QCH.length?`다음 이야기: ${q.ch+2}부 · ${QCH[q.ch+1].n}`:'모든 메인 퀘스트를 마쳤어요. 주민 사이드 퀘스트도 들러 보세요!',3.2),500);
    qBusyT=performance.now();bump()},`${qLabel(q)} · ${q.t}`);
  return true}
function qStart(id){const q=QB[id];if(!q||(q.ch==null?!qSideOpen(q):!(qMain().q===q&&qMain().open)))return;qAccept(id);if(modal)closeModal();qBusyT=performance.now();
  playScene(q.i,()=>{toast('scroll',`${q.ch==null?'퀘스트 수락':'새 퀘스트'} · ${q.t}`,q.o.map(qObjT).join(' · '));qBusyT=performance.now();bump()},`${qLabel(q)} · ${q.t}`)}
function qReadyFor(k){const Q=qSt();return Object.keys(Q.a).find(id=>QB[id]&&QB[id].g===k&&qReady(id))}

/* ---------- 주기 점검: 자동 수락(메인) · 완료 알림 · 새 사이드 알림 ---------- */
function qIdle(){return!TITLE&&!modal&&!DLG&&!pulling&&!DECO_M.on&&$('title').classList.contains('hide')&&!evQ.length&&!($('reveal')&&$('reveal').classList.contains('on'))&&!STORY.find(s=>!G.story[s.id]&&s.when())}
function qTick(){try{if(TITLE||!G)return;const Q=qSt(),now=performance.now();
  for(const id in Q.a){const q=QB[id];if(!q){delete Q.a[id];continue}const rd=qReady(id);
    if(rd&&!Q.a[id].r){Q.a[id].r=1;sfx('coin');toast('check',`퀘스트 목표 달성!`,`${q.t} · ${qWho(q.g).n}에게 보고해요`);bump()}else if(!rd&&Q.a[id].r&&q.o.some(o=>o.give))Q.a[id].r=0}
  {const nw=QS.filter(q=>!Q.d[q.id]&&!Q.a[q.id]&&!Q.n[q.id]&&qSideOpen(q));nw.forEach(q=>Q.n[q.id]=1);
    if(nw.length===1)toast('scroll','새 사이드 퀘스트',`${qWho(nw[0].g).n} · ${nw[0].t} · 퀘스트 창에서 받아요`);else if(nw.length)toast('scroll',`사이드 퀘스트 ${nw.length}개가 열렸어요`,'퀘스트 창 → 사이드에서 받아요');if(nw.length)bump()}
  const m=qMain();const sig=JSON.stringify([m.q&&m.q.id,m.act,m.open,m.q&&m.act?qProg(m.q.id):0,Object.keys(Q.a).map(id=>qReady(id)?1:0)]);if(sig!==qSig){qSig=sig;bump()}
  if(!qIdle()){qBusyT=now;return}
  if(m.q&&!m.act&&m.open&&now-qBusyT>1600)qStart(m.q.id);
 }catch(e){console.error(e)}}
setInterval(qTick,700);

/* ---------- HUD 추적기 (목표 카드 아래) ---------- */
function qTrkHTML(){const Q=qSt(),m=qMain();const side=Object.keys(Q.a).filter(id=>QB[id]&&QB[id].ch==null);const sr=side.filter(qReady).length;
  const sdot=sr||QS.some(q=>!Q.d[q.id]&&!Q.a[q.id]&&qSideOpen(q));
  if(m.q&&m.act){const q=m.q,p=qProg(q.id),rd=qReady(q.id),i=q.o.findIndex((o,j)=>p[j]<qN(o)),oi=i<0?0:i,o=q.o[oi],n=qN(o),w=qWho(q.g);
    return`<div class="goal glass qtrk${rd?' done':''}" id="qtrk"><div class="gh">${I('scroll')}<span>퀘스트 · ${q.ch+1}부</span><span class="sp"></span>${sdot?`<span class="qsd">사이드${sr?` ${sr}`:''}</span>`:''}</div>
      <div class="qtr"><span class="qav"><img src="${w.img}" alt=""></span><div class="qtm"><div class="gt">${q.t}</div><div class="qto">${rd?'눌러서 보고하기':qObjT(o)}</div></div>${rd?'<span class="qex">!</span>':`<span class="qtn">${p[oi].toLocaleString()}/${n.toLocaleString()}</span>`}</div>
      ${rd?'':`<div class="gbar"><i style="width:${p[oi]/n*100}%"></i></div>`}</div>`}
  const t=m.q?(m.open?'새 퀘스트가 곧 도착해요':`${m.q.ch+1}부 · ${QCH[m.q.ch].h}에 열려요`):'메인 퀘스트 완료!';
  return`<div class="goal glass qtrk sm${sr?' done':''}" id="qtrk"><div class="gh">${I('scroll')}<span>퀘스트</span><span class="sp"></span>${sdot?`<span class="qsd">사이드${sr?` ${sr}`:''}</span>`:''}</div><div class="qto">${t}</div></div>`}
function qBindTrk(){const el=$('qtrk');if(!el)return;el.onclick=e=>{e.stopPropagation();const m=qMain();if(m.q&&m.act&&qReady(m.q.id)){qClaim(m.q.id);return}openModal('quest')}}
{const _rq=renderQuests;renderQuests=function(){_rq.apply(this,arguments);try{const box=$('quests');if(!box||TITLE&&!G)return;const gc=$('goalc');
  if(gc)gc.insertAdjacentHTML('afterend',qTrkHTML());else box.insertAdjacentHTML('afterbegin',qTrkHTML());qBindTrk()}catch(e){console.error(e)}}}

/* ---------- 퀘스트 로그 ---------- */
function qCard(q,state){const w=qWho(q.g),p=state==='act'?qProg(q.id):null,rd=state==='act'&&qReady(q.id);
  const objs=q.o.map((o,i)=>{const n=qN(o),v=p?p[i]:0,ok=p&&v>=n;return`<div class="qob${ok?' ok':''}"><span class="qoi">${I(ok?'check':qIc(o))}</span><span class="qot">${qObjT(o)}</span>${p?`<span class="qon">${v.toLocaleString()}/${n.toLocaleString()}</span>`:''}${p?`<div class="gbar"><i style="width:${v/n*100}%"></i></div>`:''}</div>`}).join('');
  let btn='';if(state==='act')btn=rd?`<button class="btn gold sm" data-qc="${q.id}">${I('check')}보고하기</button>`:`<span class="qst">진행 중</span>`;
  else if(state==='new')btn=`<button class="btn gold sm" data-qa="${q.id}">${I('scroll')}받기</button>`;else if(state==='done')btn=`<span class="qst ok">${I('check')}완료</span>`;
  else if(state==='wait')btn=`<span class="qst">${I('lock')}잠김</span>`;
  const say=state==='new'||state==='wait'?q.i[0][1]:'';
  return`<div class="qcard${rd?' rd':''}${state==='done'?' cl':''}"><div class="qhd"><div class="qpic"><img src="${w.img}" alt="">${rd?'<i class="qex">!</i>':''}</div><div class="qhm"><small>${q.ch!=null?w.n:`사이드 · ♥${q.hh} 이야기`}</small><b>${q.t}</b></div>${btn}</div>
    ${say?`<div class="qsay">“${say}”</div>`:''}${state==='done'?'':`<div class="qobs">${objs}</div><div class="qrw">${I('gift')}<span>${qRwT(q.r,1)}</span></div>`}</div>`}
function qLogHTML(){const Q=qSt(),m=qMain();
  const sideAv=QS.filter(q=>!Q.d[q.id]&&qSideOpen(q)),sr=sideAv.some(q=>Q.a[q.id]&&qReady(q.id))||sideAv.some(q=>!Q.a[q.id]);
  const mr=m.q&&m.act&&qReady(m.q.id);
  let h=`<div class="tbar"><div class="tabs">${[['main','메인','book-marked',mr],['side','사이드','heart-handshake',sr]].map(([t,n,ic,d])=>`<button data-qt="${t}" class="${qTab===t?'on':''}">${I(ic)}${n}${d?'<i class="tdot"></i>':''}</button>`).join('')}</div><span class="sp"></span><span class="cnt">완료 <b>${QALL.filter(q=>Q.d[q.id]).length}</b> / ${QALL.filter(qOn).length}</span></div>`;
  if(qTab==='main'){
    if(m.q){const c=m.q.ch,qs=QM.filter(q=>q.ch===c&&qOn(q));
      h+=`<div class="card2 qchap"><h4>${I('book-marked')}${c+1}부 · ${QCH[c].n}<span class="sp"></span><small>${qs.filter(q=>Q.d[q.id]).length}/${qs.length}</small></h4>`;
      h+=m.open?qCard(m.q,m.act?'act':'new'):`<div class="bnote">${I('lock')}<span><b>${QCH[c].h}</b>이 되면 이야기가 이어져요</span></div>`;
      h+=`<div class="qsteps">${qs.map(q=>`<span class="qstep${Q.d[q.id]?' ok':q===m.q?' on':''}">${Q.d[q.id]?I('check'):q===m.q?I('play'):I('lock')}${Q.d[q.id]||q===m.q?q.t:'???'}</span>`).join('')}</div></div>`}
    else h+=`<div class="bnote">${I('party-popper')}<span>메인 퀘스트를 모두 마쳤어요! 주민들의 사이드 퀘스트가 기다리고 있어요.</span></div>`;
    h+=`<div class="card2"><h4>${I('scroll')}이야기 목록<span class="sp"></span><small>${QCH.filter((c,i)=>QM.filter(q=>q.ch===i&&qOn(q)).every(q=>Q.d[q.id])).length}/${QCH.length}부</small></h4><div class="slist">`+QCH.map((c,i)=>{const qs=QM.filter(q=>q.ch===i&&qOn(q)),dn=qs.filter(q=>Q.d[q.id]).length,all=dn===qs.length,cur=m.q&&m.q.ch===i;
      return`<div class="srow${all||cur?'':' lk'}"><span class="sic">${I(all?'check':cur?'book-open':'lock')}</span><span class="stt">${i+1}부 · ${all||cur?c.n:'???'}</span><small>${all?'완료':cur?`${dn}/${qs.length}`:c.h}</small></div>`}).join('')+`</div></div>`}
  else{const ks=residents();
    h+=`<div class="bnote">${I('heart')}<span>주민과 친해지면(♥) 사이드 퀘스트가 열려요 · 사연을 해결하면 ♥가 쌓여요</span></div>`;
    h+=ks.map(k=>{const qs=QS.filter(q=>q.g===k);if(!qs.length)return'';const hh=G.hearts[k]||0;
      return`<div class="card2 qside"><h4><span class="qmini"><img src="${TH.res[k]}" alt=""></span>${RES[k].n}<span class="sp"></span><small>♥ ${hh}</small></h4>`+qs.map(q=>{
        if(Q.d[q.id])return qCard(q,'done');if(Q.a[q.id])return qCard(q,'act');if(qSideOpen(q))return qCard(q,'new');
        return`<div class="qcard lk"><div class="qhd"><div class="qpic">${I('lock')}</div><div class="qhm"><small>♥ ${q.hh}${G.lv<q.lv?` · Lv ${q.lv}`:''} 필요</small><b>???</b></div></div></div>`}).join('')+`</div>`}).join('');
    const away=Object.keys(RES).filter(k=>!ks.includes(k));if(away.length)h+=`<div class="qaway">${away.map(k=>`<span><img src="${TH.res[k]}" alt="">?</span>`).join('')}<small>새 이웃이 이사 오면 열려요</small></div>`}
  return h}
{const _rm=renderModal;renderModal=function(){if(modal!=='quest')return _rm.apply(this,arguments);mver=VER;const B=$('wbody');
  $('wtitle').innerHTML=I('scroll')+'퀘스트';B.innerHTML=qLogHTML();
  B.querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>{qTab=b.dataset.qt;renderModal()});
  B.querySelectorAll('[data-qc]').forEach(b=>b.onclick=()=>qClaim(b.dataset.qc));
  B.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>qStart(b.dataset.qa))}}
{const _om=openModal;openModal=function(m,arg){if(m==='quest'){const Q=qSt();if(qTab==='side'&&!residents().length)qTab='main'}_om.apply(this,arguments);if(m==='quest')$('modal').classList.add('wide')}}
addEventListener('keydown',e=>{if((e.key==='j'||e.key==='J')&&!TITLE&&!DLG&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){if(modal==='quest')closeModal();else if(!modal)openModal('quest')}});

/* ---------- 직접 심기 카운터: 로봇(W) 없이 심은 칸만 ---------- */
if(typeof plant==='function'){const _pl=plant;plant=function(i,W){const r=_pl.apply(this,arguments);if(r&&!W){G.cnt.qplant=(G.cnt.qplant||0)+1;if(G.quest)qSig=''}return r}}
/* ---------- 주는 사람을 누르면 보고 ---------- */
{const _tr=talkRes;talkRes=function(k){const id=qReadyFor(k);if(id){qClaim(id);return}return _tr.apply(this,arguments)}}
{const _pb=petBot;petBot=function(k,W){const id=qReadyFor(k);if(id&&!modal&&!DLG){qClaim(id);return}return _pb.apply(this,arguments)}}

/* ---------- 월드: 보고할 퀘스트가 있는 사람 머리 위 「!」 ---------- */
{const _dr=draw;draw=function(t){const r=_dr.apply(this,arguments);try{qMarks(t)}catch(e){}return r}}
function qMarks(t){if(TITLE||!G||!G.quest)return;const ids=Object.keys(G.quest.a).filter(id=>QB[id]&&qReady(id));if(!ids.length)return;
  const g=ctx,D=DPR,q=Math.max(2,Math.round(2*D)),sn=v=>Math.round(v/q)*q,OLc='#2B1D24',SHc='rgba(30,18,36,.38)',PF=CanvasRenderingContext2D.prototype.fillText;
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const done={};
  for(const id of ids){const k=QB[id].g;if(done[k])continue;done[k]=1;let wx,wy,env=false,hd=27;
    if(PPL[k]&&PPL[k].vis){wx=PPL[k].x;wy=PPL[k].y;env=G.reqs.some(r=>r.who===k)}else if(R[k]&&R[k].vis){wx=R[k].x;wy=R[k].y-(R[k].float||0)*.5;hd=21}else continue;
    const s=toScreen(wx,wy);if(s.x<-20||s.x>VW+20||s.y<-20||s.y>VH+60)continue;
    const w=7*q,h=9*q,bb=Math.round(Math.sin(t*5)*1.5)*q;let cx=sn(s.x*D);if(env)cx+=sn(26*D);
    const x=cx-sn(w/2),y=sn(s.y*D-hd*PXK)-3*q-h+bb;
    g.fillStyle=SHc;g.fillRect(x+q,y+q,w,h);g.fillStyle=OLc;g.fillRect(x+q,y,w-2*q,h);g.fillRect(x,y+q,w,h-2*q);
    g.fillStyle='#FFD84D';g.fillRect(x+q,y+q,w-2*q,h-2*q);g.fillStyle='#FFF1A8';g.fillRect(x+2*q,y+q,w-4*q,q);g.fillStyle='#F2B33D';g.fillRect(x+q,y+h-2*q,w-2*q,q);
    const c=x+sn(w/2)-q;g.fillStyle=OLc;g.fillRect(c-q,y+h,3*q,q);g.fillRect(c,y+h+q,q,q);g.fillStyle='#F2B33D';g.fillRect(c,y+h-q,q,q);
    /* 「!」 픽셀 글자 */
    g.fillStyle='#3D2326';g.fillRect(c,y+2*q,q,3*q);g.fillRect(c,y+6*q,q,q)}
  g.restore()}

/* 테스트 · 디버그용 */
window.QUEST={QM,QS,QCH,st:qSt,claim:qClaim,accept:qAccept,start:qStart,ready:qReady,prog:qProg,main:qMain,tick:qTick};
