/* ===================================================================
   v5 "사계절 마을" 데이터: 작물 · 가공 · 물고기 · 꾸미기 · 주민 · 건물
=================================================================== */
/* 계절: 0 봄 1 여름 2 가을 3 겨울 */
const SEASONS=[{n:'봄',ic:'flower',c:'#FF8FB8',fest:'벚꽃 축제'},{n:'여름',ic:'sun',c:'#FFB020',fest:'여름 불꽃 축제'},{n:'가을',ic:'leaf',c:'#E8803A',fest:'수확 감사제'},{n:'겨울',ic:'snowflake',c:'#7FB8F0',fest:'눈꽃 축제'}];
const CROP_SEASON={carrot:0,tomato:1,corn:1,berry:0,pumpkin:2,melon:1,grape:2,sunflower:1,pineapple:1,starfruit:3};
const CROPS2=[
  {id:'wheat',n:'밀',lv:2,cost:3,t:12,p:8,xp:1,se:2},
  {id:'potato',n:'감자',lv:3,cost:8,t:20,p:20,xp:3,se:0},
  {id:'cabbage',n:'양배추',lv:6,cost:40,t:52,p:110,xp:13,se:2},
  {id:'pepper',n:'고추',lv:8,cost:65,t:68,p:185,xp:20,se:1},
  {id:'blueberry',n:'블루베리',lv:10,cost:100,t:84,p:285,xp:28,se:1},
  {id:'eggplant',n:'가지',lv:12,cost:150,t:100,p:420,xp:38,se:1},
  {id:'rice',n:'벼',lv:14,cost:200,t:116,p:590,xp:48,se:2},
  {id:'lavender',n:'라벤더',lv:15,cost:230,t:124,p:680,xp:54,se:0},
  {id:'ginseng',n:'인삼',lv:18,cost:320,t:150,p:1000,xp:72,se:3},
  {id:'coffee',n:'커피콩',lv:20,cost:400,t:170,p:1300,xp:88,se:3},
  {id:'rose',n:'무지개 장미',lv:23,cost:520,t:190,p:1750,xp:110,se:0},
  {id:'goldmelon',n:'황금 수박',lv:26,cost:700,t:220,p:2400,xp:140,se:1}];

/* ---------- 물고기 ---------- spot: pond | river, r: 0 잡동사니 1 흔함 2 보통 3 희귀 4 전설, se: 계절(null 상시), tm: day|night|null, rain: 비 오면 잘 잡힘 */
const FISH=[
  {id:'crucian',n:'붕어',spot:'pond',r:1,p:18,se:null,tm:null,d:'연못의 터줏대감. 구우면 고소해요.'},
  {id:'loach',n:'미꾸라지',spot:'pond',r:1,p:22,se:1,tm:null,rain:1,d:'비 오는 여름날 진흙 속에서 꿈틀꿈틀.'},
  {id:'carp',n:'잉어',spot:'pond',r:2,p:60,se:null,tm:'day',d:'힘이 세서 손맛이 좋아요.'},
  {id:'catfish',n:'메기',spot:'pond',r:2,p:75,se:null,tm:'night',d:'밤이 되면 수염을 흔들며 나와요.'},
  {id:'goldfish',n:'금붕어',spot:'pond',r:3,p:160,se:null,tm:null,d:'누가 연못에 놓아줬을까요?'},
  {id:'koi',n:'비단잉어',spot:'pond',r:3,p:220,se:0,tm:null,d:'봄볕에 비늘이 무지갯빛으로 반짝여요.'},
  {id:'turtle',n:'남생이',spot:'pond',r:4,p:520,se:1,tm:'day',d:'백 년을 산다는 연못의 주인.'},
  {id:'boot',n:'낡은 장화',spot:'pond',r:0,p:2,se:null,tm:null,d:'누가 연못에 장화를 버렸담!'},
  {id:'trout',n:'송어',spot:'river',r:1,p:40,se:null,tm:null,d:'차가운 강물을 좋아하는 물고기.'},
  {id:'crab',n:'민물게',spot:'river',r:1,p:35,se:2,tm:null,d:'옆으로 걷는 강가의 장난꾸러기.'},
  {id:'sweetfish',n:'은어',spot:'river',r:2,p:90,se:1,tm:'day',d:'수박 향이 난다는 여름 강의 별미.'},
  {id:'icefish',n:'빙어',spot:'river',r:2,p:85,se:3,tm:null,d:'얼음 아래에서도 씩씩해요.'},
  {id:'salmon',n:'연어',spot:'river',r:2,p:110,se:2,tm:null,d:'가을이면 고향 강으로 돌아와요.'},
  {id:'eel',n:'뱀장어',spot:'river',r:3,p:240,se:null,tm:'night',d:'미끌미끌, 밤의 강을 누벼요.'},
  {id:'mandarin',n:'쏘가리',spot:'river',r:3,p:280,se:null,tm:null,rain:1,d:'강의 호랑이라 불리는 멋쟁이.'},
  {id:'sturgeon',n:'철갑상어',spot:'river',r:4,p:900,se:3,tm:null,d:'갑옷을 입은 강의 전설.'},
  {id:'bottle',n:'병 속의 편지',spot:'river',r:3,p:0,se:null,tm:null,d:'누군가 강물에 띄워 보낸 편지.'}];
const FB=Object.fromEntries(FISH.map(f=>[f.id,f]));
const ROD=[{n:'대나무 낚싯대',c:0,z:1},{n:'튼튼한 낚싯대',c:600,z:1.15,lv:7},{n:'은빛 낚싯대',c:2500,z:1.3,lv:11},{n:'황금 낚싯대',c:8000,z:1.45,lv:16},{n:'무지개 낚싯대',c:22000,z:1.6,lv:22}];

/* ---------- 가공 ---------- */
const MACHS=[
  {id:'quern',n:'맷돌',ic:'cog',lv:4,c:0,d:'곡식을 곱게 갈아요'},
  {id:'juicer',n:'주스 믹서',ic:'cup-soda',lv:4,c:300,d:'신선한 과일 주스'},
  {id:'oven',n:'빵 오븐',ic:'croissant',lv:5,c:600,d:'갓 구운 빵과 파이'},
  {id:'jam',n:'잼 냄비',ic:'cooking-pot',lv:7,c:1200,d:'달콤하게 졸인 잼'},
  {id:'pickle',n:'절임 항아리',ic:'amphora',lv:9,c:1800,d:'새콤한 절임과 김치'},
  {id:'grill',n:'생선 그릴',ic:'flame',lv:10,c:2400,d:'잡은 물고기 요리'},
  {id:'tea',n:'찻주전자',ic:'coffee',lv:15,c:4500,d:'향긋한 차와 커피'},
  {id:'florist',n:'꽃꽂이대',ic:'flower-2',lv:16,c:6000,d:'선물용 꽃다발'}];
/* sh: 아이콘 모양 (bag bottle cup jar bread pie cake bouquet bowl plate) · c1 주색 · c2 보조색 */
const GOODS=[
  {id:'flour',n:'밀가루',m:'quern',in:{wheat:3},t:30,sh:'bag',c1:'#F7EEDC',c2:'#E8C27A'},
  {id:'cornmeal',n:'옥수수가루',m:'quern',in:{corn:2},t:40,sh:'bag',c1:'#FFE9A8',c2:'#F2B630'},
  {id:'ricepowder',n:'쌀가루',m:'quern',in:{rice:2},t:90,sh:'bag',c1:'#FFFFFF',c2:'#C9D6E8'},
  {id:'carrotjuice',n:'당근 주스',m:'juicer',in:{carrot:3},t:30,sh:'bottle',c1:'#FF9A4A',c2:'#7BD389'},
  {id:'tomatojuice',n:'토마토 주스',m:'juicer',in:{tomato:3},t:40,sh:'bottle',c1:'#FF5A5A',c2:'#7BD389'},
  {id:'smoothie',n:'딸기 스무디',m:'juicer',in:{berry:2},t:60,sh:'cup',c1:'#FF8FB0',c2:'#FFFFFF'},
  {id:'grapejuice',n:'포도 주스',m:'juicer',in:{grape:2},t:90,sh:'bottle',c1:'#9B6BE0',c2:'#7BD389'},
  {id:'blueshake',n:'블루베리 셰이크',m:'juicer',in:{blueberry:2},t:110,sh:'cup',c1:'#7A86E8',c2:'#FFFFFF'},
  {id:'pinejuice',n:'파인애플 주스',m:'juicer',in:{pineapple:2},t:120,sh:'bottle',c1:'#FFC93C',c2:'#7BD389'},
  {id:'bread',n:'식빵',m:'oven',in:{flour:2},t:60,sh:'bread',c1:'#E8B26A',c2:'#FFF1D6'},
  {id:'potatobread',n:'감자빵',m:'oven',in:{potato:3,flour:1},t:80,sh:'bread',c1:'#C99A66',c2:'#F5E3C8'},
  {id:'cornbread',n:'옥수수빵',m:'oven',in:{cornmeal:1,flour:1},t:90,sh:'bread',c1:'#F5C84A',c2:'#FFF1C2'},
  {id:'pumpkinpie',n:'호박 파이',m:'oven',in:{pumpkin:2,flour:1},t:120,sh:'pie',c1:'#FF9F43',c2:'#E8B26A'},
  {id:'berrycake',n:'딸기 케이크',m:'oven',in:{berry:3,flour:2},t:150,sh:'cake',c1:'#FFFFFF',c2:'#FF5A7A'},
  {id:'ricecake',n:'무지개떡',m:'oven',in:{ricepowder:2,berry:2},t:180,sh:'cake',c1:'#FFD6E6',c2:'#B7E4A8'},
  {id:'berryjam',n:'딸기잼',m:'jam',in:{berry:3},t:90,sh:'jar',c1:'#E8384F',c2:'#FFFFFF'},
  {id:'grapejam',n:'포도잼',m:'jam',in:{grape:3},t:120,sh:'jar',c1:'#7B4FC0',c2:'#FFFFFF'},
  {id:'bluejam',n:'블루베리잼',m:'jam',in:{blueberry:3},t:150,sh:'jar',c1:'#4A5FC0',c2:'#FFFFFF'},
  {id:'starjam',n:'별사과잼',m:'jam',in:{starfruit:2},t:180,sh:'jar',c1:'#FFD84D',c2:'#FFFFFF'},
  {id:'tomatopickle',n:'토마토 절임',m:'pickle',in:{tomato:4},t:90,sh:'jar',c1:'#FF6B6B',c2:'#7BD389'},
  {id:'kimchi',n:'양배추 김치',m:'pickle',in:{cabbage:2,pepper:1},t:180,sh:'bowl',c1:'#E8534A',c2:'#FFF3DC'},
  {id:'pepperpickle',n:'고추 장아찌',m:'pickle',in:{pepper:3},t:150,sh:'jar',c1:'#C0392B',c2:'#7BD389'},
  {id:'eggplantdish',n:'가지 무침',m:'pickle',in:{eggplant:2,pepper:1},t:160,sh:'bowl',c1:'#7A4FA0',c2:'#FFF3DC'},
  {id:'grilledfish',n:'붕어구이',m:'grill',in:{crucian:2},t:60,sh:'plate',c1:'#C98E58',c2:'#FFFFFF'},
  {id:'trouttoast',n:'송어 감자구이',m:'grill',in:{trout:1,potato:2},t:90,sh:'plate',c1:'#F2A0A0',c2:'#FFFFFF'},
  {id:'spicystew',n:'얼큰 매운탕',m:'grill',in:{catfish:1,pepper:2},t:140,sh:'bowl',c1:'#E8534A',c2:'#FFF3DC'},
  {id:'salmonsteak',n:'연어 스테이크',m:'grill',in:{salmon:1,cabbage:1},t:150,sh:'plate',c1:'#FF9A7A',c2:'#FFFFFF'},
  {id:'eelrice',n:'장어 덮밥',m:'grill',in:{eel:1,rice:2},t:200,sh:'bowl',c1:'#8A5A3A',c2:'#FFFFFF'},
  {id:'lavtea',n:'라벤더 차',m:'tea',in:{lavender:2},t:120,sh:'cup',c1:'#B7A8FF',c2:'#FFFFFF'},
  {id:'ginsengtea',n:'인삼차',m:'tea',in:{ginseng:2},t:200,sh:'cup',c1:'#D9A15F',c2:'#FFFFFF'},
  {id:'coffeecup',n:'따뜻한 커피',m:'tea',in:{coffee:2},t:160,sh:'cup',c1:'#6B4527',c2:'#FFFFFF'},
  {id:'sunbouquet',n:'해바라기 꽃다발',m:'florist',in:{sunflower:3},t:120,sh:'bouquet',c1:'#FFD84D',c2:'#7BD389'},
  {id:'lavbag',n:'라벤더 향주머니',m:'florist',in:{lavender:3},t:150,sh:'bag',c1:'#C9B8FF',c2:'#8A6AD0'},
  {id:'rosebouquet',n:'무지개 꽃다발',m:'florist',in:{rose:3},t:240,sh:'bouquet',c1:'#FF6B8B',c2:'#7BD389'}];
/* 재료 없는 0 개수 정리 */
GOODS.forEach(g=>{for(const k in g.in)if(!g.in[k])delete g.in[k]});
const GB=Object.fromEntries(GOODS.map(g=>[g.id,g]));

/* ---------- 신규 건물 (NB 자리) ---------- reg: main | east | south */
const NB2={
  workshop:{x:20.6,y:21.4,r:2,reg:'main'},
  house4:{x:7.4,y:22.6,r:1.8,reg:'main'},
  dock:{x:14.2,y:24.4,r:1.4,reg:'main'},
  house5:{x:46.8,y:16.6,r:1.8,reg:'east'},
  house6:{x:30.8,y:30.9,r:1.8,reg:'south'},
  house7:{x:47.4,y:30.4,r:1.8,reg:'south'},
  balloon:{x:40.2,y:21.2,r:2,reg:'main'}};
const BUILDS2=[
  {id:'workshop',n:'말랑 공방',d:'작물을 가공품으로 만들어요 · 주문 게시판',lv:4,cost:250,work:22,site:'workshop'},
  {id:'house4',n:'덕배 할아버지네 오두막',d:'낚시꾼 덕배 할아버지가 이사 와요 · 연못 낚시',lv:6,cost:500,work:26,site:'house4'},
  {id:'dock',n:'강변 낚시터',d:'강에서 새 물고기를 낚아요',lv:8,cost:1100,work:30,site:'dock',req:'house4'},
  {id:'house5',n:'하늘 화실',d:'화가 하늘 씨가 이사 와요',lv:9,cost:1800,work:36,site:'house5',req:'east'},
  {id:'house6',n:'은비 약초방',d:'약초사 은비 선생님이 이사 와요',lv:13,cost:4000,work:48,site:'house6',req:'south'},
  {id:'house7',n:'카페 루이',d:'카페 주인 루이가 가게를 열어요',lv:17,cost:6500,work:56,site:'house7',req:'south'},
  {id:'balloon',n:'하늘 우편 열기구장',d:'자리 비움 보상 최대 24시간 · 매일 하늘 배달 선물',lv:24,cost:20000,work:80,site:'balloon'}];
const HOUSE_RES={house4:'fisher',house5:'painter',house6:'herb',house7:'cafe'};

/* ---------- 신규 주민 ---------- style: fisher | beret | long | barista */
const RES2={
  fisher:{n:'덕배 할아버지',house:'house4',skin:'#F2CFA8',hair:'#D8DCE4',shirt:'#5E8BA8',pants:'#4A5A3A',style:'fisher',
    give:[['crucian',2,'오늘 저녁엔 붕어찜이 당기는구먼'],['potato',4,'감자 넣고 매운탕 끓일 참이야'],['carp',1,'손자 녀석한테 잉어 보여 주고 싶구먼'],['grilledfish',1,'구이 하나면 막걸리 한 잔이 절로…']],
    help:[['그물이 다 엉켜 버렸어','x'],['배에 물이 새는구먼','n'],['미끼통을 강가에 두고 왔어','w']]},
  painter:{n:'하늘 씨',house:'house5',skin:'#FFE3CC',hair:'#E87A5A',shirt:'#FFE9A8',pants:'#5A7FD0',style:'beret',
    give:[['sunflower',3,'해바라기 정물화를 그릴 거예요!'],['grape',2,'보라색 물감이 똑 떨어졌어요'],['blueberry',3,'파란색을 내려면 블루베리가 최고죠'],['sunbouquet',1,'꽃다발을 그리고 싶어요']],
    help:[['캔버스를 언덕 위로 옮겨 주세요','x'],['붓을 강가에서 씻어 와 주세요','g'],['전시회 초대장을 돌려 주세요','r']]},
  herb:{n:'은비 선생님',house:'house6',skin:'#FBE0C8',hair:'#3A5A40',shirt:'#E8F5E0',pants:'#6A8A5A',style:'long',
    give:[['lavender',2,'수면 차를 만들 라벤더가 필요해요'],['ginseng',1,'마을 어르신들 보약을 지어야 해요'],['cabbage',2,'양배추즙은 속을 편하게 해 줘요'],['lavtea',1,'라벤더 차가 다 떨어졌어요']],
    help:[['약초를 말릴 볕 좋은 자리를 찾아 주세요','o'],['약재 상자를 옮겨 주세요','h'],['아픈 다람쥐를 돌봐 주세요','t']]},
  cafe:{n:'루이',house:'house7',skin:'#F0CBA8',hair:'#4A3424',shirt:'#3E4A5A',pants:'#2B2B3A',style:'barista',
    give:[['coffee',2,'오늘의 원두가 바닥났어요'],['berrycake',1,'케이크 진열장이 텅 비었어요'],['coffeecup',1,'시음용 커피가 필요해요'],['blueshake',1,'여름 신메뉴 테스트!']],
    help:[['원두 자루를 창고에서 옮겨 주세요','h'],['에스프레소 머신이 삐걱대요','n'],['테라스 테이블을 닦아 주세요','m']]}};
const RLINE2={
  fisher:[['물고기는 서두르면 도망가는 법이여.','젊었을 적엔 바다에서 고래도 봤지.'],['자네 낚시 실력이 꽤 늘었구먼.','옛 우편부장이랑은 낚시 친구였다네.'],['자네 덕에 이 늙은이가 외롭지 않구먼.','내 비밀 낚시 자리를 알려 줄까? 허허.']],
  painter:[['이 마을은 색이 참 예뻐요!','로봇들이 모델을 서 주면 좋겠어요.'],['오늘 노을 색 봤어요? 주황이랑 분홍 사이!','우편부장님 농장을 그리고 있어요.'],['제 그림이 서울 전시회에 걸린대요!','우편부장님은 제 그림의 주인공이에요.']],
  herb:[['풀 한 포기에도 이름이 있답니다.','밤 산책엔 라벤더 향이 좋아요.'],['로봇들도 가끔 쉬어야 해요. 기름칠도요.','인삼은 겨울을 견뎌야 약이 된답니다.'],['우편부장님 덕분에 약초방이 바빠졌어요.','이 마을에 온 건 제 인생 최고의 선택이에요.']],
  cafe:[['어서 오세요, 카페 루이입니다!','커피는 기다림의 맛이죠.'],['보람 씨 빵이랑 우리 커피, 환상의 조합이에요.','라떼 아트로 모비 얼굴 그려 드릴까요?'],['우편부장님 자리는 늘 창가로 비워 둬요.','이 카페는 마을 사랑방이 됐어요.']]};

/* ---------- 신규 꾸미기 ---------- src: shop(기본) | fest | gift */
const DECO2=[
  {id:'fence',n:'나무 울타리',lv:2,c:50,b:1},{id:'well',n:'돌 우물',lv:4,c:300,b:5},{id:'cart',n:'꽃 수레',lv:5,c:340,b:5},
  {id:'windchime',n:'풍경',lv:6,c:220,b:3},{id:'swing',n:'나무 그네',lv:7,c:600,b:7},{id:'campfire',n:'모닥불',lv:8,c:500,b:6},
  {id:'pinwheel',n:'바람개비',lv:9,c:260,b:3},{id:'gnome',n:'정원 요정',lv:10,c:700,b:7},{id:'birdbath',n:'새 물놀이대',lv:11,c:800,b:8},
  {id:'telescope',n:'별 망원경',lv:14,c:1800,b:12},{id:'gazebo',n:'하얀 정자',lv:16,c:3200,b:18},{id:'mailtower',n:'편지 탑',lv:19,c:4200,b:22},
  {id:'rainbowarch',n:'무지개 아치',lv:22,c:6000,b:28},{id:'mirstatue',n:'미르 은빛 동상',lv:25,c:9000,b:35},
  {id:'sakura',n:'벚꽃 나무',src:'fest',b:20,se:0},{id:'firelantern',n:'불꽃 등불',src:'fest',b:20,se:1},{id:'scareking',n:'허수아비 왕',src:'fest',b:20,se:2},{id:'snowman',n:'눈사람',src:'fest',b:20,se:3},
  {id:'boat',n:'작은 나룻배',src:'gift',b:15,who:'fisher'},{id:'easel',n:'하늘의 이젤',src:'gift',b:15,who:'painter'},{id:'herbpot',n:'약초 화분',src:'gift',b:15,who:'herb'},{id:'cafetable',n:'카페 테이블',src:'gift',b:15,who:'cafe'}];
