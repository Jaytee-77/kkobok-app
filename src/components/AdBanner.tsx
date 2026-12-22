import React from 'react';
import { View } from 'react-native';
import { colors } from '@/constants/theme';
import { adsModule, bannerUnitId, useAdsReady } from '@/lib/ads';
import { Txt } from './ui';

/** 애드몹 배너. 개발 빌드가 아닌 곳(Expo Go·웹)에서는 자리만 표시합니다. */
export function AdBanner() {
  const ready = useAdsReady();
  const m = adsModule();
  const unit = bannerUnitId();
  if (m && unit) {
    if (!ready) return null;
    const { BannerAd, BannerAdSize } = m;
    return (
      <View style={{ alignItems: 'center' }}>
        <BannerAd unitId={unit} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
      </View>
    );
  }
  if (!__DEV__) return null;
  return (
    <View style={{ alignSelf: 'center', width: 320, height: 50, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#C9BFAA', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={12} color={colors.muted}>
        광고 · 애드몹 배너 (개발 빌드에서 표시)
      </Txt>
    </View>
  );
}
