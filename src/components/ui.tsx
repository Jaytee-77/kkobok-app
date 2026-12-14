import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts } from '@/constants/theme';

/* ---------- 글자 ---------- */
type TxtProps = TextProps & { size?: number; weight?: 'regular' | 'medium' | 'bold'; serif?: boolean; color?: string; center?: boolean; lh?: number };
export function Txt({ size = 15, weight = 'regular', serif, color = colors.ink, center, lh, style, ...rest }: TxtProps) {
  const fontFamily = serif ? fonts.serif : weight === 'bold' ? fonts.sansBold : weight === 'medium' ? fonts.sansMedium : fonts.sans;
  return (
    <Text
      {...rest}
      style={[{ fontFamily, fontSize: size, color, lineHeight: lh ?? Math.round(size * (serif ? 1.3 : 1.55)), textAlign: center ? 'center' : undefined }, style]}
    />
  );
}

/* ---------- 화면 틀 ---------- */
export function Screen({
  children,
  scroll = true,
  padded = true,
  bg = colors.hanji,
  contentStyle,
  header,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  bg?: string;
  contentStyle?: StyleProp<ViewStyle>;
  header?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const inner = [padded && { paddingHorizontal: 20 }, { paddingBottom: 32, gap: 20 }, contentStyle];
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top }}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={inner} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </View>
  );
}

export function BackHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="뒤로"
        hitSlop={8}
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
      >
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path d="M15 5l-7 7 7 7" stroke={colors.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Pressable>
      <Txt size={18} weight="bold" style={{ flex: 1 }}>
        {title}
      </Txt>
      {right}
    </View>
  );
}

/* ---------- 카드·섹션 ---------- */
export function Card({ children, style, tone = 'white' }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; tone?: 'white' | 'mint' | 'gold' | 'ink' | 'danger' }) {
  const toneStyle: ViewStyle =
    tone === 'mint'
      ? { backgroundColor: colors.mint, borderWidth: 0 }
      : tone === 'gold'
        ? { backgroundColor: colors.goldTint, borderColor: colors.gold, borderWidth: 1.5 }
        : tone === 'ink'
          ? { backgroundColor: colors.ink, borderWidth: 0 }
          : tone === 'danger'
            ? { backgroundColor: colors.dangerTint, borderWidth: 0 }
            : { backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1 };
  return <View style={[styles.card, toneStyle, style]}>{children}</View>;
}

export function SectionTitle({ children, serif = true }: { children: React.ReactNode; serif?: boolean }) {
  return serif ? (
    <Txt serif size={21}>
      {children}
    </Txt>
  ) : (
    <Txt size={13} weight="bold" color={colors.pine} style={{ paddingHorizontal: 4 }}>
      {children}
    </Txt>
  );
}

/* ---------- 버튼 ---------- */
type BtnProps = Omit<PressableProps, 'style' | 'children'> & { title: string; kind?: 'primary' | 'outline' | 'gold' | 'danger' | 'kakao'; style?: StyleProp<ViewStyle>; small?: boolean };
export function Button({ title, kind = 'primary', style, small, disabled, ...rest }: BtnProps) {
  const bg = { primary: colors.pine, outline: colors.white, gold: colors.gold, danger: colors.danger, kakao: '#FEE500' }[kind];
  const fg = { primary: colors.white, outline: colors.pine, gold: colors.ink, danger: colors.white, kakao: colors.ink }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [
        styles.btn,
        { height: small ? 44 : 54, backgroundColor: bg, borderWidth: kind === 'outline' ? 1.5 : 0, borderColor: colors.pine, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <Txt size={small ? 15 : 16} weight="bold" color={fg}>
        {title}
      </Txt>
    </Pressable>
  );
}

/* ---------- 스위치 ---------- */
export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      hitSlop={8}
      style={{ width: 48, height: 28, borderRadius: 14, padding: 3, backgroundColor: value ? colors.pine : '#C9BFAA', justifyContent: 'center' }}
    >
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white, marginLeft: value ? 20 : 0 }} />
    </Pressable>
  );
}

/* ---------- 목록 행 ---------- */
export function Row({
  title,
  sub,
  value,
  right,
  onPress,
  last,
  danger,
}: {
  title: string;
  sub?: string;
  value?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
  danger?: boolean;
}) {
  const content = (
    <>
      <View style={{ flex: 1 }}>
        <Txt size={15} weight="medium" color={danger ? colors.danger : colors.ink}>
          {title}
        </Txt>
        {sub ? (
          <Txt size={13} color={colors.muted}>
            {sub}
          </Txt>
        ) : null}
      </View>
      {value ? (
        <Txt size={14} color={colors.muted}>
          {value}
        </Txt>
      ) : null}
      {right}
      {onPress && !right ? <Chevron /> : null}
    </>
  );
  const style = [styles.row, !last && { borderBottomWidth: 1, borderBottomColor: colors.lineSoft }];
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [style, pressed && { backgroundColor: '#FAF6EC' }]}>
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

export function Group({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <View style={{ gap: 8 }}>
      <SectionTitle serif={false}>{title}</SectionTitle>
      <View style={{ backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1, borderRadius: 18, overflow: 'hidden' }}>{children}</View>
      {note ? (
        <Txt size={12} color={colors.muted} style={{ paddingHorizontal: 4 }}>
          {note}
        </Txt>
      ) : null}
    </View>
  );
}

export function Chevron({ color = '#9A938A' }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24">
      <Path d="M9 5l7 7-7 7" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Chip({ text, tone = 'mint' }: { text: string; tone?: 'mint' | 'gold' | 'line' }) {
  const bg = tone === 'mint' ? colors.mint : tone === 'gold' ? colors.goldTint : 'transparent';
  const fg = tone === 'gold' ? '#8A6216' : tone === 'line' ? colors.muted : colors.pine;
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, borderWidth: tone === 'line' ? 1 : 0, borderColor: '#C9BFAA' }}>
      <Txt size={12} weight="bold" color={fg}>
        {text}
      </Txt>
    </View>
  );
}

export function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 18, borderBottomLeftRadius: 4, padding: 12 }}>
      {typeof children === 'string' ? <Txt size={14}>{children}</Txt> : children}
    </View>
  );
}

export function Bar({ ratio, color = colors.pine, height = 8 }: { ratio: number; color?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: colors.lineSoft }}>
      <View style={{ width: `${Math.max(0, Math.min(1, ratio)) * 100}%`, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export const textStyle = (size: number, weight: 'regular' | 'medium' | 'bold' = 'regular'): TextStyle => ({
  fontFamily: weight === 'bold' ? fonts.sansBold : weight === 'medium' ? fonts.sansMedium : fonts.sans,
  fontSize: size,
  color: colors.ink,
});

const styles = StyleSheet.create({
  card: { borderRadius: 18, padding: 16, gap: 10 },
  btn: { borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, paddingHorizontal: 16, paddingVertical: 10 },
});
