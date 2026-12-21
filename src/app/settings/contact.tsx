import * as Application from 'expo-application';
import * as Device from 'expo-device';
import * as MailComposer from 'expo-mail-composer';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Linking, Platform, Pressable, TextInput, View } from 'react-native';
import { BackHeader, Button, Card, ExpandIcon, Screen, SectionTitle, Txt } from '@/components/ui';
import { CONTACT_EMAIL } from '@/config';
import { colors, fonts } from '@/constants/theme';

const CATS = ['오류 신고', '제안', '광고·제휴', '기타'] as const;
const FAQ = [
  {
    q: '다른 앱과 사주가 달라요',
    a: '자시를 보는 법이나 태어난 지역 시각 보정이 앱마다 달라서 그래요. 설정 › 사주 계산 방식에서 바꿀 수 있어요.',
    to: '/settings/saju-method',
  },
  {
    q: '폰을 바꿨어요',
    a: "예전 폰에서 '데이터 옮기기'를 열어 QR이나 파일로 옮겨 주세요. 꼬복이 나이도 함께 옮겨져요.",
    to: '/settings/data-move',
  },
  {
    q: '아침 알림이 안 와요',
    a: '폰 설정에서 꼬복이 알림이 켜져 있는지, 배터리 절약 설정에서 꼬복이가 제외돼 있는지 확인해 주세요. 앱을 한 번 열면 알림이 다시 예약돼요.',
  },
] as const;

export default function Contact() {
  const [cat, setCat] = useState<(typeof CATS)[number]>('오류 신고');
  const [msg, setMsg] = useState('');
  const [withDevice, setWithDevice] = useState(true);
  const [open, setOpen] = useState<number | null>(null);

  const send = async () => {
    const device = withDevice ? `\n\n---\n기기: ${Device.modelName ?? '알 수 없음'} · ${Platform.OS} ${Device.osVersion ?? ''} · 앱 ${Application.nativeApplicationVersion ?? '1.0.0'}` : '';
    const subject = `[꼬복이 운세] ${cat}`;
    const body = `${msg}${device}`;
    if (Platform.OS !== 'web' && (await MailComposer.isAvailableAsync())) {
      await MailComposer.composeAsync({
        recipients: [CONTACT_EMAIL],
        subject,
        body,
      });
    } else {
      Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    }
  };

  return (
    <Screen header={<BackHeader title="문의하기" />}>
      <View style={{ gap: 8 }}>
        <SectionTitle serif={false}>자주 묻는 질문</SectionTitle>
        {FAQ.map((f, i) => (
          <Pressable key={f.q} accessibilityRole="button" accessibilityState={{ expanded: open === i }} onPress={() => setOpen(open === i ? null : i)}>
            <Card style={{ paddingVertical: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Txt size={15} weight="bold" style={{ flex: 1 }}>
                  {f.q}
                </Txt>
                <ExpandIcon open={open === i} />
              </View>
              {open === i ? (
                <>
                  <Txt size={14} color={colors.mutedDark}>
                    {f.a}
                  </Txt>
                  {'to' in f ? (
                    <Pressable accessibilityRole="link" onPress={() => router.push(f.to as '/settings/saju-method')}>
                      <Txt size={14} weight="bold" color={colors.pine}>
                        바로 가기 ›
                      </Txt>
                    </Pressable>
                  ) : null}
                </>
              ) : null}
            </Card>
          </Pressable>
        ))}
      </View>

      <View style={{ gap: 10 }}>
        <SectionTitle serif={false}>메일로 문의하기</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATS.map((c) => {
            const on = c === cat;
            return (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setCat(c)}
                style={{
                  height: 40,
                  paddingHorizontal: 14,
                  borderRadius: 20,
                  borderWidth: on ? 2 : 1,
                  borderColor: on ? colors.pine : colors.field,
                  backgroundColor: on ? colors.mint : colors.white,
                  justifyContent: 'center',
                }}
              >
                <Txt size={14} weight="bold">
                  {c}
                </Txt>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          accessibilityLabel="문의 내용"
          value={msg}
          onChangeText={setMsg}
          multiline
          placeholder="어떤 점이 궁금하거나 불편하셨나요?"
          placeholderTextColor="#A39C90"
          style={{
            minHeight: 130,
            textAlignVertical: 'top', includeFontPadding: false,
            borderWidth: 1.5,
            borderColor: colors.field,
            borderRadius: 14,
            backgroundColor: colors.white,
            padding: 12,
            fontFamily: fonts.sans,
            fontSize: 15,
            color: colors.ink,
          }}
        />
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: withDevice }} onPress={() => setWithDevice(!withDevice)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 5,
              borderWidth: 2,
              borderColor: colors.pine,
              backgroundColor: withDevice ? colors.pine : colors.white,
            }}
          />
          <Txt size={14}>기기 정보 함께 보내기 (기종, OS, 앱 버전)</Txt>
        </Pressable>
        <Button title="메일 앱으로 보내기" disabled={!msg.trim()} onPress={send} />
        <Txt size={12} color={colors.muted}>
          서버 없이 폰의 메일 앱으로 보내요. 답장은 보내신 메일 주소로 드려요.
        </Txt>
      </View>
    </Screen>
  );
}
