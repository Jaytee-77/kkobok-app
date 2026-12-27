import fs from 'node:fs';
import path from 'node:path';
import type { ExpoConfig } from 'expo/config';

// Firebase(통계)는 google-services.json / GoogleService-Info.plist 를 프로젝트 루트에 넣었을 때만 켜집니다.
// 파일이 없으면 통계 모듈은 조용히 꺼진 상태(no-op)로 동작합니다.
const androidFirebaseFile = './google-services.json';
const iosFirebaseFile = './GoogleService-Info.plist';
const hasAndroidFirebase = fs.existsSync(path.join(__dirname, androidFirebaseFile));
const hasIosFirebase = fs.existsSync(path.join(__dirname, iosFirebaseFile));
const firebaseEnabled = hasAndroidFirebase || hasIosFirebase;

// 애드몹 ID는 admob.json 한 곳에서 관리합니다.
// ADS_LIVE=1 로 만든 빌드(eas.json › production)만 실제 광고를 쓰고, 나머지는 모두 Google 공식 테스트 광고를 씁니다.
type AdmobIds = { appId: string | null; banner: string | null; rewarded: string | null };
const admobIds: Record<'android' | 'ios', AdmobIds> = JSON.parse(fs.readFileSync(path.join(__dirname, 'admob.json'), 'utf8'));
const adsLive = process.env.ADS_LIVE === '1';
const TEST_PUBLISHER = '3940256099942544';

function assertLiveIds(platform: 'android' | 'ios') {
  const { appId, banner, rewarded } = admobIds[platform];
  const app = /^ca-app-pub-(\d{16})~\d{10}$/.exec(appId ?? '');
  const units = [banner, rewarded].map((u) => /^ca-app-pub-(\d{16})\/\d{10}$/.exec(u ?? ''));
  const fail = (why: string) => {
    throw new Error(`admob.json › ${platform}: ${why}`);
  };
  if (!app) fail('appId가 비었거나 형식이 달라요. 앱 ID에는 물결표(~)가 들어가요.');
  if (units.some((u) => !u)) fail('banner 또는 rewarded가 비었거나 형식이 달라요. 광고 단위 ID에는 빗금(/)이 들어가요.');
  if (app![1] === TEST_PUBLISHER) fail('테스트 ID로는 출시용 빌드를 만들 수 없어요.');
  if (units.some((u) => u![1] !== app![1])) fail('앱 ID와 광고 단위 ID의 게시자 번호가 서로 달라요.');
  if (banner === rewarded) fail('banner와 rewarded에 같은 ID가 들어 있어요.');
}
if (adsLive) assertLiveIds(process.env.EAS_BUILD_PLATFORM === 'ios' ? 'ios' : 'android');

const ADMOB_ANDROID_APP_ID = (adsLive && admobIds.android.appId) || `ca-app-pub-${TEST_PUBLISHER}~3347511713`;
const ADMOB_IOS_APP_ID = (adsLive && admobIds.ios.appId) || `ca-app-pub-${TEST_PUBLISHER}~1458002511`;

const config: ExpoConfig = {
  name: '꼬복이 운세',
  slug: 'kkobok-fortune',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'kkobok',
  userInterfaceStyle: 'light',
  backgroundColor: '#FBF7EE',
  ios: {
    bundleIdentifier: 'com.kkobok.fortune',
    supportsTablet: false,
    ...(hasIosFirebase ? { googleServicesFile: iosFirebaseFile } : {}),
    infoPlist: {
      NSCameraUsageDescription: '데이터 옮기기 QR을 찍을 때만 카메라를 사용해요.',
    },
  },
  android: {
    // 테스트 APK는 빌드 번호를 넣어 새 버전이 확실히 덮어 설치되게 해요. 출시 빌드 번호는 EAS가 관리해요.
    ...(process.env.TEST_BUILD_NUMBER ? { versionCode: Number(process.env.TEST_BUILD_NUMBER) } : {}),
    package: 'com.kkobok.fortune',
    adaptiveIcon: {
      backgroundColor: '#FBF7EE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    permissions: ['CAMERA'],
    blockedPermissions: ['android.permission.SCHEDULE_EXACT_ALARM', 'android.permission.USE_EXACT_ALARM'],
    ...(hasAndroidFirebase ? { googleServicesFile: androidFirebaseFile } : {}),
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FBF7EE',
        image: './assets/images/splash-icon.png',
        imageWidth: 180,
      },
    ],
    'expo-font',
    'expo-secure-store',
    'expo-mail-composer',
    'expo-sharing',
    ['expo-camera', { cameraPermission: '데이터 옮기기 QR을 찍을 때만 카메라를 사용해요.', recordAudioAndroid: false }],
    [
      'expo-notifications',
      {
        icon: './assets/images/notification-icon.png',
        // 알림 오른쪽(또는 왼쪽)에 크게 보이는 꼬복이 등껍질 (Android)
        largeIcon: './assets/images/notification-large-icon.png',
        color: '#2F6F5E',
      },
    ],
    [
      'expo-widgets',
      {
        enableAndroid: true,
        widgets: [
          {
            name: 'KkobokWidget',
            displayName: '꼬복이 오늘의 운세',
            description: '등껍질 속 오늘의 운세 힌트를 보여 줘요',
            ios: null,
            android: { minWidth: 250, minHeight: 110, targetCellWidth: 4, targetCellHeight: 2, resizeMode: 'horizontal' },
          },
        ],
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: ADMOB_ANDROID_APP_ID,
        iosAppId: ADMOB_IOS_APP_ID,
        delayAppMeasurementInit: true,
        userTrackingUsageDescription: '관심사에 맞는 광고를 보여 드리는 데에만 사용해요.',
      },
    ],
    ...(firebaseEnabled ? ['@react-native-firebase/app', '@react-native-firebase/analytics'] : []),
  ],
  extra: {
    firebaseEnabled,
    // null 이면 앱이 테스트 광고 단위를 씁니다.
    adUnits: adsLive ? { android: admobIds.android, ios: admobIds.ios } : null,
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
