import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { colors } from '@/constants/theme';
import { dateKey } from './fortune';
import { levelFor, UNLOCKS } from './growth';
import { comebackCopy, eveningCopy, monthOpenCopy, morningCopy, type PushCopy, type PushCtx, type PushKind } from './pushCopy';

// 서버 없는 알림: 운세는 사주와 날짜로 미리 계산되므로, 앱을 열 때 앞으로 30일치를
// 맞춤 문구까지 넣어 폰에 예약합니다. iOS는 앱당 예약 알림이 64개까지라 30+30+3개만 씁니다.
const DAYS_AHEAD = 30;
export const CHANNEL_ID = 'fortune';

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
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, { name: '운세 도착 알림', importance: AndroidImportance.DEFAULT });
  // 예전 채널은 중요도가 '최소'로 만들어져 본문과 그림이 접혀 보였어요. 한번 만든 채널은 중요도를 올릴 수 없어 새로 만들어요.
  await Notifications.deleteNotificationChannelAsync('daily');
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

/** 예약 작업은 한 번에 하나만. 앱을 열 때 여러 번 불려도 겹쳐 돌아 같은 날 알림이 두 개 생기지 않게 해요. */
let latest = 0;
let queue: Promise<void> = Promise.resolve();
function enqueue(job: (isStale: () => boolean) => Promise<void>) {
  const mine = ++latest;
  queue = queue.catch(() => {}).then(() => (mine === latest ? job(() => mine !== latest) : undefined));
  return queue;
}

function schedule(id: string, copy: PushCopy, at: Date, data: Record<string, string>) {
  return Notifications.scheduleNotificationAsync({
    identifier: id, // 같은 id는 하나만 남아요
    content: { ...copy, color: colors.pine, data },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
  });
}

export function rescheduleAll(ctx: PushCtx) {
  if (Platform.OS === 'web') return Promise.resolve();
  return enqueue(async (isStale) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;
    await ensureChannel();
    const now = new Date();
    const level = levelFor(ctx.age).level;
    const at = (day: Date, h: number, m: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    let prev: PushKind | null = null;
    let last: Date | null = null;
    for (let i = 0; i < DAYS_AHEAD; i++) {
      if (isStale()) return;
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      const key = dateKey(day);
      const morning = at(day, ctx.settings.morningHour, ctx.settings.morningMinute);
      if (ctx.settings.morningOn && morning > now) {
        const { kind, ...copy } = morningCopy(ctx, day, i, prev);
        prev = kind;
        await schedule(`morning-${key}`, copy, morning, { route: '/', date: key, kind });
        last = morning;
      }
      const evening = at(day, 21, 0);
      if (ctx.settings.eveningOn && level >= UNLOCKS.eveningPreview && evening > now) {
        const tomorrow = new Date(day);
        tomorrow.setDate(tomorrow.getDate() + 1);
        await schedule(`evening-${key}`, eveningCopy(ctx, tomorrow), evening, { route: '/', kind: 'evening' });
      }
    }
    // 월운세가 열리는 날(매달 말일) 낮 12시. 앞으로 두 번을 예약해요.
    if (ctx.settings.monthlyOn) {
      for (let k = 1; k <= 2; k++) {
        if (isStale()) return;
        const target = new Date(now.getFullYear(), now.getMonth() + k, 1);
        const open = at(new Date(target.getFullYear(), target.getMonth(), 0), 12, 0);
        if (open <= now) continue;
        const ym = `${target.getFullYear()}-${target.getMonth() + 1}`;
        await schedule(`month-${ym}`, monthOpenCopy(target.getMonth() + 1), open, { route: `/month-fortune?ym=${ym}`, kind: 'month_open' });
      }
    }
    // 예약이 끝나는 날: 오래 안 연 사용자를 위한 복귀 알림
    if (last && !isStale()) await schedule('comeback', comebackCopy, at(last, 19, 30), { route: '/', kind: 'comeback' });
  });
}

export function cancelAll() {
  if (Platform.OS === 'web') return Promise.resolve();
  return enqueue(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  });
}
