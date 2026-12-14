import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useApp } from '@/lib/state';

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
const LABELS: Record<string, string> = { index: '오늘', saju: '내 사주', people: '사람들', settings: '설정' };

export default function TabsLayout() {
  const { me } = useApp();
  const insets = useSafeAreaInsets();
  if (!me) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.hanji } }}
      tabBar={({ state, navigateToTab }) => (
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white, paddingBottom: insets.bottom, height: 64 + insets.bottom }}>
          {state.routes.map((r, i) => {
            const on = state.index === i;
            const c = on ? colors.pine : colors.muted;
            return (
              <Pressable
                key={r.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={LABELS[r.name]}
                onPress={() => navigateToTab(r.key)}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}
              >
                <Svg width={22} height={22} viewBox="0 0 24 24">
                  {ICONS[r.name]?.(c)}
                </Svg>
                <Txt size={12} weight={on ? 'bold' : 'regular'} color={c} lh={16}>
                  {LABELS[r.name]}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="saju" />
      <Tabs.Screen name="people" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
