import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AdBanner } from '@/components/AdBanner';
import { Kkobok } from '@/components/Kkobok';
import { Bar, Button, Card, Chip, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { levelFor, nextLevel } from '@/lib/growth';
import { notificationPermission, requestNotificationPermission } from '@/lib/notifications';
import { useApp } from '@/lib/state';

const BG = { basic: colors.hanji, mint: colors.mint, palace: '#F6EADB' } as const;

export default function Home() {
  const { me, today, revealedToday, reveal, age, streak, data, settings, updateSettings } = useApp();
  const [askNotify, setAskNotify] = useState(false);
  const lv = levelFor(age);
  const nxt = nextLevel(age);

  // 레벨이 오른 날 축하 화면
  useEffect(() => {
    if (lv.level > data.lastLevelCelebrated) router.push('/level-up');
  }, [lv.level, data.lastLevelCelebrated]);

  const onOpen = async () => {
    await reveal();
    if ((await notificationPermission()) === 'undetermined') setAskNotify(true);
  };

  if (!me || !today) return null;
  const now = new Date();
  const dateLabel = `${now.getMonth() + 1}월 ${now.getDate()}일 ${'일월화수목금토'[now.getDay()]}요일`;
  const mood = today.score >= 80 ? 'happy' : today.score < 60 ? 'worry' : 'default';

  return (
    <Screen bg={BG[settings.homeBg]} contentStyle={{ paddingTop: 12, flexGrow: 1 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Txt size={17} weight="bold">
            {dateLabel}
          </Txt>
          <Txt size={13} color={colors.muted}>
            {streak > 1 ? `연속 ${streak}일째 방문 중` : `${me.name}님, 오늘도 반가워요`}
          </Txt>
        </View>
        <Chip text={`꼬복이 ${age}살 · Lv.${lv.level}`} />
      </View>

      {nxt ? (
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt size={12} color={colors.muted}>
              다음 단계 {nxt.info.name}
            </Txt>
            <Txt size={12} weight="bold" color={colors.pine}>
              {nxt.daysLeft}일 남았어요
            </Txt>
          </View>
          <Bar ratio={(age - lv.days) / (nxt.info.days - lv.days)} color={colors.gold} height={6} />
        </View>
      ) : null}

      {!revealedToday ? (
        <View style={{ alignItems: 'center', gap: 16, paddingTop: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="등껍질 열기" onPress={onOpen}>
            <Kkobok mood="hidden" size={250} />
          </Pressable>
          <Txt serif size={24} center>
            오늘의 운세가 등껍질 속에 있어요
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 }}>
            <Svg width={16} height={16} viewBox="0 0 24 24">
              <Path d="M12 3l2.6 5.6L20 9.5l-4 4 1 5.8-5-2.8-5 2.8 1-5.8-4-4 5.4-.9z" fill={colors.gold} />
            </Svg>
            <Txt size={14}>힌트: {today.hint}</Txt>
          </View>
          <Button title="등껍질 열기" onPress={onOpen} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Kkobok mood={mood} stage={lv.level} size={180} />
          <Txt serif size={56} lh={60}>
            {today.score}
            <Txt serif size={24}>
              점
            </Txt>
          </Txt>
          <Txt size={16} center>
            {today.weather} · {today.summary}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>
            {today.areas.map((a) => {
              const top = a.area === today.topArea.area;
              return (
                <View
                  key={a.area}
                  style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: top ? colors.goldTint : colors.white, borderWidth: top ? 1.5 : 1, borderColor: top ? colors.gold : colors.line }}
                >
                  <Txt size={12} color={colors.muted}>
                    {a.label}
                  </Txt>
                  <Txt size={17} weight="bold">
                    {a.score}
                  </Txt>
                </View>
              );
            })}
          </View>
          <Button title="오늘의 운세 자세히 보기" onPress={() => router.push('/today')} style={{ alignSelf: 'stretch' }} />
          {askNotify ? (
            <Card tone="mint" style={{ alignSelf: 'stretch' }}>
              <Txt size={15} weight="bold">
                내일도 꼬복이가 알려 드릴까요?
              </Txt>
              <Txt size={13} color={colors.mutedDark}>
                매일 오전 {settings.morningHour}시 {String(settings.morningMinute).padStart(2, '0')}분에 운세 힌트를 보내 드려요.
              </Txt>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button
                  title="알려 주세요"
                  small
                  style={{ flex: 1 }}
                  onPress={async () => {
                    setAskNotify(false);
                    const ok = await requestNotificationPermission();
                    await updateSettings({ morningOn: ok });
                  }}
                />
                <Button title="괜찮아요" kind="outline" small style={{ flex: 1 }} onPress={() => setAskNotify(false)} />
              </View>
            </Card>
          ) : null}
        </View>
      )}
      <View style={{ marginTop: 'auto' }}>
        <AdBanner />
      </View>
    </Screen>
  );
}
