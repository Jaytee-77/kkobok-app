# 꼬복이 운세

매일 아침 등껍질 속 운세를 들고 오는 거북이 꼬복이. 가입이 없고 서버도 필요 없는 사주·운세 앱입니다.

- 생일·이름·저장한 사람은 **폰에만** 저장돼요 (iOS Keychain / Android Keystore 기반 SecureStore).
- 운세 계산, 알림 예약, 위젯 갱신은 모두 폰에서 처리해요.
- 수익원은 AdMob 광고와 CPS(쿠팡 파트너스, 애드픽 쇼핑메이트)예요. CPS 상품은 GitHub Actions가 매일 만드는 정적 JSON으로 받아요.

## 바로 시작하기

```bash
npm install
npm test            # 사주·운세 엔진 테스트
npm run typecheck
npm run lint
npx expo start      # Expo Go 또는 웹에서 화면 확인
```

Expo Go와 웹에서는 **광고, 위젯, Firebase 통계가 꺼진 상태**로 돌아가요. 광고 자리에는 점선 상자가 나오고, 보상형 광고는 바로 보상을 줘요. 이 기능들까지 확인하려면 개발 빌드를 만들어야 해요.

```bash
npx expo run:android            # 로컬에 Android SDK가 있을 때
# 또는
npm i -g eas-cli && eas build --profile development --platform android
```

## 출시 전에 채워야 할 것

| 항목 | 위치 | 지금 상태 |
| --- | --- | --- |
| AdMob ID (앱·배너·보상형) | `admob.json` | `null` → 테스트 광고 |
| Firebase 설정 파일 | 프로젝트 루트에 `google-services.json`, `GoogleService-Info.plist` | 없음 → 통계 꺼짐 (파일을 넣으면 자동으로 켜짐) |
| 피드 주소 | `src/config.ts` › `FEED_URL` | `https://kkobok-feed.pages.dev/feed.json` |
| 스토어 링크 | `src/config.ts` › `PLAY_STORE_URL`, `APP_STORE_URL` | 패키지명 기준 / 빈 자리 |
| 문의 메일 | `src/config.ts` › `CONTACT_EMAIL` | `[문의 이메일]` |
| 개인정보처리방침·이용약관 | `src/app/settings/privacy.tsx`, `terms.tsx` | 초안, `[대괄호]` 부분 채우기 + 전문가 검토 |
| 패키지명 | `app.config.ts` › `com.kkobok.fortune` | 원하는 이름으로 바꾸기 |

Firebase 설정 파일은 `.gitignore`에 들어 있어요. EAS 빌드에서는 [파일 환경변수](https://docs.expo.dev/eas/environment-variables/)로 넣어 주세요. `firebase.json`에서 광고 ID(adid)와 SSAID 수집은 꺼 두었어요.

## 광고 (AdMob)

| 빌드 | 광고 |
| --- | --- |
| Actions APK, `development`, `preview`, `closed-test` | 항상 테스트 광고 |
| `production` | 실제 광고 (`admob.json`이 비었거나 틀리면 빌드가 멈춰요) |

- 비공개 테스트에는 `eas build --profile closed-test`를 쓰고, 정식 출시 때 `production`으로 **새로 빌드**해서 올려요. 테스트 빌드를 그대로 프로덕션으로 승격하면 수익이 생기지 않아요.
- 애드몹 › 개인 정보 보호 및 메시지에서 유럽 규정(GDPR) 메시지를 게시해 두세요. 메시지가 없으면 동의 확인이 실패해 광고가 나오지 않을 수 있어요.
- `feed.yml`이 `app-ads.txt`를 피드 사이트에 함께 올려요. Play Console의 개발자 웹사이트를 피드 사이트 주소로 적어야 확인돼요.
- 내 폰에서 실제 광고를 직접 누르지 마세요. 무효 트래픽으로 계정이 제한될 수 있어요.

## CPS 피드와 정산 리포트 (GitHub Actions)

API 키는 **앱에 넣지 않고** 저장소 비밀 변수에만 둬요. Settings › Secrets and variables › Actions에 아래를 등록하세요.

| 이름 | 용도 |
| --- | --- |
| `COUPANG_ACCESS_KEY`, `COUPANG_SECRET_KEY` | 쿠팡 파트너스 Open API |
| `ADPICK_AFFID` | 애드픽 회원 코드 (쇼핑 피드) |
| `ADPICK_FEED_URL` (선택) | 애드픽 피드 주소를 바꿀 때 |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | 피드를 Cloudflare Pages(`kkobok-feed` 프로젝트)에 올릴 때 |

- `.github/workflows/feed.yml`: 매일 05:07(KST)에 행운색별 상품을 모아 `feed/feed.json`을 만들고 Cloudflare Pages에 올려요. 검색어는 `scripts/actions/keywords.mjs`에서 바꿔요.
- `.github/workflows/coupang-report.yml`: 매일 16:17에 최근 7일의 클릭·주문·취소·수익을 받아 워크플로 아티팩트로 90일 보관해요. 저장소에는 커밋하지 않아요. 앱 통계의 `shop_card_click`(위치별)과 비교해 정산을 확인하는 용도예요.
- 애드픽 피드의 응답 필드 이름은 애드픽 가이드와 한 번 맞춰 보세요. `build-feed.mjs`가 흔한 이름은 모두 받아 주지만 실제 응답으로 확인이 필요해요.
- 피드 형식 예시: `feed/feed.sample.json`

## 구조

```
src/
  app/                 화면 (expo-router)
    (tabs)/            오늘 · 내 사주 · 사람들 · 설정
    settings/          사주 계산 방식, 꾸미기, 데이터 옮기기, 지우기, 광고, 약관, 문의
    onboarding.tsx     첫 등록 / 내 정보 수정
    today.tsx          운세 자세히 (영역·시간대·행운·행운템·깊은 조언·한 줄 기록)
    level-up.tsx       성장 축하 모달
    share.tsx          공유 카드 (QR 초대 링크 포함)
    invite.tsx         친구 초대
    year-fortune.tsx   신년운세 (12달 흐름, 상·하반기)
    month-fortune.tsx  월운세 (좋은 날, 주별 흐름)
    calendar.tsx       월간 운세 달력 (Lv.4)
    person-edit.tsx    사람 추가·수정, 궁합
  components/          Kkobok(캐릭터 SVG), ui, 광고 배너, 행운템 카드, 생일 입력 폼
  content/             운세 문장, 일간 풀이, 용어 사전
  lib/
    saju.ts            사주 계산 (manseryeok, KASI 기준, 진태양시 보정)
    fortune.ts         오늘의 운세 엔진 (십성 + 육합·육충 + 결정적 노이즈)
    period.ts          신년·월 운세 계산 (문장은 content/periodTexts.ts)
    growth.ts          꼬복이 10단계 성장과 해금
    notifications.ts   로컬 알림 30일치 미리 예약
    storage.ts         SecureStore / AsyncStorage
    analytics.ts       익명 통계 (구간값만, 끄기 가능)
    backup.ts          QR·파일 데이터 옮기기
  widgets/             Android 홈 위젯
scripts/actions/       피드·정산 리포트 스크립트
tests/                 엔진 테스트
```

## 알아 둘 한계

- **알림 시각**: Android는 정확한 알람 권한을 쓰지 않아 몇 분 늦게 올 수 있어요. iOS는 예약 알림이 최대 64개라 30일치(하루 최대 2개)만 예약하고, 앱을 열 때마다 다시 채워요. 마지막 예약일 저녁에는 "꼬복이가 기다려요" 알림이 가요.
- **위젯**: Android만 지원해요(iOS는 다음 단계). 서버가 없어서 위젯은 앱을 연 시점의 상태를 보여 줘요. 등껍질을 연 뒤에는 다음에 앱을 열 때까지 그 내용이 남아요.
- **데이터 옮기기 파일**은 암호화되지 않은 JSON이에요. 화면에서도 안전한 곳에 보관하라고 안내해요.
- **초대 확인**: Android는 설치 리퍼러로 자동 확인, iOS는 첫 화면에서 코드를 입력해요. 서버가 없어 설치 여부를 검증할 수 없으므로 보내는 사람의 보상은 공유 횟수 기준이에요.
- 운세 문장은 십성별 템플릿이라 같은 십성이 돌아오는 날은 비슷한 문장이 나올 수 있어요. `src/content/texts.ts`에 문장을 늘리면 다양해져요.
