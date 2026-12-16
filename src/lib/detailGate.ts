import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { showRewarded } from './ads';
import { track } from './analytics';
import { useApp } from './state';

/**
 * '오늘의 운세 자세히 보기'는 하루 한 번 보상형 광고를 보고 열어요.
 * 한 번 열면 그날은 광고 없이 계속 볼 수 있어요(깊은 조언 포함).
 */
export function useDetailGate() {
  const { detailUnlocked, todayKey, updateData } = useApp();
  const [busy, setBusy] = useState(false);

  const unlock = useCallback(async () => {
    if (detailUnlocked) return true;
    setBusy(true);
    try {
      const ok = await showRewarded();
      if (!ok) return false;
      track('reward_ad_unlock', { placement: 'today_detail' });
      await updateData((d) => ({
        ...d,
        deepUnlockedDays: [...(d.deepUnlockedDays ?? []).slice(-30), todayKey],
      }));
      return true;
    } finally {
      setBusy(false);
    }
  }, [detailUnlocked, todayKey, updateData]);

  const openDetail = useCallback(async () => {
    if (await unlock()) router.push('/today');
  }, [unlock]);

  return { unlocked: detailUnlocked, busy, unlock, openDetail };
}
