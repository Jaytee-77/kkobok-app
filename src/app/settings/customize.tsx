import React from 'react';
import { Pressable, View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Chip, Screen, SectionTitle, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { LEVELS, levelFor, UNLOCKS } from '@/lib/growth';
import { useApp } from '@/lib/state';
import type { Settings } from '@/lib/types';

type Opt<T> = { v: T; label: string; sub: string; swatch: string; needLevel: number };

export default function Customize() {
  const { settings, updateSettings, age, data } = useApp();
  const lv = levelFor(age).level;
  const sproutEarly = data.shareCount >= 3 || Boolean(data.invitedBy);
  const daysTo = (level: number) => LEVELS[level - 1].days - age;
  const unlocked = (need: number, early = false) => lv >= need || early;

  const widgetOpts: Opt<Settings['widgetTheme']>[] = [
    { v: 'basic', label: '기본', sub: '한지 바탕', swatch: colors.hanji, needLevel: 1 },
    { v: 'sprout', label: '새싹', sub: `Lv.${UNLOCKS.sproutTheme}에서 열림`, swatch: '#E3EFDF', needLevel: UNLOCKS.sproutTheme },
    { v: 'gold', label: '금빛', sub: `Lv.${UNLOCKS.goldTheme}에서 열림`, swatch: '#F3D88F', needLevel: UNLOCKS.goldTheme },
  ];
  const bgOpts: Opt<Settings['homeBg']>[] = [
    { v: 'basic', label: '기본', sub: '한지', swatch: colors.hanji, needLevel: 1 },
    { v: 'mint', label: '옅은 청자', sub: '기본 제공', swatch: colors.mint, needLevel: 1 },
    { v: 'palace', label: '궁궐', sub: `Lv.${UNLOCKS.palaceBg}에서 열림`, swatch: '#E9C9A8', needLevel: UNLOCKS.palaceBg },
  ];
  const widgetBg = { basic: colors.hanji, sprout: '#E3EFDF', gold: '#F3D88F' }[settings.widgetTheme];

  return (
    <Screen header={<BackHeader title="꼬복이 꾸미기" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Txt size={13} weight="bold" color={colors.pine}>
            꼬복이 Lv.{lv} · {age}살
          </Txt>
          <Txt size={14}>레벨이 오르면 새 테마와 말투가 열려요.</Txt>
        </View>
        <Kkobok mood="happy" stage={lv} size={72} />
      </View>

      <View style={{ gap: 8 }}>
        <SectionTitle serif={false}>위젯 미리보기</SectionTitle>
        <View style={{ height: 120, borderRadius: 24, backgroundColor: widgetBg, borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 }}>
          <Kkobok mood="hidden" size={88} />
          <View>
            <Txt size={15} weight="bold">
              금전운이 수상해요
            </Txt>
            <Txt size={13} color={colors.mutedDark}>
              눌러서 등껍질 열기
            </Txt>
          </View>
        </View>
      </View>

      <OptionGrid
        title="위젯 테마"
        options={widgetOpts}
        value={settings.widgetTheme}
        isOpen={(o) => unlocked(o.needLevel, o.v === 'sprout' && sproutEarly)}
        lockText={(o) => `${daysTo(o.needLevel)}일 남았어요`}
        onPick={(v) => updateSettings({ widgetTheme: v })}
      />
      <OptionGrid title="홈 배경" options={bgOpts} value={settings.homeBg} isOpen={(o) => unlocked(o.needLevel)} lockText={(o) => `${daysTo(o.needLevel)}일 남았어요`} onPick={(v) => updateSettings({ homeBg: v })} />

      <View style={{ gap: 8 }}>
        <SectionTitle serif={false}>꼬복이 말투</SectionTitle>
        <ToneCard on={settings.tone === 'basic'} title="기본 · 다정한 존댓말" sample='"오늘은 금전운이 좋아요. 미뤄 둔 정산을 해 보세요."' onPress={() => updateSettings({ tone: 'basic' })} />
        <ToneCard
          on={settings.tone === 'friend'}
          title="친근 · 친구 같은 반말"
          sample='"오늘 돈 들어올 날이야! 정산 미뤄 둔 거 있으면 지금 해."'
          locked={lv < UNLOCKS.friendTone ? `Lv.${UNLOCKS.friendTone} · ${daysTo(UNLOCKS.friendTone)}일 남았어요` : undefined}
          onPress={() => updateSettings({ tone: 'friend' })}
        />
      </View>
    </Screen>
  );
}

function OptionGrid<T extends string>({
  title,
  options,
  value,
  isOpen,
  lockText,
  onPick,
}: {
  title: string;
  options: Opt<T>[];
  value: T;
  isOpen: (o: Opt<T>) => boolean;
  lockText: (o: Opt<T>) => string;
  onPick: (v: T) => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <SectionTitle serif={false}>{title}</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {options.map((o) => {
          const open = isOpen(o);
          const on = o.v === value;
          return (
            <Pressable
              key={o.v}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled: !open }}
              disabled={!open}
              onPress={() => onPick(o.v)}
              style={{ width: '48%', flexGrow: 1, padding: 10, gap: 6, borderRadius: 16, borderWidth: on ? 2 : 1, borderStyle: open ? 'solid' : 'dashed', borderColor: on ? colors.pine : open ? colors.line : '#C9BFAA', backgroundColor: colors.white, opacity: open ? 1 : 0.7 }}
            >
              <View style={{ height: 56, borderRadius: 12, backgroundColor: o.swatch, borderWidth: 1, borderColor: colors.lineSoft }} />
              <Txt size={14} weight="bold">
                {o.label}
              </Txt>
              {open ? (
                <Txt size={12} color={colors.muted}>
                  {o.sub}
                </Txt>
              ) : (
                <Chip text={lockText(o)} tone="gold" />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ToneCard({ on, title, sample, locked, onPress }: { on: boolean; title: string; sample: string; locked?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on, disabled: !!locked }}
      disabled={!!locked}
      onPress={onPress}
      style={{ padding: 14, gap: 4, borderRadius: 16, borderWidth: on ? 2 : 1, borderColor: on ? colors.pine : colors.line, backgroundColor: colors.white, opacity: locked ? 0.7 : 1 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Txt size={15} weight="bold">
          {title}
        </Txt>
        {locked ? <Chip text={locked} tone="gold" /> : null}
      </View>
      <Txt size={14} color={colors.muted}>
        {sample}
      </Txt>
    </Pressable>
  );
}
