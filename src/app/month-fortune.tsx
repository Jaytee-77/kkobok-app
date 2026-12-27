import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AdBanner } from '@/components/AdBanner';
import { Kkobok } from '@/components/Kkobok';
import { Advice, AreaList, PeriodHero, PeriodLock } from '@/components/PeriodParts';
import { ScoreFace } from '@/components/ScoreFace';
import { BackHeader, Button, Card, Screen, SectionTitle, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { useDetailGate } from '@/lib/detailGate';
import { levelFor, UNLOCKS } from '@/lib/growth';
import { monthFortune, monthIndex, monthOfIndex, monthOpensOn, openMonthIndex, type DayScore } from '@/lib/period';
import { useApp } from '@/lib/state';

export default function MonthFortuneScreen() {
  const { ym } = useLocalSearchParams<{ ym?: string }>();
  const { me, saju, age, todayKey } = useApp();
  const gate = useDetailGate('month_fortune');
  const [ty, tm] = todayKey.split('-').map(Number);
  // 지난달(또는 올해 1월)부터 볼 수 있고, 다음 달은 전달 말일에 열려요. 그다음 달은 '열리는 날' 안내만 보여요.
  const thisIdx = monthIndex(ty, tm);
  const openIdx = openMonthIndex(todayKey);
  const min = Math.min(monthIndex(ty, 1), thisIdx - 1);
  const [idx, setIdx] = useState(thisIdx);
  // 알림이나 신년운세에서 다른 달로 들어오면 그 달로 옮겨요.
  const [seenYm, setSeenYm] = useState<string | undefined>(undefined);
  if (ym !== seenYm) {
    setSeenYm(ym);
    const m = /^(\d{4})-(\d{1,2})$/.exec(ym ?? '');
    if (m) setIdx(Math.max(min, Math.min(monthIndex(ty + 1, 12), monthIndex(Number(m[1]), Number(m[2])))));
  }
  const locked = idx > openIdx;
  const { year, month } = monthOfIndex(idx);
  const f = useMemo(() => (me && saju ? monthFortune(me.id, saju, year, month) : null), [me, saju, year, month]);
  useEffect(() => {
    track('month_view');
  }, []);
  if (!me || !f) return null;
  const lv = levelFor(age).level;

  return (
    <Screen header={<BackHeader title="월운세" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Arrow dir="prev" disabled={idx <= min} onPress={() => setIdx(idx - 1)} />
        <View style={{ alignItems: 'center' }}>
          <Txt serif size={24}>
            {year}년 {month}월
          </Txt>
          {idx === thisIdx ? (
            <Txt size={12} weight="bold" color={colors.pine}>
              이번 달
            </Txt>
          ) : (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setIdx(thisIdx)}>
              <Txt size={12} weight="bold" color={colors.pine}>
                이번 달로 돌아가기
              </Txt>
            </Pressable>
          )}
        </View>
        <Arrow dir="next" disabled={idx > openIdx} onPress={() => setIdx(idx + 1)} />
      </View>

      {locked ? (
        <ComingSoon idx={idx} todayKey={todayKey} onBack={() => setIdx(openIdx)} backLabel={`${monthOfIndex(openIdx).month}월 월운세 보기`} />
      ) : (
        <>
          <PeriodHero label={`${f.ganji.korean}월(${f.ganji.hanja})`} score={f.score} weather={f.weather} keyword={f.keyword} summary={gate.unlocked ? f.summary : undefined} stage={lv} />

          {!gate.unlocked ? (
            <PeriodLock contents="이달의 풀이, 영역별 운세, 좋은 날과 조심할 날, 깊은 조언은" busy={gate.busy} onUnlock={gate.unlock} />
          ) : (
            <>
              <AreaList areas={f.areas} />

              <View style={{ gap: 12 }}>
                <SectionTitle>좋은 날과 조심할 날</SectionTitle>
                <DayCard title="기운이 좋은 날" tone="gold" days={f.best} showArea />
                <DayCard title="천천히 갈 날" tone="danger" days={f.careful} />
                {lv >= UNLOCKS.monthlyCalendar ? <Button title="월간 운세 달력 보기" kind="outline" small chevron onPress={() => router.push('/calendar')} /> : null}
              </View>

              <View style={{ gap: 12 }}>
                <SectionTitle>주별 흐름</SectionTitle>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {f.weeks.map((w) => (
                    <View key={w.label} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white }}>
                      <Txt size={12} color={colors.muted} numberOfLines={1}>
                        {w.label}
                      </Txt>
                      <ScoreFace score={w.score} size={26} />
                      <Txt size={16} weight="bold">
                        {w.score}
                      </Txt>
                    </View>
                  ))}
                </View>
                <Card style={{ gap: 4 }}>
                  <Txt size={15} weight="bold">
                    나와의 궁합 · {f.relation.title}
                  </Txt>
                  <Txt size={14} color={colors.mutedDark}>
                    {f.relation.text}
                  </Txt>
                </Card>
              </View>

              <Advice text={f.advice} />
            </>
          )}
        </>
      )}
      <Txt size={12} color={colors.muted}>
        사주의 달은 절기(매달 4~8일 무렵)에 바뀌어요. 이 화면은 그달 15일의 기운을 기준으로 봐요.
      </Txt>
      <AdBanner />
    </Screen>
  );
}

/** 아직 열리지 않은 달 */
function ComingSoon({ idx, todayKey, onBack, backLabel }: { idx: number; todayKey: string; onBack: () => void; backLabel: string }) {
  const { settings, updateSettings } = useApp();
  const { month } = monthOfIndex(idx);
  const o = monthOpensOn(idx, todayKey);
  return (
    <Card tone="mint" style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
      <Kkobok mood="hidden" size={170} />
      <Txt serif size={22} center>
        {month}월 월운세는{'\n'}아직 등껍질 속에 있어요
      </Txt>
      <Txt size={15} center>
        {o.year !== Number(todayKey.slice(0, 4)) ? `${o.year}년 ` : ''}
        {o.month}월 {o.day}일에 열려요 · {o.daysLeft}일 남았어요
      </Txt>
      {settings.monthlyOn ? (
        <Txt size={13} color={colors.mutedDark} center>
          열리는 날 낮 12시에 알림으로 알려 드릴게요.
        </Txt>
      ) : (
        <Button title="열리면 알림 받기" small onPress={() => updateSettings({ monthlyOn: true })} style={{ alignSelf: 'stretch' }} />
      )}
      <Button title={backLabel} kind="outline" small chevron onPress={onBack} style={{ alignSelf: 'stretch' }} />
    </Card>
  );
}

function DayCard({ title, tone, days, showArea }: { title: string; tone: 'gold' | 'danger'; days: DayScore[]; showArea?: boolean }) {
  return (
    <Card tone={tone} style={{ gap: 6 }}>
      <Txt size={14} weight="bold">
        {title}
      </Txt>
      {days.map((d) => (
        <View key={d.day} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ScoreFace score={d.score} size={22} />
          <Txt size={14} style={{ flex: 1 }}>
            {d.month}월 {d.day}일({d.weekday}){showArea ? ` · ${d.label} 운` : ''}
          </Txt>
          <Txt size={14} weight="bold">
            {d.score}점
          </Txt>
        </View>
      ))}
    </Card>
  );
}

function Arrow({ dir, disabled, onPress }: { dir: 'prev' | 'next'; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dir === 'prev' ? '이전 달' : '다음 달'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.35 : 1 }}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d={dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} stroke={colors.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}
