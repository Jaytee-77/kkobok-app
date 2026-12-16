import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Button, Card, Chevron, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { cancelAll } from '@/lib/notifications';
import { useApp } from '@/lib/state';

export default function DeleteData() {
  const { wipe, age, people } = useApp();
  const [agreed, setAgreed] = useState(false);
  const doWipe = async () => {
    await cancelAll();
    await wipe();
    router.replace('/onboarding');
  };
  return (
    <Screen header={<BackHeader title="모든 데이터 지우기" />}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Kkobok mood="worry" size={120} />
        <Txt serif size={24} center>
          모든 데이터를 지울까요?
        </Txt>
        <Txt size={14} color={colors.muted} center>
          지운 데이터는 되돌릴 수 없어요.
        </Txt>
      </View>
      <Card>
        <Txt size={13} weight="bold" color={colors.danger}>
          지워지는 것
        </Txt>
        <Txt size={14}>· 내 정보와 사주 계산 설정</Txt>
        <Txt size={14}>· 저장한 사람 {people.length}명과 궁합 기록</Txt>
        <Txt size={14}>· 꼬복이 {age}살 성장 기록과 해금한 테마</Txt>
        <Txt size={14}>· 운세 기록과 예약된 알림</Txt>
        <Txt size={12} color={colors.muted}>
          이미 보낸 익명 통계는 개인을 알아볼 수 없는 형태라 앱에서 지울 수 없어요. 앞으로의 전송은 멈춰요.
        </Txt>
      </Card>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/settings/data-move')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: colors.mint,
          borderRadius: 14,
          padding: 14,
        }}
      >
        <Txt size={14} style={{ flex: 1 }}>
          지우기 전에 ‘데이터 옮기기’로 백업해 둘 수 있어요
        </Txt>
        <Chevron color={colors.pine} />
      </Pressable>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed }} onPress={() => setAgreed(!agreed)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            borderWidth: 2,
            borderColor: colors.danger,
            backgroundColor: agreed ? colors.danger : colors.white,
          }}
        />
        <Txt size={14} style={{ flex: 1 }}>
          꼬복이가 {age}살까지 자란 기록도 사라진다는 걸 확인했어요
        </Txt>
      </Pressable>
      <Button title="모두 지우기" kind="danger" disabled={!agreed} onPress={doWipe} />
      <Button title="취소" kind="outline" onPress={() => router.back()} />
    </Screen>
  );
}
