import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Card, Group, Row, Screen, Toggle, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { regionById } from '@/lib/regions';
import { computeSaju, formatMinutes } from '@/lib/saju';
import { useApp } from '@/lib/state';
import type { DayBoundary } from '@/lib/types';
import { router } from 'expo-router';

const OPTIONS: { v: DayBoundary; title: string; desc: string }[] = [
  { v: 'midnight', title: '자정 기준 · 기본', desc: '자정에 날짜가 바뀌어요. 일주와 시주 모두 그날 기준으로 봐요.' },
  { v: 'jasi', title: '자시부터 다음 날', desc: '밤 11시부터 다음 날로 봐요. 일주와 시주 모두 다음 날 기준이에요.' },
  { v: 'splitJasi', title: '야자시·조자시 나눔', desc: '일주는 그날 그대로 두고, 시주의 천간만 다음 날 기준으로 봐요.' },
];

export default function SajuMethod() {
  const { me, settings, updateSettings } = useApp();
  const preview = useMemo(() => (me ? computeSaju(me, settings) : null), [me, settings]);
  const base = useMemo(() => (me ? computeSaju(me, { ...settings, trueSolar: false }) : null), [me, settings]);
  if (!me || !preview || !base) return null;
  const b = me.birth;
  const region = regionById(me.regionId);
  const affectedByJasi = !b.timeUnknown && b.hour === 23;
  const lon = region.longitude;
  const diff = lon === null ? null : Math.round((135 - lon) * 4);
  const hourName = preview.hour ? `${preview.hour.stem}${preview.hour.branch}(${preview.hour.stemHanja}${preview.hour.branchHanja})시` : '시각 모름';
  const changed = preview.hour && base.hour && preview.hour.branch !== base.hour.branch;

  return (
    <Screen header={<BackHeader title="사주 계산 방식" />}>
      <Card tone="mint" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Kkobok size={56} />
        <Txt size={14} style={{ flex: 1 }}>
          같은 생일이라도 보는 법에 따라 시주가 달라질 수 있어요. 잘 모르겠다면 기본값을 그대로 두세요.
        </Txt>
      </Card>

      <View style={{ gap: 8 }}>
        <Txt size={13} weight="bold" color={colors.pine} style={{ paddingHorizontal: 4 }}>
          자시(밤 11시~자정) 출생을 보는 법
        </Txt>
        {OPTIONS.map((o) => {
          const on = settings.dayBoundary === o.v;
          return (
            <Pressable
              key={o.v}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => updateSettings({ dayBoundary: o.v })}
              style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 14, borderRadius: 16, borderWidth: on ? 2 : 1, borderColor: on ? colors.pine : colors.line, backgroundColor: on ? colors.mint : colors.white }}
            >
              <View style={{ marginTop: 3, width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.pine, alignItems: 'center', justifyContent: 'center' }}>
                {on ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.pine }} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="bold">
                  {o.title}
                </Txt>
                <Txt size={13} color={colors.muted}>
                  {o.desc}
                </Txt>
              </View>
            </Pressable>
          );
        })}
        <Txt size={12} color={colors.muted} style={{ paddingHorizontal: 4 }}>
          {affectedByJasi ? `${me.name}님은 밤 11시대 출생이라 이 설정에 따라 사주가 달라져요.` : `${me.name}님은 밤 11시대 출생이 아니라 이 설정의 영향을 받지 않아요.`}
        </Txt>
      </View>

      <Group title="태어난 지역 시각 보정">
        <Row
          title="경도·균시차 보정"
          sub={diff === null ? '해외 출생은 보정하지 않아요.' : `한국 표준시는 동경 135도 기준이라, ${region.name.split(' ')[0]}은 실제 태양 시각이 약 ${diff}분 늦어요.`}
          right={<Toggle value={settings.trueSolar} label="경도·균시차 보정" onChange={(v) => updateSettings({ trueSolar: v })} />}
        />
        <Row title="태어난 지역" value={region.name.split(' ')[0]} onPress={() => router.push('/onboarding')} last />
      </Group>

      <Card tone="gold">
        <Txt size={13} weight="bold" color={colors.pine}>
          현재 설정으로 본 내 시주
        </Txt>
        <Txt size={15}>
          {b.timeUnknown
            ? '태어난 시각을 몰라 시주는 보지 않아요.'
            : settings.trueSolar && preview.correctedMinutes !== preview.inputMinutes
              ? `입력 ${formatMinutes(preview.inputMinutes!)} → 보정 후 약 ${formatMinutes(preview.correctedMinutes!)}`
              : `입력 시각 그대로 ${formatMinutes(preview.inputMinutes!)}`}
        </Txt>
        <Txt serif size={24}>
          {hourName}
          {preview.hour ? (changed ? ' · 보정으로 바뀜' : ' · 그대로') : ''}
        </Txt>
      </Card>
    </Screen>
  );
}
