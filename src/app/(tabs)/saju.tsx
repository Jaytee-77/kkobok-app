import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { Bar, Button, Card, Chevron, Chip, ExpandIcon, Screen, SectionTitle, Txt } from '@/components/ui';
import { DAY_MASTER, GLOSSARY } from '@/content/daymaster';
import { colors, elementColors } from '@/constants/theme';
import { levelFor, UNLOCKS } from '@/lib/growth';
import { featuredYear, yearFortune, yearTitle } from '@/lib/period';
import { useMonthLink } from '@/components/PeriodParts';
import { regionById } from '@/lib/regions';
import { ageOn, ELEMENTS, formatMinutes, type PillarView } from '@/lib/saju';
import { useApp } from '@/lib/state';

const ELEMENT_NAME: Record<string, string> = {
  목: '나무',
  화: '불',
  토: '흙',
  금: '쇠',
  수: '물',
};

export default function MySaju() {
  const { me, saju, age, todayKey } = useApp();
  const monthLink = useMonthLink();
  const [open, setOpen] = useState<number | null>(null);
  if (!me || !saju) return null;
  const b = me.birth;
  const myAge = ageOn(me, new Date());
  const counts = saju.elementCounts;
  const maxCount = Math.max(...ELEMENTS.map((e) => counts[e]), 1);
  const most = ELEMENTS.filter((e) => counts[e] === Math.max(...ELEMENTS.map((x) => counts[x])));
  const least = ELEMENTS.filter((e) => counts[e] === Math.min(...ELEMENTS.map((x) => counts[x])));
  const curLuckIdx = saju.luck.reduce((acc, l, i) => (myAge >= l.age ? i : acc), -1);
  const luckWindow = saju.luck.slice(Math.max(0, curLuckIdx - 2), Math.max(0, curLuckIdx - 2) + 5);
  const yf = yearFortune(me.id, saju, featuredYear(todayKey));
  const dm = DAY_MASTER[saju.dayStem];
  const cols: { label: string; pv: PillarView | null; me?: boolean }[] = [
    { label: '시주', pv: saju.hour },
    { label: '일주 · 나', pv: saju.day, me: true },
    { label: '월주', pv: saju.month },
    { label: '연주', pv: saju.year },
  ];
  const calendarOpen = levelFor(age).level >= UNLOCKS.monthlyCalendar;

  return (
    <Screen contentStyle={{ paddingTop: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Kkobok size={64} stage={levelFor(age).level} />
        <View style={{ flex: 1 }}>
          <Txt serif size={26}>
            {me.name}님의 사주
          </Txt>
          <Txt size={13} color={colors.muted}>
            {b.year}.{String(b.month).padStart(2, '0')}.{String(b.day).padStart(2, '0')}
            {b.timeUnknown ? ' · 시각 모름' : ` ${formatMinutes(b.hour * 60 + b.minute)}`} · {b.isLunar ? `음력${b.isLeapMonth ? '(윤)' : ''}` : '양력'} · {me.gender === 'female' ? '여' : '남'} ·{' '}
            {regionById(me.regionId).name.split(' ')[0]}
          </Txt>
        </View>
        <Button title="수정" kind="outline" small chevron onPress={() => router.push('/onboarding')} style={{ paddingHorizontal: 12 }} />
      </View>

      <Card style={{ paddingHorizontal: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {cols.map((c) => (
            <View key={c.label} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <Txt size={13} weight="bold" color={c.me ? colors.pine : colors.muted}>
                {c.label}
              </Txt>
              {c.pv ? (
                <>
                  <Txt size={12} color={colors.muted}>
                    {c.pv.stemGod}
                  </Txt>
                  <PillarCell hanja={c.pv.stemHanja} kor={c.pv.stem} el={c.pv.stemElement} ring={c.me} />
                  <PillarCell hanja={c.pv.branchHanja} kor={c.pv.branch} el={c.pv.branchElement} />
                  <Txt size={12} color={colors.muted}>
                    {c.pv.branchGod}
                  </Txt>
                </>
              ) : (
                <View
                  style={{
                    height: 172,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt size={12} color={colors.muted} center>
                    시각을{'\n'}몰라요
                  </Txt>
                </View>
              )}
            </View>
          ))}
        </View>
      </Card>

      <View style={{ gap: 10 }}>
        <SectionTitle>오행 분포</SectionTitle>
        {ELEMENTS.map((e) => (
          <View key={e} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Txt size={14} weight="bold" color={elementColors[e].fg} style={{ width: 56 }}>
              {e} · {ELEMENT_NAME[e]}
            </Txt>
            <View style={{ flex: 1 }}>
              <Bar ratio={counts[e] / maxCount} color={elementColors[e].bar} height={12} />
            </View>
            <Txt size={14} weight="bold" style={{ width: 20, textAlign: 'right' }}>
              {counts[e]}
            </Txt>
          </View>
        ))}
        <Card tone="mint" style={{ padding: 12 }}>
          <Txt size={14}>
            {most.map((e) => `${ELEMENT_NAME[e]}(${e})`).join('·')} 기운이 가장 많고 {least.map((e) => `${ELEMENT_NAME[e]}(${e})`).join('·')} 기운이 가장 적어요. 꼬복이는 적은 기운의 색과 음식을 행운 아이템으로 골라
            드려요.
          </Txt>
        </Card>
      </View>

      <View style={{ gap: 10 }}>
        <SectionTitle>나는 이런 사람이에요</SectionTitle>
        <Card>
          <Txt size={15} weight="bold" color={elementColors[saju.day.stemElement].fg}>
            {dm.title}
          </Txt>
          <Txt size={14}>{dm.text}</Txt>
        </Card>
      </View>

      <View style={{ gap: 10 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'baseline',
          }}
        >
          <SectionTitle>대운 흐름</SectionTitle>
          <Txt size={12} color={colors.muted}>
            10년 단위
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {luckWindow.map((l) => {
            const cur = saju.luck.indexOf(l) === curLuckIdx;
            return (
              <View
                key={l.age}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 8,
                  borderRadius: 12,
                  borderWidth: cur ? 2 : 1,
                  borderColor: cur ? colors.pine : colors.line,
                  backgroundColor: cur ? colors.mint : colors.white,
                }}
              >
                <Txt size={12} color={cur ? colors.pine : colors.muted} weight={cur ? 'bold' : 'regular'}>
                  {l.age}세{cur ? ' · 지금' : ''}
                </Txt>
                <Txt size={15} weight="bold">
                  {l.korean}
                </Txt>
              </View>
            );
          })}
        </View>
      </View>

      <Pressable accessibilityRole="link" onPress={() => router.push('/year-fortune')}>
        <Card tone="ink" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt size={13} weight="bold" color={colors.gold}>
              {yearTitle(todayKey, yf.year)} · {yf.animal}
            </Txt>
            <Txt serif size={19} color={colors.hanji}>
              키워드: {yf.keyword}
            </Txt>
            <Txt size={14} color="#E4DED2" numberOfLines={2}>
              {yf.summary}
            </Txt>
          </View>
          <Kkobok mood="happy" size={72} />
          <Chevron color={colors.gold} />
        </Card>
      </Pressable>

      <Pressable accessibilityRole="link" onPress={() => router.push(monthLink.href)}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="bold">
              {monthLink.title}
            </Txt>
            <Txt size={13} color={colors.muted}>
              {monthLink.isNew ? '오늘 열렸어요! 가장 먼저 확인해 보세요' : '이번 달 영역별 운세와 좋은 날'}
            </Txt>
          </View>
          <Chevron />
        </Card>
      </Pressable>

      <Pressable accessibilityRole="button" onPress={() => calendarOpen && router.push('/calendar')}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="bold">
              월간 운세 달력
            </Txt>
            <Txt size={13} color={colors.muted}>
              {calendarOpen ? '이번 달 좋은 날과 조심할 날을 한눈에' : 'Lv.4 털모자 꼬복이가 되면 열려요'}
            </Txt>
          </View>
          {calendarOpen ? <Chevron /> : <Chip text="잠김" tone="gold" />}
        </Card>
      </Pressable>

      <View style={{ gap: 8 }}>
        <SectionTitle>꼬복이의 용어 풀이</SectionTitle>
        {GLOSSARY.map((g, i) => (
          <Pressable key={g.q} accessibilityRole="button" accessibilityState={{ expanded: open === i }} onPress={() => setOpen(open === i ? null : i)}>
            <Card style={{ paddingVertical: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Txt size={15} weight="bold" style={{ flex: 1 }}>
                  {g.q}
                </Txt>
                <ExpandIcon open={open === i} />
              </View>
              {open === i ? (
                <Txt size={14} color={colors.mutedDark}>
                  {g.a}
                </Txt>
              ) : null}
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function PillarCell({ hanja, kor, el, ring }: { hanja: string; kor: string; el: string; ring?: boolean }) {
  const c = elementColors[el];
  return (
    <View
      style={{
        alignSelf: 'stretch',
        height: 64,
        borderRadius: 14,
        backgroundColor: c.bg,
        borderWidth: ring ? 2 : 0,
        borderColor: colors.persimmon,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt serif size={26} lh={30} color={c.fg}>
        {hanja}
      </Txt>
      <Txt size={12} color={c.fg} lh={16}>
        {kor} · {el}
      </Txt>
    </View>
  );
}
