import Constants from 'expo-constants';
import { Platform } from 'react-native';

// 익명 통계(Firebase). 사주 원본·이름·생년월일·사용자 ID는 절대 보내지 않습니다.
// google-services.json 이 없거나(Firebase 미설정) 설정에서 끄면 아무것도 보내지 않습니다.
type FA = { getAnalytics: () => unknown; logEvent: (a: unknown, n: string, p?: object) => Promise<void>; setUserProperty: (a: unknown, n: string, v: string | null) => Promise<void>; setAnalyticsCollectionEnabled: (a: unknown, e: boolean) => Promise<void> };

let mod: FA | null | undefined;
let enabled = true;

function fa(): FA | null {
  if (mod !== undefined) return mod;
  const configured = Boolean(Constants.expoConfig?.extra?.firebaseEnabled);
  if (!configured || Platform.OS === 'web') return (mod = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('@react-native-firebase/analytics') as FA;
  } catch {
    mod = null;
  }
  return mod;
}

export async function setStatsEnabled(on: boolean) {
  enabled = on;
  const m = fa();
  if (!m) return;
  try {
    await m.setAnalyticsCollectionEnabled(m.getAnalytics(), on);
  } catch {}
}

export type EventName =
  | 'shell_open'
  | 'detail_view'
  | 'year_view'
  | 'month_view'
  | 'share_card'
  | 'compat_view'
  | 'person_add'
  | 'invite_install'
  | 'level_up'
  | 'widget_add'
  | 'notification_open'
  | 'shop_card_click'
  | 'reward_ad_unlock';

export async function track(name: EventName, params?: Record<string, string | number>) {
  if (!enabled) return;
  const m = fa();
  if (!m) {
    if (__DEV__) console.log('[stats]', name, params ?? '');
    return;
  }
  try {
    await m.logEvent(m.getAnalytics(), name, params);
  } catch {}
}

/** 사용자 속성: 연령대(10세 단위)·성별·레벨만 */
export async function setUserBuckets(b: { ageBand: string; gender: string; level: number; peopleBand: string }) {
  if (!enabled) return;
  const m = fa();
  if (!m) return;
  try {
    const a = m.getAnalytics();
    await m.setUserProperty(a, 'age_band', b.ageBand);
    await m.setUserProperty(a, 'gender', b.gender);
    await m.setUserProperty(a, 'kkobok_level', String(b.level));
    await m.setUserProperty(a, 'people_band', b.peopleBand);
  } catch {}
}

export function ageBand(age: number) {
  if (age < 14) return 'under14';
  if (age < 20) return '10s';
  if (age >= 60) return '60plus';
  return `${Math.floor(age / 10) * 10}s`;
}

export function peopleBand(n: number) {
  return n === 0 ? '0' : n <= 2 ? '1-2' : n <= 5 ? '3-5' : '6-10';
}
