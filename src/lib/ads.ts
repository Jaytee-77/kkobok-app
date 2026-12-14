import { Platform } from 'react-native';
import { ADMOB_UNITS } from '@/config';

// react-native-google-mobile-ads 는 개발 빌드(네이티브)에서만 동작합니다.
// Expo Go·웹에서는 광고 자리만 보여 주고, 보상형 광고는 바로 보상을 줍니다(개발 편의).
let gma: any | null | undefined;
export function adsModule() {
  if (gma !== undefined) return gma;
  if (Platform.OS === 'web') return (gma = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    gma = require('react-native-google-mobile-ads');
  } catch {
    gma = null;
  }
  return gma;
}

export function bannerUnitId(): string | null {
  const m = adsModule();
  if (!m) return null;
  const real = Platform.OS === 'ios' ? ADMOB_UNITS.bannerIos : ADMOB_UNITS.bannerAndroid;
  return real ?? m.TestIds.ADAPTIVE_BANNER ?? m.TestIds.BANNER;
}

function rewardedUnitId(): string | null {
  const m = adsModule();
  if (!m) return null;
  const real = Platform.OS === 'ios' ? ADMOB_UNITS.rewardedIos : ADMOB_UNITS.rewardedAndroid;
  return real ?? m.TestIds.REWARDED;
}

/** 앱 시작 시: 광고 동의(UMP) 확인 후 SDK 초기화 */
export async function initAds() {
  const m = adsModule();
  if (!m) return;
  try {
    await m.AdsConsent.requestInfoUpdate();
    await m.AdsConsent.loadAndShowConsentFormIfRequired();
  } catch {}
  try {
    await m.default().initialize();
  } catch {}
}

/** 설정 › 광고 설정 › 광고 동의 다시 선택하기 */
export async function showAdPrivacyOptions(): Promise<boolean> {
  const m = adsModule();
  if (!m) return false;
  try {
    await m.AdsConsent.requestInfoUpdate();
    await m.AdsConsent.showPrivacyOptionsForm();
    return true;
  } catch {
    return false;
  }
}

/** 보상형 광고를 보여 주고, 끝까지 보면 true */
export function showRewarded(): Promise<boolean> {
  const m = adsModule();
  const unit = rewardedUnitId();
  if (!m || !unit) return Promise.resolve(true);
  return new Promise((resolve) => {
    let earned = false;
    const ad = m.RewardedAd.createForAdRequest(unit);
    const subs = [
      ad.addAdEventListener(m.RewardedAdEventType.LOADED, () => ad.show()),
      ad.addAdEventListener(m.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      }),
      ad.addAdEventListener(m.AdEventType.CLOSED, () => {
        subs.forEach((u: () => void) => u());
        resolve(earned);
      }),
      ad.addAdEventListener(m.AdEventType.ERROR, () => {
        subs.forEach((u: () => void) => u());
        resolve(false);
      }),
    ];
    ad.load();
  });
}
