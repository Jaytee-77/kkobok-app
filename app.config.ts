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

// 애드몹 앱 ID. 출시 전 실제 값으로 바꾸세요. 기본값은 Google 공식 샘플(테스트) 앱 ID입니다.
const ADMOB_ANDROID_APP_ID = process.env.ADMOB_ANDROID_APP_ID ?? 'ca-app-pub-3940256099942544~3347511713';
const ADMOB_IOS_APP_ID = process.env.ADMOB_IOS_APP_ID ?? 'ca-app-pub-3940256099942544~1458002511';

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
        // 알림 오른쪽(또는 왼쪽)에 크게 보이는 꼬복이 얼굴 (Android)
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
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

export default config;
