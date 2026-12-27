import { GowunBatang_700Bold } from '@expo-google-fonts/gowun-batang/700Bold';
import { NotoSansKR_400Regular } from '@expo-google-fonts/noto-sans-kr/400Regular';
import { NotoSansKR_500Medium } from '@expo-google-fonts/noto-sans-kr/500Medium';
import { NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr/700Bold';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabBar } from '@/components/TabBar';
import { colors } from '@/constants/theme';
import { initAds } from '@/lib/ads';
import { track } from '@/lib/analytics';
import { AppProvider, useApp } from '@/lib/state';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { ready, me } = useApp();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const [fontsLoaded] = useFonts({
    GowunBatang_700Bold,
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_700Bold,
  });

  useEffect(() => {
    if (ready && fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [ready, fontsLoaded]);

  useEffect(() => {
    initAds();
  }, []);

  // 알림을 눌러 들어온 경우 → 등껍질 열기 또는 월운세 화면. 화면이 준비된 뒤에 옮겨야 앱이 꺼져 있었어도 제대로 열려요.
  const appReady = ready && fontsLoaded;
  useEffect(() => {
    if (Platform.OS === 'web' || !appReady) return;
    const go = (r: Notifications.NotificationResponse | null) => {
      if (!r) return;
      const data = r.notification.request.content.data as {
        route?: string;
        kind?: string;
      };
      track('notification_open', { kind: data?.kind ?? 'morning' });
      router.navigate((data?.route as '/') ?? '/');
      Notifications.clearLastNotificationResponseAsync().catch(() => {});
    };
    Notifications.getLastNotificationResponseAsync()
      .then(go)
      .catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, [appReady]);

  if (!ready || !fontsLoaded) return null;
  // 처음 등록 중이거나 성장 축하 팝업일 때만 메뉴바를 숨겨요.
  const showTabBar = Boolean(me) && path !== '/level-up';
  return (
    <View style={{ flex: 1, backgroundColor: colors.hanji }}>
      {/* 첫 등록 화면엔 메뉴바가 없어서, 맨 아래 버튼이 폰의 내비게이션 바에 가리지 않게 그만큼 띄워요. */}
      <View style={{ flex: 1, paddingBottom: me ? 0 : insets.bottom }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.hanji },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="level-up" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        </Stack>
      </View>
      {showTabBar ? <TabBar /> : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Gate />
      </AppProvider>
    </SafeAreaProvider>
  );
}
