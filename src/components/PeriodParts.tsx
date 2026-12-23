import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '@/constants/theme';
import { MOOD5_LABEL, mood5, type AreaResult } from '@/lib/fortune';
import { featuredYear, yearTitle } from '@/lib/period';
import { useApp } from '@/lib/state';
import { Kkobok } from './Kkobok';
import { ScoreFace } from './ScoreFace';
import { Bar, Button, Card, Chevron, SectionTitle, Txt } from './ui';

/** 홈의 신년운세·월운세 바로가기 */
export function PeriodLinks() {
  const { todayKey } = useApp();
  const month = Number(todayKey.split('-')[1]);
  const items = [
    { title: yearTitle(todayKey, featuredYear(todayKey)), sub: '한 해 흐름과 좋은 달', href: '/year-fortune' as const, bg: colors.goldTint, border: colors.gold },
    { title: `${month}월 월운세`, sub: '이번 달 흐름과 좋은 날', href: '/month-fortune' as const, bg: colors.mint, border: colors.celadon },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
      {items.map((it) => (
        <Pressable key={it.href} accessibilityRole="link" onPress={() => router.push(it.href)} style={{ flex: 1, backgroundColor: it.bg, borderWidth: 1, borderColor: it.border, borderRadius: 16, padding: 14, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Txt size={15} weight="bold" style={{ flex: 1 }}>
              {it.title}
            </Txt>
            <Chevron color={colors.ink} />
          </View>
          <Txt size={12} color={colors.mutedDark}>
            {it.sub}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

export function PeriodHero({ label, score, weather, keyword, summary, stage }: { label: string; score: number; weather: string; keyword: string; summary?: string; stage: number }) {
  return (
    <Card tone="mint" style={{ borderRadius: 24, padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Kkobok mood={score >= 78 ? 'happy' : score < 60 ? 'worry' : 'default'} stage={stage} size={110} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt size={13} weight="bold" color={colors.pine}>
            {label}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Txt serif size={42} lh={48}>
              {score}
              <Txt serif size={19}>
                점
              </Txt>
            </Txt>
            <ScoreFace score={score} size={30} />
          </View>
          <Txt size={13} color={colors.mutedDark}>
            {MOOD5_LABEL[mood5(score)]} · {weather}
          </Txt>
        </View>
      </View>
      <Txt serif size={20}>
        키워드: {keyword}
      </Txt>
      {summary ? (
        <Txt size={15} lh={24}>
          {summary}
        </Txt>
      ) : null}
    </Card>
  );
}

/** 광고를 보기 전 안내 카드. 오늘의 운세에서 이미 봤다면 나오지 않아요. */
export function PeriodLock({ contents, busy, onUnlock }: { contents: string; busy: boolean; onUnlock: () => void }) {
  return (
    <Card tone="gold" style={{ alignItems: 'center', gap: 12 }}>
      <Txt size={15} center>
        {contents} 광고를 한 번 보면 열려요. 오늘은 오늘의 운세, 신년운세, 월운세를 모두 계속 볼 수 있어요.
      </Txt>
      <Button title={busy ? '광고를 불러오는 중…' : '광고 보고 모두 열기'} kind="gold" chevron disabled={busy} onPress={onUnlock} style={{ alignSelf: 'stretch' }} />
    </Card>
  );
}

export function AreaList({ areas }: { areas: AreaResult[] }) {
  return (
    <View style={{ gap: 14 }}>
      <SectionTitle>영역별 운세</SectionTitle>
      {areas.map((a) => (
        <View key={a.area} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Txt size={15} weight="bold">
              {a.label}
            </Txt>
            <ScoreFace score={a.score} size={24} />
            <Txt size={12} color={colors.muted} style={{ flex: 1 }}>
              {MOOD5_LABEL[mood5(a.score)]}
            </Txt>
            <Txt size={15} weight="bold">
              {a.score}
            </Txt>
          </View>
          <Bar ratio={a.score / 100} />
          <Txt size={14} color={colors.mutedDark}>
            {a.text}
          </Txt>
        </View>
      ))}
    </View>
  );
}

export function Advice({ text }: { text: string }) {
  return (
    <Card tone="ink" style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Kkobok mood="happy" size={40} />
        <Txt serif size={19} color={colors.hanji}>
          꼬복이의 깊은 조언
        </Txt>
      </View>
      <Txt size={15} lh={25} color="#F1ECE2">
        {text}
      </Txt>
    </Card>
  );
}
