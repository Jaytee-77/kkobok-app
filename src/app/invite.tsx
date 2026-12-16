import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Bar, Button, Card, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { inviteLink } from '@/lib/referrer';
import { useApp } from '@/lib/state';

export default function Invite() {
  const { data, updateData } = useApp();
  const [copied, setCopied] = useState(false);
  const link = inviteLink(data.inviteCode);
  const done = Math.min(3, data.shareCount);

  const shareText = async () => {
    const r = await Share.share({
      message: `매일 아침 등껍질 속 운세를 들고 오는 꼬복이! 가입 없이 생일만 넣으면 돼. 초대 코드 ${data.inviteCode}\n${link}`,
    });
    if (r.action === Share.sharedAction) {
      track('share_card', { type: 'invite_text' });
      await updateData((d) => ({ ...d, shareCount: d.shareCount + 1 }));
    }
  };

  return (
    <Screen header={<BackHeader title="친구에게 꼬복이 소개하기" />}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Kkobok mood="happy" stage={3} size={150} />
        <Txt serif size={24} center>
          친구도 꼬복이를 만나면{'\n'}둘 다 선물을 받아요
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1 }}>
          <Txt size={12} weight="bold" color={colors.pine}>
            보내는 나
          </Txt>
          <Txt size={14}>3번 공유하면 위젯 테마 ‘새싹’을 먼저 받아요</Txt>
        </Card>
        <Card style={{ flex: 1 }}>
          <Txt size={12} weight="bold" color={colors.pine}>
            받는 친구
          </Txt>
          <Txt size={14}>초대로 오면 위젯 테마 ‘새싹’을 바로 열어 줘요</Txt>
        </Card>
      </View>
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt size={13} weight="bold">
            공유 {done}/3번
          </Txt>
          <Txt size={13} color={colors.muted}>
            {done >= 3 ? '보상을 받았어요' : `${3 - done}번 남았어요`}
          </Txt>
        </View>
        <Bar ratio={done / 3} color={colors.gold} height={10} />
      </View>
      <Card tone="mint" style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Txt size={12} color={colors.muted}>
            내 초대 코드
          </Txt>
          <Txt size={20} weight="bold" style={{ letterSpacing: 2 }}>
            {data.inviteCode}
          </Txt>
        </View>
        <Button
          title={copied ? '복사됨' : '복사'}
          kind="outline"
          small
          onPress={async () => {
            await Clipboard.setStringAsync(data.inviteCode);
            setCopied(true);
          }}
        />
      </Card>
      <Button title="카카오톡·메시지로 보내기" kind="kakao" onPress={shareText} />
      <Button title="인스타 스토리 카드 만들기" kind="outline" chevron onPress={() => router.push('/share?type=today')} />
      <Txt size={12} color={colors.muted} center>
        Android는 설치 링크로 자동 확인, iPhone은 첫 화면에서 초대 코드를 입력해요.
      </Txt>
    </Screen>
  );
}
