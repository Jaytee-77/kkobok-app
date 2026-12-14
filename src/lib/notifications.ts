import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { AREA_LABEL } from '@/content/texts';
import { dailyFortune, dateKey } from './fortune';
import { levelFor, LEVELS, UNLOCKS } from './growth';
import type { SajuResult } from './saju';
import type { Settings } from './types';

// 서버 없는 알림: 운세는 사주와 날짜로 미리 계산되므로, 앱을 열 때 앞으로 30일치를
// 맞춤 문구까지 넣어 폰에 예약합니다. iOS는 앱당 예약 알림이 64개까지라 30+30+1개만 씁니다.
const DAYS_AHEAD = 30;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('daily', {
    name: '오늘의 운세',
    importance: 3, // AndroidImportance.DEFAULT
  });
}

export async function notificationPermission(): Promise<'granted' | 'denied' | 'undetermined'> {
  if (Platform.OS === 'web') return 'denied';
  const p = await Notifications.getPermissionsAsync();
  return p.granted ? 'granted' : p.canAskAgain ? 'undetermined' : 'denied';
}

export async function requestNotificationPermission() {
  if (Platform.OS === 'web') return false;
  await ensureChannel();
  const p = await Notifications.requestPermissionsAsync();
  return p.granted;
}

type Ctx = {
  profileId: string;
  saju: SajuResult;
  settings: Settings;
  age: number; // 꼬복이 나이(방문 일수)
  bestMatchName?: string; // 저장한 사람 중 이름 (폰 안에서만 쓰임)
};

type Kind = 'best' | 'caution' | 'lucky' | 'relation' | 'growth';

function morningCopy(ctx: Ctx, date: Date, i: number, prevKind: Kind | null): { title: string; body: string; kind: Kind } {
  const f = dailyFortune(ctx.profileId, ctx.saju, date, ctx.settings.tone);
  // 이번 주(오늘 포함 최근 7일) 중 같은 영역 최고인지
  let weeklyBest = true;
  for (let k = 1; k < 7; k++) {
    const d = new Date(date);
    d.setDate(d.getDate() - k);
    const g = dailyFortune(ctx.profileId, ctx.saju, d, ctx.settings.tone);
    if (g.areas.find((a) => a.area === f.topArea.area)!.score > f.topArea.score) weeklyBest = false;
  }
  const futureAge = ctx.age + i; // 매일 연다고 가정했을 때 나이
  const nextLv = LEVELS.find((l) => l.days === futureAge + 1);
  const caution = f.slots.find((s) => s.level === 'caution');
  const candidates: Kind[] = [];
  if (nextLv && ctx.settings.growthOn) candidates.push('growth');
  if (weeklyBest) candidates.push('best');
  if (caution) candidates.push('caution');
  if (ctx.bestMatchName) candidates.push('relation');
  candidates.push('lucky');
  const kind = candidates.find((c) => c !== prevKind) ?? candidates[0];
  const label = AREA_LABEL[f.topArea.area];
  switch (kind) {
    case 'growth':
      return { kind, title: `꼬복이가 내일 ${nextLv!.days}살이 돼요`, body: `${nextLv!.name}로 자라는 날이에요. 오늘도 들러 주실 거죠?` };
    case 'best':
      return { kind, title: `오늘 ${label}운이 이번 주 최고예요`, body: '몇 점인지 등껍질을 열어 보세요.' };
    case 'caution':
      return { kind, title: '오늘 조심할 시간이 하나 있어요', body: '언제인지 꼬복이가 알려 드릴게요.' };
    case 'relation':
      return { kind, title: '오늘 기운이 잘 맞는 사람이 있어요', body: '저장한 사람 중 누구인지 확인해 보세요.' };
    default:
      return { kind: 'lucky', title: '오늘의 행운색을 골랐어요', body: '나가기 전에 확인해 보세요.' };
  }
}

export async function rescheduleAll(ctx: Ctx) {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await ensureChannel();
  const now = new Date();
  const level = levelFor(ctx.age).level;
  let prev: Kind | null = null;
  let lastDate: Date | null = null;
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (ctx.settings.morningOn) {
      const at = new Date(day);
      at.setHours(ctx.settings.morningHour, ctx.settings.morningMinute, 0, 0);
      if (at > now) {
        const c = morningCopy(ctx, day, i, prev);
        prev = c.kind;
        await Notifications.scheduleNotificationAsync({
          content: { title: c.title, body: c.body, data: { route: '/', date: dateKey(day), kind: c.kind } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'daily' },
        });
        lastDate = at;
      }
    }
    if (ctx.settings.eveningOn && level >= UNLOCKS.eveningPreview) {
      const at = new Date(day);
      at.setHours(21, 0, 0, 0);
      if (at > now) {
        const tomorrow = new Date(day);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const f = dailyFortune(ctx.profileId, ctx.saju, tomorrow, ctx.settings.tone);
        const caution = f.slots.find((s) => s.level === 'caution');
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '내일 미리보기',
            body: caution ? '내일 조심할 시간이 하나 있어요. 언제인지 알려 드릴게요.' : `내일은 ${AREA_LABEL[f.topArea.area]}운이 눈에 띄어요.`,
            data: { route: '/', kind: 'evening' },
          },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'daily' },
        });
      }
    }
  }
  // 예약이 끝나는 날: 오래 안 연 사용자를 위한 복귀 알림
  if (lastDate) {
    const at = new Date(lastDate);
    at.setHours(19, 30, 0, 0);
    await Notifications.scheduleNotificationAsync({
      content: { title: '꼬복이가 기다려요', body: '등껍질 속에 한 달 치 이야기가 쌓였어요.', data: { route: '/' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'daily' },
    });
  }
}

export async function cancelAll() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
