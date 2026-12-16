import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { AdBanner } from '@/components/AdBanner';
import { Kkobok } from '@/components/Kkobok';
import { ScoreCompare, ScoreFace } from '@/components/ScoreFace';
import { ShopCard } from '@/components/ShopCard';
import { BackHeader, Bar, BarLegend, Button, Card, Screen, SectionTitle, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { useDetailGate } from '@/lib/detailGate';
import { MOOD5_LABEL, mood5 } from '@/lib/fortune';
import { levelFor } from '@/lib/growth';
import { useApp } from '@/lib/state';

const LEVEL_STYLE = {
  good: {
    bg: colors.goldTint,
    border: colors.gold,
    mood: 'happy' as const,
    word: '좋음',
  },
  normal: {
    bg: colors.white,
    border: colors.line,
    mood: 'default' as const,
    word: '보통',
  },
  caution: {
    bg: colors.white,
    border: colors.line,
    mood: 'worry' as const,
    word: '조심',
  },
};

export default function Today() {
  const { me, today, history, todayKey, age } = useApp();
  const gate = useDetailGate();
  useEffect(() => {
    track('detail_view');
  }, []);
  if (!me || !today) return null;
  const now = new Date();

  return (
    <Screen
      header={
        <BackHeader
          title={`${now.getMonth() + 1}월 ${now.getDate()}일 오늘의 운세`}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="공유하기"
              onPress={() => router.push('/share?type=today')}
              style={{
                width: 44,
                height: 44,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path d="M12 15V3M7 8l5-5 5 5" stroke={colors.ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <Path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" stroke={colors.ink} strokeWidth={2} fill="none" strokeLinecap="round" />
              </Svg>
            </Pressable>
          }
        />
      }
    >
      <Card
        tone="mint"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          borderRadius: 24,
        }}
      >
        <Kkobok mood={today.score >= 80 ? 'happy' : today.score < 60 ? 'worry' : 'default'} stage={levelFor(age).level} size={116} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt serif size={44} lh={48}>
            {today.score}
            <Txt serif size={20}>
              점
            </Txt>
          </Txt>
          {history ? <ScoreCompare score={today.score} avg={history.avg} yesterday={history.yesterday} center={false} /> : null}
          <Txt size={15} weight="bold" color={colors.pine}>
            {today.weather} · {today.ganji.korean}({today.ganji.hanja})일
          </Txt>
          <Txt size={14}>{today.summary}</Txt>
        </View>
      </Card>

      {!gate.unlocked ? (
        <Card tone="gold" style={{ alignItems: 'center', gap: 12 }}>
          <Txt size={15} center>
            영역별 운세, 시간대 흐름, 오늘의 행운, 꼬복이의 깊은 조언은 광고를 한 번 보면 열려요. 오늘은 그 뒤로 계속 볼 수 있어요.
          </Txt>
          <Button title={gate.busy ? '광고를 불러오는 중…' : '광고 보고 모두 열기'} kind="gold" chevron disabled={gate.busy} onPress={gate.unlock} style={{ alignSelf: 'stretch' }} />
        </Card>
      ) : (
        <>
          <View style={{ gap: 14 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
              }}
            >
              <SectionTitle>영역별 운세</SectionTitle>
              <BarLegend />
            </View>
            {[...today.areas]
              .sort((a, b) => b.score - a.score)
              .map((a) => (
                <View key={a.area} style={{ gap: 6 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Txt size={15} weight="bold">
                      {a.label}
                    </Txt>
                    <ScoreFace score={a.score} size={24} />
                    <Txt size={12} color={colors.muted} style={{ flex: 1 }}>
                      {MOOD5_LABEL[mood5(a.score)]}
                    </Txt>
                    {history ? (
                      <Txt size={12} color={colors.muted}>
                        평균 {history.areaAvg[a.area]} · 어제 {history.areaYesterday[a.area]}
                        {'  '}
                      </Txt>
                    ) : null}
                    <Txt size={15} weight="bold">
                      {a.score}
                    </Txt>
                  </View>
                  <Bar ratio={a.score / 100} color={colors.pine} avg={history ? history.areaAvg[a.area] / 100 : undefined} prev={history ? history.areaYesterday[a.area] / 100 : undefined} />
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
                <View
                  key={s.key}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    backgroundColor: st.bg,
                    borderColor: st.border,
                    borderWidth: s.level === 'good' ? 1.5 : 1,
                    borderRadius: 16,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                  }}
                >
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
              <LuckyTile
                label="색"
                value={today.lucky.colorName}
                icon={
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: today.lucky.color,
                      borderWidth: 1.5,
                      borderColor: colors.ink,
                    }}
                  />
                }
              />
              <LuckyTile label="숫자" value={`${today.lucky.number}`} icon={<NumberBadge n={today.lucky.number} />} />
              <LuckyTile label="방향" value={today.lucky.direction} icon={<Compass direction={today.lucky.direction} />} />
              <LuckyTile
                label="음식"
                value={today.lucky.food}
                icon={
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor: colors.cream,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Txt size={20} lh={26}>
                      {today.lucky.foodEmoji}
                    </Txt>
                  </View>
                }
              />
            </View>
          </View>

          <ShopCard keyword={today.lucky.keyword} colorName={today.lucky.colorName} seedKey={`${me.id}|${todayKey}`} placement="today_detail" />

          <Card tone="ink" style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Kkobok mood="happy" size={40} />
              <Txt serif size={19} color={colors.hanji}>
                꼬복이의 깊은 조언
              </Txt>
            </View>
            <Txt size={15} lh={25} color="#F1ECE2">
              {today.deep}
            </Txt>
          </Card>
        </>
      )}
      <AdBanner />
    </Screen>
  );
}

function LuckyTile({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <View
      style={{
        width: '48%',
        flexGrow: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: 16,
        padding: 12,
      }}
    >
      {icon}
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

/** 행운 숫자: 금빛 동전에 숫자 */
function NumberBadge({ n }: { n: number }) {
  return (
    <View
      style={{
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.gold,
        borderWidth: 1.5,
        borderColor: colors.ink,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt serif size={18} lh={22} color={colors.ink}>
        {n}
      </Txt>
    </View>
  );
}

const DIR_DEG: Record<string, number> = {
  북쪽: 0,
  동쪽: 90,
  남쪽: 180,
  서쪽: 270,
};

/** 행운 방향: 나침반 바늘이 그 방향을 가리켜요. '집 가까이'는 집 모양 */
function Compass({ direction }: { direction: string }) {
  const deg = DIR_DEG[direction];
  return (
    <Svg width={36} height={36} viewBox="0 0 36 36">
      <Circle cx={18} cy={18} r={16.5} fill={colors.mint} stroke={colors.ink} strokeWidth={1.5} />
      {deg == null ? (
        <Path d="M10 19l8-7 8 7v8h-5v-5h-6v5h-5z" fill={colors.pine} stroke={colors.ink} strokeWidth={1.2} strokeLinejoin="round" />
      ) : (
        <>
          <Path d="M18 6l3.5 12h-7z" fill={colors.persimmon} stroke={colors.ink} strokeWidth={1} strokeLinejoin="round" transform={`rotate(${deg} 18 18)`} />
          <Path d="M18 30l3.5-12h-7z" fill={colors.white} stroke={colors.ink} strokeWidth={1} strokeLinejoin="round" transform={`rotate(${deg} 18 18)`} />
          <Circle cx={18} cy={18} r={1.6} fill={colors.ink} />
        </>
      )}
    </Svg>
  );
}
