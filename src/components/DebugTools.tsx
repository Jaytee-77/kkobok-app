// ⚠️ [테스트 전용] 출시 전에 이 파일과 설정 화면의 <DebugTools /> 한 줄,
//    types.ts·state.tsx의 debugAge 부분을 함께 지워 주세요.
import * as Application from 'expo-application';
import * as Notifications from 'expo-notifications';
import React, { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { colors } from '@/constants/theme';
import { LEVELS, levelFor } from '@/lib/growth';
import { requestNotificationPermission } from '@/lib/notifications';
import { useApp } from '@/lib/state';
import { Button, Txt } from './ui';

export function DebugTools() {
  const { age, data, todayKey, today, updateData } = useApp();
  const [msg, setMsg] = useState<string | null>(null);
  const lv = levelFor(age).level;

  const setLevel = (level: number) =>
    updateData((d) => ({
      ...d,
      debugAge: LEVELS[level - 1].days,
      // 홈으로 가면 그 레벨의 축하 화면이 다시 뜨도록
      lastLevelCelebrated: Math.min(d.lastLevelCelebrated, level - 1),
    }));

  const testNotification = async () => {
    if (Platform.OS === 'web') return setMsg('웹에서는 알림을 보낼 수 없어요.');
    if (!(await requestNotificationPermission())) return setMsg('알림 권한을 허용해 주세요.');
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '꼬복이가 등껍질을 들고 왔어요 🐢',
        body: today ? `${today.hint.replace('오늘은 ', '')}… 무슨 일일까요?` : '오늘의 운세를 확인해 보세요',
        data: { route: '/', kind: 'test' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 60,
        channelId: 'daily',
      },
    });
    setMsg('1분 뒤에 알림이 와요. 앱을 닫고 기다려 보세요.');
  };

  return (
    <View style={{ gap: 8 }}>
      <Txt size={13} weight="bold" color={colors.danger} style={{ paddingHorizontal: 4 }}>
        🧪 테스트 도구 · test-{Application.nativeBuildVersion ?? '웹'} · 출시 전 삭제
      </Txt>
      <View
        style={{
          backgroundColor: colors.dangerTint,
          borderRadius: 18,
          padding: 14,
          gap: 12,
        }}
      >
        <Txt size={14}>
          지금 Lv.{lv} · {age}살 {data.debugAge != null ? `(임의 설정 · 실제 ${data.visitDays.length}살)` : '(실제 나이)'}
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {LEVELS.map((L) => {
            const on = L.level === lv;
            return (
              <Pressable
                key={L.level}
                accessibilityRole="button"
                accessibilityLabel={`레벨 ${L.level}로 바꾸기`}
                onPress={() => setLevel(L.level)}
                style={{
                  width: 52,
                  height: 40,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? colors.danger : colors.white,
                  borderWidth: 1,
                  borderColor: colors.danger,
                }}
              >
                <Txt size={14} weight="bold" color={on ? colors.white : colors.danger}>
                  Lv.{L.level}
                </Txt>
              </Pressable>
            );
          })}
        </View>
        <Button title="실제 나이로 되돌리기" kind="outline" small onPress={() => updateData((d) => ({ ...d, debugAge: null }))} />
        <Button title="1분 뒤 테스트 알림 받기" kind="outline" small onPress={testNotification} />
        <Button
          title="오늘 등껍질·광고 열람 초기화"
          kind="outline"
          small
          onPress={() =>
            updateData((d) => ({
              ...d,
              revealedDays: d.revealedDays.filter((k) => k !== todayKey),
              deepUnlockedDays: (d.deepUnlockedDays ?? []).filter((k) => k !== todayKey),
            })).then(() => setMsg('홈에서 등껍질 열기부터 다시 해 볼 수 있어요.'))
          }
        />
        {msg ? (
          <Txt size={13} color={colors.danger}>
            {msg}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}
