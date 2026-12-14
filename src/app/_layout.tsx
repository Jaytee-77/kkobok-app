import { GowunBatang_700Bold } from '@expo-google-fonts/gowun-batang/700Bold';
import { NotoSansKR_400Regular } from '@expo-google-fonts/noto-sans-kr/400Regular';
import { NotoSansKR_500Medium } from '@expo-google-fonts/noto-sans-kr/500Medium';
import { NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr/700Bold';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { initAds } from '@/lib/ads';
import { track } from '@/lib/analytics';
import { AppProvider, useApp } from '@/lib/state';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate() {
  const { ready } = useApp();
  const [fontsLoaded] = useFonts({ GowunBatang_700Bold, NotoSansKR_400Regular, NotoSansKR_500Medium, NotoSansKR_700Bold });

  useEffect(() => {
    if (ready && fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [ready, fontsLoaded]);

  useEffect(() => {
    initAds();
  }, []);

  // 알림을 눌러 들어온 경우 → 등껍질 열기 화면
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const go = (r: Notifications.NotificationResponse | null) => {
      if (!r) return;
      const data = r.notification.request.content.data as { route?: string; kind?: string };
      track('notification_open', { kind: data?.kind ?? 'morning' });
      router.navigate((data?.route as '/') ?? '/');
      Notifications.clearLastNotificationResponseAsync().catch(() => {});
    };
    Notifications.getLastNotificationResponseAsync().then(go).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, []);

  if (!ready || !fontsLoaded) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.hanji } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      <Stack.Screen name="level-up" options={{ presentation: 'transparentModal', animation: 'fade' }} />
    </Stack>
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
