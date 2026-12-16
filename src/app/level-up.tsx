import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { Button, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { levelFor } from '@/lib/growth';
import { useApp } from '@/lib/state';

export default function LevelUp() {
  const { age, updateData } = useApp();
  const lv = levelFor(age);
  useEffect(() => {
    updateData((d) => ({
      ...d,
      lastLevelCelebrated: Math.max(d.lastLevelCelebrated, lv.level),
    }));
    if (lv.level > 1) track('level_up', { level: lv.level });
  }, [lv.level, updateData]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: 'rgba(31,42,46,0.55)',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <View
        style={{
          backgroundColor: colors.hanji,
          borderRadius: 28,
          padding: 24,
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Txt size={14} weight="bold" color={colors.pine}>
          Lv.{lv.level} · 꼬복이 {age}살
        </Txt>
        <Kkobok mood="happy" stage={lv.level} size={200} glow />
        <Txt serif size={26} center>
          {lv.level === 1 ? '꼬복이가 알에서 깼어요!' : `${lv.name}가 되었어요`}
        </Txt>
        <Txt size={15} center color={colors.mutedDark}>
          새 소품: {lv.item}
          {'\n'}열린 보상: {lv.reward}
        </Txt>
        <Button title="친구에게 자랑하기" chevron style={{ alignSelf: 'stretch', marginTop: 8 }} onPress={() => router.replace('/share?type=level')} />
        <Button title="닫기" kind="outline" style={{ alignSelf: 'stretch' }} onPress={() => router.back()} />
      </View>
    </View>
  );
}
