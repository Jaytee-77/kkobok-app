import { router, usePathname } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '@/constants/theme';
import { Txt } from './ui';

const ICONS: Record<string, (c: string) => React.ReactNode> = {
  index: (c) => (
    <>
      <Circle cx={12} cy={12} r={4} stroke={c} strokeWidth={2} fill="none" />
      <Path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke={c} strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  saju: (c) => (
    <>
      <Rect x={3} y={4} width={18} height={16} rx={2} stroke={c} strokeWidth={2} fill="none" />
      <Path d="M7.5 4v16M12 4v16M16.5 4v16" stroke={c} strokeWidth={2} />
    </>
  ),
  people: (c) => (
    <>
      <Circle cx={9} cy={8} r={3.5} stroke={c} strokeWidth={2} fill="none" />
      <Path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5" stroke={c} strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={17} cy={9} r={2.5} stroke={c} strokeWidth={2} fill="none" />
      <Path d="M17 14.5c2.3 0 4 1.5 4.5 4" stroke={c} strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  settings: (c) => (
    <>
      <Circle cx={12} cy={12} r={3} stroke={c} strokeWidth={2} fill="none" />
      <Path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4L5.3 5.3" stroke={c} strokeWidth={2} strokeLinecap="round" />
    </>
  ),
};
const LABELS: Record<string, string> = {
  index: '오늘',
  saju: '내 사주',
  people: '사람들',
  settings: '설정',
};

const TABS = [
  { name: 'index', href: '/' },
  { name: 'saju', href: '/saju' },
  { name: 'people', href: '/people' },
  { name: 'settings', href: '/settings' },
] as const;

/** 지금 화면이 어느 탭에 속하는지 */
function tabOf(path: string): (typeof TABS)[number]['name'] {
  if (path.startsWith('/saju')) return 'saju';
  if (path.startsWith('/people') || path.startsWith('/person-edit')) return 'people';
  if (path.startsWith('/settings') || path.startsWith('/invite') || path.startsWith('/onboarding')) return 'settings';
  return 'index';
}

/** 하단 메뉴바: 탭 화면뿐 아니라 모든 하위 화면에서도 항상 보여요. */
export function TabBar() {
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const active = tabOf(path);
  return (
    <View
      style={{
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: colors.line,
        backgroundColor: colors.white,
        paddingBottom: insets.bottom,
        height: 64 + insets.bottom,
      }}
    >
      {TABS.map((t) => {
        const on = active === t.name;
        const c = on ? colors.pine : colors.muted;
        return (
          <Pressable
            key={t.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={LABELS[t.name]}
            onPress={() => {
              if (path !== t.href) router.navigate(t.href);
            }}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24">
              {ICONS[t.name]?.(c)}
            </Svg>
            <Txt size={12} weight={on ? 'bold' : 'regular'} color={c} lh={16}>
              {LABELS[t.name]}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
