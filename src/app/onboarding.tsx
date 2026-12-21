import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { BirthForm, emptyBirthForm, validateBirthForm, type BirthFormValue } from '@/components/BirthForm';
import { Kkobok } from '@/components/Kkobok';
import { Bubble, Button, Card, ExpandIcon, Screen, Txt } from '@/components/ui';
import { colors, fonts } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { isValidInviteCode } from '@/lib/referrer';
import { useApp } from '@/lib/state';
import { newId } from '@/lib/storage';

export default function Onboarding() {
  const { saveMe, me, updateData, data } = useApp();
  const [form, setForm] = useState<BirthFormValue>(
    me
      ? {
          name: me.name,
          birth: me.birth,
          gender: me.gender,
          regionId: me.regionId,
        }
      : emptyBirthForm(),
  );
  const [error, setError] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState('');

  const submit = async () => {
    const err = validateBirthForm(form);
    if (err) return setError(err);
    if (invite && !isValidInviteCode(invite)) return setError('초대 코드는 BOK-로 시작하는 8자리예요.');
    await saveMe({
      id: me?.id ?? newId(),
      name: form.name.trim(),
      birth: form.birth,
      gender: form.gender,
      regionId: form.regionId,
      createdAt: me?.createdAt ?? Date.now(),
    });
    if (invite && !data.invitedBy) {
      await updateData((d) => ({
        ...d,
        invitedBy: invite.trim().toUpperCase(),
      }));
      track('invite_install', { source: 'code' });
    }
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen contentStyle={{ paddingTop: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Kkobok mood="happy" size={92} />
          <Bubble>안녕하세요, 꼬복이예요! 생일을 알려 주시면 매일 아침 운세를 챙겨 드릴게요.</Bubble>
        </View>
        <Txt serif size={26}>
          나를 소개해 주세요
        </Txt>
        <BirthForm value={form} onChange={setForm} mode="me" />

        {!inviteOpen ? (
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: false }} onPress={() => setInviteOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Txt size={14} color={colors.pine} weight="bold">
              친구에게 받은 초대 코드가 있어요
            </Txt>
            <ExpandIcon open={false} color={colors.pine} />
          </Pressable>
        ) : (
          <View style={{ gap: 6 }}>
            <Txt size={14} weight="bold">
              초대 코드
            </Txt>
            <TextInput
              accessibilityLabel="초대 코드"
              value={invite}
              onChangeText={(t) => setInvite(t.toUpperCase().slice(0, 8))}
              autoCapitalize="characters"
              placeholder="BOK-7Q2K"
              placeholderTextColor="#A39C90"
              style={{
                height: 48,
                borderWidth: 1.5,
                borderColor: colors.field,
                borderRadius: 14,
                backgroundColor: colors.white,
                paddingHorizontal: 12,
                includeFontPadding: false,
                paddingVertical: 0,
                textAlignVertical: 'center',
                fontFamily: fonts.sans,
                fontSize: 16,
                color: colors.ink,
              }}
            />
          </View>
        )}

        <Card tone="mint" style={{ gap: 8 }}>
          <Txt size={13}>생일과 이름은 이 폰에만 암호화해서 저장돼요. 가입도 없어요.</Txt>
          <View
            style={{
              borderTopWidth: 1,
              borderTopColor: '#C9E0D6',
              paddingTop: 8,
            }}
          >
            <Txt size={12} color={colors.mutedDark}>
              서비스 개선을 위해 연령대·성별·사용 기록을 익명 통계로 모아요. 설정에서 끌 수 있어요.
            </Txt>
          </View>
        </Card>

        {error ? (
          <Txt size={14} color={colors.danger} weight="bold">
            {error}
          </Txt>
        ) : null}
        <Button title={me ? '저장하기' : '꼬복이와 시작하기'} onPress={submit} />
        {me ? <Button title="취소" kind="outline" onPress={() => router.back()} /> : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}
