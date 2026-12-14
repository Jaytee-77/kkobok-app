import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Button, Card, Group, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { adsModule, showAdPrivacyOptions } from '@/lib/ads';

export default function AdsSettings() {
  const [msg, setMsg] = useState<string | null>(null);
  const available = Boolean(adsModule());
  return (
    <Screen header={<BackHeader title="광고 설정" />}>
      <Card tone="mint" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Kkobok size={56} />
        <Txt size={14} style={{ flex: 1 }}>
          꼬복이는 광고 덕분에 무료로 운영돼요. 운세 화면에는 전면광고를 넣지 않아요.
        </Txt>
      </Card>
      <Group title="맞춤형 광고">
        <View style={{ padding: 16, gap: 10 }}>
          <Txt size={13} color={colors.muted}>
            광고는 구글 애드몹이 보여 줘요. 동의하면 관심사에 맞는 광고가, 거부하면 일반 광고가 나와요. 광고 수는 같아요.
          </Txt>
          <Button
            title="광고 동의 다시 선택하기"
            kind="outline"
            small
            onPress={async () => {
              const ok = await showAdPrivacyOptions();
              setMsg(ok ? '설정을 저장했어요.' : available ? '지금은 바꿀 수 있는 설정이 없어요.' : '광고는 앱 정식 빌드에서만 동작해요.');
            }}
          />
          {msg ? (
            <Txt size={12} color={colors.muted} center>
              {msg}
            </Txt>
          ) : null}
        </View>
      </Group>
      {Platform.OS === 'ios' ? (
        <Group title="iPhone 추적 허용">
          <View style={{ padding: 16 }}>
            <Txt size={14}>기기 설정 › 개인정보 보호 및 보안 › 추적에서 꼬복이의 추적 허용을 바꿀 수 있어요.</Txt>
          </View>
        </Group>
      ) : null}
      <Group title="쇼핑 추천 카드">
        <View style={{ padding: 16 }}>
          <Txt size={14}>‘오늘의 행운템’ 카드는 쿠팡 파트너스·애드픽 제휴 링크예요. 구매하면 꼬복이가 수수료를 받지만, 가격은 똑같아요. 맞춤형 광고 설정과는 별개예요.</Txt>
        </View>
      </Group>
    </Screen>
  );
}
