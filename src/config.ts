// 출시 전에 바꿔야 하는 값들을 한곳에 모았습니다.

/** 정적 피드(상품·문구) 주소. Cloudflare Pages 등에 public/feed.json 을 올린 주소로 바꾸세요. */
export const FEED_URL = 'https://kkobok-feed.pages.dev/feed.json';

/** 스토어 링크 (공유 카드·초대 링크에 사용) */
export const ANDROID_PACKAGE = 'com.kkobok.fortune';
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
export const APP_STORE_URL = 'https://apps.apple.com/app/id0000000000'; // [iOS 출시 후 입력]

/** 문의 메일 */
export const CONTACT_EMAIL = '[문의 이메일]';

/** 애드몹 광고 단위 ID. null 이면 Google 공식 테스트 ID를 씁니다. */
export const ADMOB_UNITS = {
  bannerAndroid: null as string | null,
  bannerIos: null as string | null,
  rewardedAndroid: null as string | null,
  rewardedIos: null as string | null,
};

/** 쇼핑 카드 대가성 문구 (카드마다 바로 옆에 표시) */
export const DISCLOSURE = {
  coupang: '이 영역은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
  adpick: '이 영역은 제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다.',
};
