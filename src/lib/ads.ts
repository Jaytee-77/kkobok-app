import Constants from 'expo-constants';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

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

/** 실제 광고 단위 ID. 테스트 빌드에서는 null (app.config.ts 의 ADS_LIVE 참고) */
function liveUnit(kind: 'banner' | 'rewarded'): string | null {
  const units = Constants.expoConfig?.extra?.adUnits;
  // Expo 설정을 거치면 null이 {}로 바뀔 수 있어 문자열인지 확인해요.
  const id = units?.[Platform.OS === 'ios' ? 'ios' : 'android']?.[kind];
  return typeof id === 'string' ? id : null;
}

export function bannerUnitId(): string | null {
  const m = adsModule();
  if (!m) return null;
  return liveUnit('banner') ?? m.TestIds.ADAPTIVE_BANNER;
}

function rewardedUnitId(): string | null {
  const m = adsModule();
  if (!m) return null;
  return liveUnit('rewarded') ?? m.TestIds.REWARDED;
}

// 동의 확인과 SDK 초기화가 끝나야 광고를 요청할 수 있어요.
let ready = false;
let starting: Promise<boolean> | null = null;
const listeners = new Set<() => void>();
function setReady(v: boolean) {
  ready = v;
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useAdsReady() {
  return useSyncExternalStore(subscribe, () => ready);
}

async function start(m: any): Promise<boolean> {
  try {
    // 실패해도(오프라인 등) 지난번에 저장된 동의 상태로 판단해요.
    await m.AdsConsent.gatherConsent().catch((e: unknown) => console.warn('[ads] 동의 확인 실패', e));
    const { canRequestAds } = await m.AdsConsent.getConsentInfo();
    if (!canRequestAds) return false;
    // 도박·성인용 광고가 나오지 않도록 청소년(T) 등급까지만 받아요.
    await m.default().setRequestConfiguration({ maxAdContentRating: m.MaxAdContentRating.T });
    await m.default().initialize();
    return true;
  } catch (e) {
    console.warn('[ads] 초기화 실패', e);
    return false;
  }
}

/** 광고 동의(UMP) 확인 → SDK 초기화. 실패했으면 다음 호출 때 다시 시도해요. */
export function initAds(): Promise<boolean> {
  const m = adsModule();
  if (!m) return Promise.resolve(false);
  if (ready) return Promise.resolve(true);
  starting ??= start(m).then((ok) => {
    starting = null;
    setReady(ok);
    return ok;
  });
  return starting;
}

/** 설정 › 광고 설정 › 광고 동의 다시 선택하기 */
export async function showAdPrivacyOptions(): Promise<boolean> {
  const m = adsModule();
  if (!m) return false;
  try {
    await m.AdsConsent.requestInfoUpdate();
    await m.AdsConsent.showPrivacyOptionsForm();
    const { canRequestAds } = await m.AdsConsent.getConsentInfo();
    if (canRequestAds) await initAds();
    else setReady(false);
    return true;
  } catch {
    return false;
  }
}

/**
 * 보상형 광고를 보여 주고, 끝까지 보면 true.
 * 광고를 불러오지 못하면(재고 없음·동의 안 함·오프라인·8초 초과) 사용자를 막지 않도록 true.
 * 사용자가 중간에 닫으면 false.
 */
export function showRewarded(): Promise<boolean> {
  const m = adsModule();
  const unit = rewardedUnitId();
  if (!m || !unit) return Promise.resolve(true);
  return new Promise((resolve) => {
    let earned = false;
    let shown = false;
    let done = false;
    let subs: (() => void)[] = [];
    const finish = (v: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      subs.forEach((u) => u());
      resolve(v);
    };
    const timer = setTimeout(() => !shown && finish(true), 8000);
    initAds().then((ok) => {
      if (done) return;
      if (!ok) return finish(true);
      const ad = m.RewardedAd.createForAdRequest(unit);
      subs = [
        ad.addAdEventListener(m.RewardedAdEventType.LOADED, () => {
          if (done) return;
          shown = true;
          // 표시 단계에서 실패하면 show()가 거부돼요. 그때도 사용자를 막지 않아요.
          ad.show().catch(() => finish(true));
        }),
        ad.addAdEventListener(m.RewardedAdEventType.EARNED_REWARD, () => {
          earned = true;
        }),
        ad.addAdEventListener(m.AdEventType.CLOSED, () => finish(earned)),
        ad.addAdEventListener(m.AdEventType.ERROR, () => finish(true)),
      ];
      ad.load();
    });
  });
}
