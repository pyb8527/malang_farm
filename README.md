# 말랑 우편부 농장

로봇 우편부 친구들과 함께 농장을 가꾸고, 마을 사람들의 편지를 배달하는 아늑한 농장 게임입니다.
PC(Windows · Steam)와 안드로이드 폰에서 같은 게임이 돌아갑니다.

## 바로 해 보기
`www/index.html`을 브라우저로 열면 바로 플레이할 수 있어요. 글꼴 때문에 간단한 로컬 서버로 여는 편이 좋아요.

```
cd www && python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

## 게임 내용
- **농사**: 작물 10종(당근부터 별사과까지). 심고, 물 주고, 수확하고, 출하 상자로 팔아요.
- **로봇**: 캡슐 뽑기, 레벨업, 각성(별), 스탯 분배, 장비 3칸 장착, 업무 배정을 할 수 있어요. 로봇을 쓰다듬으면 친밀도가 올라요.
- **장비**: 장비 뽑기, 강화(+단계), 잠금, 분해가 있어요.
- **월드**: 처음 농장에서 시작해 **동쪽 언덕**과 **남쪽 숲**을 개척하면 안개가 걷히고 맵이 넓어져요.
- **건설**: 21개 건물(풍차, 유리 온실, 로봇 정비소, 분수 광장, 양봉장, 우체국 별관, 시계탑 등)이 있고, 건물마다 고유 효과가 있어요.
- **시설 강화**: 6개 시설을 Lv 30까지 강화할 수 있어요. 강화 한도는 농장 레벨 2마다 1씩 늘어나요.
- **목표 · 일일 미션**: 목표가 끝없이 이어지고, 매일 미션 3개와 완료 보너스가 있어요. 성장 로드맵도 볼 수 있어요.
- **스토리**: 10장 분량의 이야기가 대화창으로 나오고, 언제든 다시 볼 수 있어요.
- **꾸미기**: 장식 13종을 사서 농장 어디에나 자유롭게 놓고 옮길 수 있어요. 아름다움 점수만큼 판매가가 올라요.
- **마을**: 주민의 사연을 해결하고, 주민과 대화하면 호감도에 따라 대사가 바뀌어요.
- 업적, 자리 비움 보상(최대 8시간, 시계탑을 지으면 12시간), 낮과 밤, 비 오는 날이 있어요.

## 빌드
### 소스 → 게임 파일
게임 원본은 `tools/original-2d.html`입니다. 패치 스크립트가 원본을 고쳐서 `www/index.html`을 만들어요.
```
cd tools && ./build.sh      # "build ok"가 나오면 성공
```
| 파일 | 내용 |
|---|---|
| `patch1.py` | 로봇, 장비, 뽑기, 스탯 시스템 |
| `patch2.py` + `theme.css` `ui.js` `inv.js` `sys.js` `icons.js` | UI 디자인 시스템, 화면, 인벤토리, 업적, 설정 |
| `patch3.py` | 월드 그래픽(바닥, 나무, 연못, 조명) |
| `patch4.py` + `content.js` | 월드 확장, 건물, 시설, 목표, 스토리, 꾸미기, 아이콘 채우기 |
| `patch5.py` + `art.js` | 건물 아트 v2 |
| `patch6.py` + `map.js` | 맵 v3 (숲 경계, 시냇물, 도로망) |
| `patch7.py` + `skin.css` | UI 스킨 v3 "우편 스토리북" — 외곽선 스티커 HUD, 젤리 버튼, 나무 핫바, 아이콘 메뉴, 아바타 로봇 목록, 에어메일 목표 카드/대화창, 토스트·배너 겹침 해결 |

### PC (Windows / Steam)
```
npm ci
npm start            # 실행해 보기
npm run dist:win     # dist/ 에 설치 파일(.exe)과 zip 생성
```
Steam에 올릴 때는 `steam_appid.txt`를 실제 App ID로 바꿔 주세요. 지금은 테스트용 480이 들어 있어요.

### 안드로이드 APK
Android Studio(또는 Android SDK + JDK 17)가 필요해요.
```
npm ci
npm run android:apk  # android/app/build/outputs/apk/debug/app-debug.apk
```
Play 스토어에 올릴 때는 `npm run android:release`로 서명한 AAB 파일을 만들어요.

### 자동 빌드 (GitHub Actions)
이 폴더를 GitHub 저장소에 올리면 `.github/workflows/build.yml`이 자동으로 실행돼요.
**Actions 탭 → 실행 결과 → Artifacts**에서 Windows 설치 파일과 APK를 받을 수 있어요.

## 라이선스
- 글꼴: Pretendard, 주아체 — SIL Open Font License 1.1
- 아이콘: Lucide — ISC License
