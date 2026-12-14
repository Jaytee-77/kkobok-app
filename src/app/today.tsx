import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { AdBanner } from '@/components/AdBanner';
import { Kkobok } from '@/components/Kkobok';
import { ShopCard } from '@/components/ShopCard';
import { BackHeader, Bar, Button, Card, Screen, SectionTitle, Txt } from '@/components/ui';
import { colors, fonts } from '@/constants/theme';
import { showRewarded } from '@/lib/ads';
import { track } from '@/lib/analytics';
import { levelFor } from '@/lib/growth';
import { useApp } from '@/lib/state';

const LEVEL_STYLE = {
  good: { bg: colors.goldTint, border: colors.gold, mood: 'happy' as const, word: '좋음' },
  normal: { bg: colors.white, border: colors.line, mood: 'default' as const, word: '보통' },
  caution: { bg: colors.white, border: colors.line, mood: 'worry' as const, word: '조심' },
};

export default function Today() {
  const { me, today, todayKey, data, updateData, age } = useApp();
  const [diary, setDiary] = useState(data.diary[todayKey] ?? '');
  useEffect(() => {
    track('detail_view');
  }, []);
  if (!me || !today) return null;
  const unlocked = (data.deepUnlockedDays ?? []).includes(todayKey);
  const now = new Date();

  const unlock = async () => {
    const ok = await showRewarded();
    if (!ok) return;
    track('reward_ad_unlock', { placement: 'deep_advice' });
    await updateData((d) => ({ ...d, deepUnlockedDays: [...(d.deepUnlockedDays ?? []).slice(-30), todayKey] }));
  };

  return (
    <Screen
      header={
        <BackHeader
          title={`${now.getMonth() + 1}월 ${now.getDate()}일 오늘의 운세`}
          right={
            <Pressable accessibilityRole="button" accessibilityLabel="공유하기" onPress={() => router.push('/share?type=today')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path d="M12 15V3M7 8l5-5 5 5" stroke={colors.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <Path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" stroke={colors.ink} strokeWidth={2} fill="none" strokeLinecap="round" />
              </Svg>
            </Pressable>
          }
        />
      }
    >
      <Card tone="mint" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 24 }}>
        <Kkobok mood={today.score >= 80 ? 'happy' : today.score < 60 ? 'worry' : 'default'} stage={levelFor(age).level} size={116} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt serif size={44} lh={48}>
            {today.score}
            <Txt serif size={20}>
              점
            </Txt>
          </Txt>
          <Txt size={15} weight="bold" color={colors.pine}>
            {today.weather} · {today.ganji.korean}({today.ganji.hanja})일
          </Txt>
          <Txt size={14}>{today.summary}</Txt>
        </View>
      </Card>

      <View style={{ gap: 14 }}>
        <SectionTitle>영역별 운세</SectionTitle>
        {[...today.areas]
          .sort((a, b) => b.score - a.score)
          .map((a) => (
            <View key={a.area} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Txt size={15} weight="bold">
                  {a.label}
                </Txt>
                <Txt size={15} weight="bold">
                  {a.score}
                </Txt>
              </View>
              <Bar ratio={a.score / 100} color={a.area === today.topArea.area ? colors.gold : colors.pine} />
              <Txt size={13} color={colors.muted}>
                {a.text}
              </Txt>
            </View>
          ))}
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle>시간대 흐름</SectionTitle>
        {today.slots.map((s) => {
          const st = LEVEL_STYLE[s.level];
          return (
            <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: st.bg, borderColor: st.border, borderWidth: s.level === 'good' ? 1.5 : 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 }}>
              <Kkobok mood={st.mood} size={48} />
              <View style={{ flex: 1 }}>
                <Txt size={14} weight="bold">
                  {s.label} · {st.word}
                </Txt>
                <Txt size={13} color={colors.muted}>
                  {s.text}
                </Txt>
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ gap: 12 }}>
        <SectionTitle>오늘의 행운</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <LuckyTile label="색" value={today.lucky.colorName} swatch={today.lucky.color} />
          <LuckyTile label="숫자" value={String(today.lucky.number)} />
          <LuckyTile label="방향" value={today.lucky.direction} />
          <LuckyTile label="음식" value={today.lucky.food} />
        </View>
      </View>

      <ShopCard keyword={today.lucky.keyword} colorName={today.lucky.colorName} seedKey={`${me.id}|${todayKey}`} placement="today_detail" />

      <Card tone="ink" style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Rect x={5} y={11} width={14} height={10} rx={2} stroke={colors.gold} strokeWidth={2} fill="none" />
            <Path d={unlocked ? 'M8 11V8a4 4 0 0 1 7.5-2' : 'M8 11V8a4 4 0 0 1 8 0v3'} stroke={colors.gold} strokeWidth={2} fill="none" />
          </Svg>
          <Txt serif size={19} color={colors.hanji}>
            꼬복이의 깊은 조언
          </Txt>
        </View>
        {unlocked ? (
          <Txt size={15} color="#F1ECE2">
            {today.deep}
          </Txt>
        ) : (
          <>
            <Txt size={14} color="#E4DED2">
              오늘의 기운({today.keyword})에 맞춰 꼭 기억할 한 가지를 알려 드려요.
            </Txt>
            <Button title="광고 보고 열기 · 오늘은 계속 열람" kind="gold" onPress={unlock} />
          </>
        )}
      </Card>

      <View style={{ gap: 8 }}>
        <SectionTitle>오늘 한 줄 기록</SectionTitle>
        <TextInput
          accessibilityLabel="오늘 한 줄 기록"
          value={diary}
          onChangeText={setDiary}
          onEndEditing={() => updateData((d) => ({ ...d, diary: { ...d.diary, [todayKey]: diary.slice(0, 120) } }))}
          placeholder="오늘 운세, 맞았나요?"
          placeholderTextColor="#A39C90"
          maxLength={120}
          style={{ height: 52, borderWidth: 1.5, borderColor: colors.field, borderRadius: 14, backgroundColor: colors.white, paddingHorizontal: 14, fontFamily: fonts.sans, fontSize: 15, color: colors.ink }}
        />
      </View>
      <AdBanner />
    </Screen>
  );
}

function LuckyTile({ label, value, swatch }: { label: string; value: string; swatch?: string }) {
  return (
    <View style={{ width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 14 }}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: swatch ?? colors.mint }} />
      <View style={{ flex: 1 }}>
        <Txt size={12} color={colors.muted}>
          {label}
        </Txt>
        <Txt size={15} weight="bold" numberOfLines={1}>
          {value}
        </Txt>
      </View>
    </View>
  );
}
