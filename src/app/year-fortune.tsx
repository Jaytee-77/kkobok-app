import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AdBanner } from '@/components/AdBanner';
import { Advice, AreaList, PeriodHero, PeriodLock } from '@/components/PeriodParts';
import { ScoreFace } from '@/components/ScoreFace';
import { BackHeader, Button, Card, Screen, SectionTitle, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { useDetailGate } from '@/lib/detailGate';
import { levelFor } from '@/lib/growth';
import { featuredYear, yearFortune, yearTitle, type MonthScore } from '@/lib/period';
import { useApp } from '@/lib/state';

const BAR_H = 90;

export default function YearFortuneScreen() {
  const { me, saju, age, todayKey } = useApp();
  const gate = useDetailGate('year_fortune');
  const thisYear = Number(todayKey.slice(0, 4));
  const [year, setYear] = useState(featuredYear(todayKey));
  const f = useMemo(() => (me && saju ? yearFortune(me.id, saju, year) : null), [me, saju, year]);
  useEffect(() => {
    track('year_view');
  }, []);
  if (!me || !f) return null;
  const openMonth = (m: MonthScore) => router.push(`/month-fortune?ym=${m.year}-${m.month}`);
  const names = (l: MonthScore[]) => l.map((m) => `${m.month}월`).join(', ');

  return (
    <Screen header={<BackHeader title={yearTitle(todayKey, year)} />}>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: colors.lineSoft, borderRadius: 14, padding: 4, gap: 4 }}>
        {[thisYear, thisYear + 1].map((y) => (
          <Pressable
            key={y}
            accessibilityRole="tab"
            accessibilityState={{ selected: y === year }}
            onPress={() => setYear(y)}
            style={{ flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: y === year ? colors.white : 'transparent' }}
          >
            <Txt size={15} weight="bold" color={y === year ? colors.pine : colors.muted}>
              {y}년
            </Txt>
          </Pressable>
        ))}
      </View>

      <PeriodHero label={`${f.ganji.korean}년(${f.ganji.hanja}) · ${f.animal}`} score={f.score} weather={f.weather} keyword={f.keyword} summary={gate.unlocked ? f.summary : undefined} stage={levelFor(age).level} />

      {!gate.unlocked ? (
        <PeriodLock contents="한 해 풀이, 영역별 운세, 열두 달 흐름, 깊은 조언은" busy={gate.busy} onUnlock={gate.unlock} />
      ) : (
        <>
          <AreaList areas={f.areas} />

          <View style={{ gap: 12 }}>
            <SectionTitle>열두 달 흐름</SectionTitle>
            <Card style={{ paddingHorizontal: 8 }}>
              <View style={{ flexDirection: 'row', gap: 2 }}>
                {f.months.map((m) => (
                  <Pressable
                    key={m.month}
                    accessibilityRole="link"
                    accessibilityLabel={`${m.month}월 ${m.score}점, 월운세 보기`}
                    onPress={() => openMonth(m)}
                    style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4 }}
                  >
                    <ScoreFace score={m.score} size={20} />
                    <View style={{ height: BAR_H, width: 12, justifyContent: 'flex-end', borderRadius: 6, backgroundColor: colors.lineSoft }}>
                      <View style={{ height: (BAR_H * m.score) / 100, borderRadius: 6, backgroundColor: colors.pine }} />
                    </View>
                    <Txt size={12} weight="bold" lh={16}>
                      {m.score}
                    </Txt>
                    <Txt size={11} color={colors.muted} lh={14} numberOfLines={1}>
                      {m.month}월
                    </Txt>
                  </Pressable>
                ))}
              </View>
              <Txt size={12} color={colors.muted} center>
                자세한 월운세는 전달 말일에 하나씩 열려요. 달을 눌러 확인해 보세요 &gt;
              </Txt>
            </Card>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Card tone="gold" style={{ flex: 1, gap: 2 }}>
                <Txt size={13} color={colors.mutedDark}>
                  기운이 좋은 달
                </Txt>
                <Txt size={16} weight="bold">
                  {names(f.best)}
                </Txt>
              </Card>
              <Card tone="danger" style={{ flex: 1, gap: 2 }}>
                <Txt size={13} color={colors.mutedDark}>
                  쉬어 갈 달
                </Txt>
                <Txt size={16} weight="bold">
                  {names(f.careful)}
                </Txt>
              </Card>
            </View>
          </View>

          <View style={{ gap: 12 }}>
            <SectionTitle>상반기와 하반기</SectionTitle>
            {f.halves.map((h) => (
              <Card key={h.label} style={{ gap: 4 }}>
                <Txt size={15} weight="bold">
                  {h.label} · {h.keyword}
                </Txt>
                <Txt size={14} color={colors.mutedDark}>
                  {h.text}
                </Txt>
              </Card>
            ))}
            <Card style={{ gap: 4 }}>
              <Txt size={15} weight="bold">
                나와의 궁합 · {f.relation.title}
              </Txt>
              <Txt size={14} color={colors.mutedDark}>
                {f.relation.text}
              </Txt>
            </Card>
          </View>

          <View style={{ gap: 12 }}>
            <SectionTitle>한 해 동안 챙길 것</SectionTitle>
            <Card style={{ gap: 10 }}>
              <Line label="해 보기" text={f.todo} color={colors.pine} />
              <Line label="조심하기" text={f.avoid} color={colors.danger} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Txt size={14} weight="bold" color={colors.pine} style={{ width: 62 }}>
                  행운
                </Txt>
                <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: f.lucky.color, borderWidth: 1, borderColor: colors.ink }} />
                <Txt size={14} style={{ flex: 1 }}>
                  {f.lucky.colorName} · 숫자 {f.lucky.numbers.join(', ')} · {f.lucky.direction}
                </Txt>
              </View>
            </Card>
          </View>

          <Advice text={f.advice} />
          <Button title="운세 카드 공유하기" kind="outline" chevron onPress={() => router.push(`/share?type=year&year=${year}`)} />
        </>
      )}
      <Txt size={12} color={colors.muted}>
        사주에서는 새해가 입춘(2월 4일 무렵)에 시작돼요. 그 전에는 지난해의 기운이 남아 있다고 봐요.
      </Txt>
      <AdBanner />
    </Screen>
  );
}

function Line({ label, text, color }: { label: string; text: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Txt size={14} weight="bold" color={color} style={{ width: 62 }}>
        {label}
      </Txt>
      <Txt size={14} style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}
