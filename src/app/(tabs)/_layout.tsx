import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { colors } from '@/constants/theme';
import { useApp } from '@/lib/state';

// 하단 메뉴바는 모든 화면에서 보이도록 루트 레이아웃(src/components/TabBar)에서 그려요.
export default function TabsLayout() {
  const { me } = useApp();
  if (!me) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.hanji },
      }}
      tabBar={() => null}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="saju" />
      <Tabs.Screen name="people" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
