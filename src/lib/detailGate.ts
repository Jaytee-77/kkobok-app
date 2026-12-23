import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { showRewarded } from './ads';
import { track } from './analytics';
import { useApp } from './state';

/**
 * 오늘의 운세 자세히 보기·신년운세·월운세는 하루 한 번 보상형 광고를 보고 열어요.
 * 어디서든 한 번 열면 그날은 세 화면 모두 광고 없이 볼 수 있어요. placement는 통계용이에요.
 */
export function useDetailGate(placement: 'today_detail' | 'year_fortune' | 'month_fortune' = 'today_detail') {
  const { detailUnlocked, todayKey, updateData } = useApp();
  const [busy, setBusy] = useState(false);

  const unlock = useCallback(async () => {
    if (detailUnlocked) return true;
    setBusy(true);
    try {
      const ok = await showRewarded();
      if (!ok) return false;
      track('reward_ad_unlock', { placement });
      await updateData((d) => ({
        ...d,
        deepUnlockedDays: [...(d.deepUnlockedDays ?? []).slice(-30), todayKey],
      }));
      return true;
    } finally {
      setBusy(false);
    }
  }, [detailUnlocked, placement, todayKey, updateData]);

  const openDetail = useCallback(async () => {
    if (await unlock()) router.push('/today');
  }, [unlock]);

  return { unlocked: detailUnlocked, busy, unlock, openDetail };
}
