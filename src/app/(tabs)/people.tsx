import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Kkobok } from '@/components/Kkobok';
import { Button, Card, Chevron, Screen, Txt } from '@/components/ui';
import { colors, elementColors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { compatibility, dailyFortune, todayMatch } from '@/lib/fortune';
import { useApp } from '@/lib/state';

export default function People() {
  const { me, people, saju, sajuOf, settings } = useApp();
  const rows = useMemo(() => {
    if (!me || !saju) return [];
    const now = new Date();
    return people.map((p) => {
      const s = sajuOf(p);
      return {
        p,
        s,
        today: dailyFortune(p.id, s, now, settings.tone).score,
        compat: compatibility(saju, s, `${me.id}|${p.id}`),
        match: todayMatch(saju, s, now, `${me.id}|${p.id}`),
      };
    });
  }, [me, saju, people, sajuOf, settings.tone]);
  if (!me) return null;
  const best = [...rows].sort((a, b) => b.match - a.match)[0];

  return (
    <Screen contentStyle={{ paddingTop: 12 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View>
          <Txt serif size={26}>
            나의 사람들
          </Txt>
          <Txt size={13} color={colors.muted}>
            {people.length}명 저장 · 최대 10명
          </Txt>
        </View>
        {people.length < 10 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="사람 추가"
            onPress={() => router.push('/person-edit')}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.pine,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d="M12 5v14M5 12h14" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
          </Pressable>
        ) : null}
      </View>

      {best ? (
        <Card tone="mint" style={{ borderRadius: 22 }}>
          <Txt size={13} weight="bold" color={colors.pine}>
            오늘 나와 기운이 가장 잘 맞는 사람
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Kkobok mood="happy" size={72} />
            <View style={{ flex: 1 }}>
              <Txt serif size={22}>
                {best.p.name}{' '}
                <Txt size={16} color={colors.pine} weight="bold">
                  오늘 {best.match}
                </Txt>
              </Txt>
              <Txt size={14}>{best.compat.line}</Txt>
            </View>
          </View>
        </Card>
      ) : (
        <Card tone="mint" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Kkobok size={72} />
          <Txt size={14} style={{ flex: 1 }}>
            가족, 친구, 연인의 생일을 저장하면 매일 누구와 기운이 잘 맞는지 알려 드려요.
          </Txt>
        </Card>
      )}

      <View style={{ gap: 10 }}>
        {rows.map(({ p, s, today, compat }) => {
          const el = elementColors[s.day.stemElement];
          return (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              onPress={() => {
                track('compat_view', { relation: p.relation ?? '기타' });
                router.push({ pathname: '/person-edit', params: { id: p.id } });
              }}
            >
              <Card
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 14,
                }}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: el.bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt serif size={20} color={el.fg}>
                    {p.name.slice(0, 1)}
                  </Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <Txt size={16} weight="bold">
                      {p.name}
                    </Txt>
                    <View
                      style={{
                        backgroundColor: '#F3EBDD',
                        borderRadius: 6,
                        paddingHorizontal: 6,
                      }}
                    >
                      <Txt size={12} color={colors.muted}>
                        {p.relation ?? '기타'}
                      </Txt>
                    </View>
                  </View>
                  <Txt size={13} color={colors.muted}>
                    오늘 {today}점 · {s.day.stem}
                    {s.day.stemElement}({s.day.stemHanja})
                  </Txt>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt size={11} color={colors.muted}>
                    궁합
                  </Txt>
                  <Txt size={18} weight="bold" color={compat.score < 65 ? colors.persimmon : colors.pine}>
                    {compat.score}
                  </Txt>
                </View>
                <Chevron />
              </Card>
            </Pressable>
          );
        })}
        {people.length < 10 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/person-edit')}
            style={{
              height: 60,
              borderRadius: 18,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: '#C9BFAA',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Txt size={15} color={colors.muted}>
              + 사람 추가 · 생일만 알면 돼요
            </Txt>
          </Pressable>
        ) : null}
      </View>

      {best ? (
        <Button
          title="궁합 카드 카카오톡으로 보내기"
          kind="kakao"
          chevron
          onPress={() =>
            router.push({
              pathname: '/share',
              params: { type: 'compat', id: best.p.id },
            })
          }
        />
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <Svg width={16} height={16} viewBox="0 0 24 24" style={{ marginTop: 3 }}>
          <Rect x={5} y={11} width={14} height={10} rx={2} stroke={colors.muted} strokeWidth={2} fill="none" />
          <Path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={colors.muted} strokeWidth={2} fill="none" />
        </Svg>
        <Txt size={13} color={colors.muted} style={{ flex: 1 }}>
          저장한 사람들의 생일도 이 폰에만 있어요. 공유 카드에는 이름과 점수만 담겨요.
        </Txt>
      </View>
    </Screen>
  );
}
