import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { BackHeader, Card, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { dailyFortune, dateKey } from '@/lib/fortune';
import { levelFor, UNLOCKS } from '@/lib/growth';
import { monthIndex, openMonthIndex } from '@/lib/period';
import { useApp } from '@/lib/state';

// Lv.4 보상: 월간 운세 달력
export default function CalendarScreen() {
  const { me, saju, settings, age, todayKey } = useApp();
  const [offset, setOffset] = useState(0);
  const first = useMemo(() => {
    const [y, mo] = todayKey.split('-').map(Number);
    return new Date(y, mo - 1 + offset, 1);
  }, [todayKey, offset]);
  const days = useMemo(() => {
    if (!me || !saju) return [];
    const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => {
      const d = new Date(first.getFullYear(), first.getMonth(), i + 1);
      return { d, f: dailyFortune(me.id, saju, d, settings.tone) };
    });
  }, [me, saju, settings.tone, first]);
  if (!me || !saju) return null;
  if (levelFor(age).level < UNLOCKS.monthlyCalendar) {
    return (
      <Screen header={<BackHeader title="월간 운세 달력" />}>
        <Card>
          <Txt>Lv.4 털모자 꼬복이가 되면 열려요.</Txt>
        </Card>
      </Screen>
    );
  }
  // 다음 달은 월운세와 같은 날(전달 말일)에 열려요.
  const canNext = monthIndex(first.getFullYear(), first.getMonth() + 1) < openMonthIndex(todayKey);
  const lead = first.getDay();
  const best = [...days].sort((a, b) => b.f.score - a.f.score).slice(0, 3);

  return (
    <Screen header={<BackHeader title="월간 운세 달력" />}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Pressable accessibilityRole="button" accessibilityLabel="이전 달" onPress={() => setOffset(offset - 1)} style={{ padding: 10 }}>
          <Txt size={18}>‹</Txt>
        </Pressable>
        <Txt serif size={22}>
          {first.getFullYear()}년 {first.getMonth() + 1}월
        </Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="다음 달" accessibilityState={{ disabled: !canNext }} disabled={!canNext} onPress={() => setOffset(offset + 1)} style={{ padding: 10, opacity: canNext ? 1 : 0.3 }}>
          <Txt size={18}>›</Txt>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {'일월화수목금토'.split('').map((w) => (
          <Txt key={w} size={12} color={colors.muted} center style={{ flex: 1 }}>
            {w}
          </Txt>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {Array.from({ length: lead }).map((_, i) => (
          <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 58 }} />
        ))}
        {days.map(({ d, f }) => {
          const k = dateKey(d);
          const isToday = k === todayKey;
          const bg = f.score >= 85 ? colors.goldTint : f.score < 60 ? colors.dangerTint : colors.white;
          return (
            <View key={k} style={{ width: `${100 / 7}%`, height: 58, padding: 2 }}>
              <View
                style={{
                  flex: 1,
                  borderRadius: 10,
                  backgroundColor: bg,
                  borderWidth: isToday ? 2 : 1,
                  borderColor: isToday ? colors.pine : colors.lineSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Txt size={12} color={colors.muted} lh={16}>
                  {d.getDate()}
                </Txt>
                <Txt size={14} weight="bold" lh={18}>
                  {f.score}
                </Txt>
              </View>
            </View>
          );
        })}
      </View>
      <Card tone="mint">
        <Txt size={14} weight="bold" color={colors.pine}>
          이번 달 좋은 날
        </Txt>
        {best.map(({ d, f }) => (
          <Txt key={dateKey(d)} size={14}>
            {d.getMonth() + 1}월 {d.getDate()}일 · {f.score}점 · {f.areas.find((a) => a.area === f.topArea.area)?.label} 운
          </Txt>
        ))}
      </Card>
    </Screen>
  );
}
