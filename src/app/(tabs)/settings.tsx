import * as Application from 'expo-application';
import { router } from 'expo-router';
import * as StoreReview from 'expo-store-review';
import React, { useState } from 'react';
import { Linking, Modal, Platform, Pressable, View } from 'react-native';
import { DebugTools } from '@/components/DebugTools'; // [테스트 전용] 출시 전 삭제
import { Kkobok } from '@/components/Kkobok';
import { Button, Chevron, Chip, ExpandIcon, Group, Row, Screen, Toggle, Txt } from '@/components/ui';
import { APP_STORE_URL, PLAY_STORE_URL } from '@/config';
import { colors } from '@/constants/theme';
import { levelFor, UNLOCKS } from '@/lib/growth';
import { notificationPermission, requestNotificationPermission } from '@/lib/notifications';
import { regionById } from '@/lib/regions';
import { formatMinutes } from '@/lib/saju';
import { useApp } from '@/lib/state';

const BOUNDARY_LABEL = {
  midnight: '자정 기준',
  jasi: '자시부터 다음 날',
  splitJasi: '야자시·조자시',
} as const;
const THEME_LABEL = { basic: '기본', sprout: '새싹', gold: '금빛' } as const;
const BG_LABEL = { basic: '기본', mint: '옅은 청자', palace: '궁궐' } as const;

export default function SettingsTab() {
  const { me, settings, updateSettings, age, data } = useApp();
  const [timeOpen, setTimeOpen] = useState(false);
  if (!me) return null;
  const lv = levelFor(age).level;
  const b = me.birth;

  const ensurePermission = async () => {
    if ((await notificationPermission()) === 'granted') return true;
    return requestNotificationPermission();
  };

  const review = async () => {
    if (await StoreReview.hasAction()) return StoreReview.requestReview();
    Linking.openURL(Platform.OS === 'ios' ? APP_STORE_URL : PLAY_STORE_URL);
  };

  return (
    <Screen contentStyle={{ paddingTop: 12, paddingHorizontal: 16, gap: 22 }}>
      <Txt serif size={26} style={{ paddingHorizontal: 4 }}>
        설정
      </Txt>

      <DebugTools />

      <Group title="내 정보">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/onboarding')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 14,
            borderBottomWidth: 1,
            borderBottomColor: colors.lineSoft,
          }}
        >
          <Kkobok size={56} stage={lv} />
          <View style={{ flex: 1 }}>
            <Txt size={16} weight="bold">
              {me.name}
            </Txt>
            <Txt size={13} color={colors.muted}>
              {b.year}.{String(b.month).padStart(2, '0')}.{String(b.day).padStart(2, '0')} {b.timeUnknown ? '시각 모름' : formatMinutes(b.hour * 60 + b.minute)} · {b.isLunar ? '음력' : '양력'} ·{' '}
              {me.gender === 'female' ? '여' : '남'} · {regionById(me.regionId).name.split(' ')[0]}
            </Txt>
          </View>
          <Txt size={14} weight="bold" color={colors.pine}>
            수정
          </Txt>
          <Chevron color={colors.pine} />
        </Pressable>
        <Row title="자시 보는 법" sub="밤 11시~자정 출생일 때 적용" value={BOUNDARY_LABEL[settings.dayBoundary]} onPress={() => router.push('/settings/saju-method')} />
        <Row title="태어난 지역 시각 보정" sub="경도에 맞춰 출생 시각을 보정" value={settings.trueSolar ? '켜짐' : '꺼짐'} onPress={() => router.push('/settings/saju-method')} last />
      </Group>

      <Group title="알림">
        <Row
          title="매일 운세 알림"
          sub="꼬복이가 오늘 운세를 들고 와요"
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="알림 시각 바꾸기"
                onPress={() => setTimeOpen(true)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 2,
                  borderWidth: 1,
                  borderColor: colors.field,
                  borderRadius: 10,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}
              >
                <Txt size={14} color={colors.pine} weight="bold">
                  {formatMinutes(settings.morningHour * 60 + settings.morningMinute)}
                </Txt>
                <ExpandIcon open={timeOpen} color={colors.pine} />
              </Pressable>
              <Toggle
                value={settings.morningOn}
                label="매일 운세 알림"
                onChange={async (v) =>
                  updateSettings({
                    morningOn: v ? await ensurePermission() : false,
                  })
                }
              />
            </View>
          }
        />
        <Row
          title="저녁 내일 미리보기"
          sub={lv >= UNLOCKS.eveningPreview ? '밤 9시, 하루 한 번만' : 'Lv.2에 열려요'}
          right={
            lv >= UNLOCKS.eveningPreview ? (
              <Toggle
                value={settings.eveningOn}
                label="저녁 내일 미리보기"
                onChange={async (v) =>
                  updateSettings({
                    eveningOn: v ? await ensurePermission() : false,
                  })
                }
              />
            ) : (
              <Chip text="잠김" tone="gold" />
            )
          }
        />
        <Row title="월운세 공개 알림" sub="매달 말일 낮 12시, 다음 달 운세가 열릴 때" right={<Toggle value={settings.monthlyOn} label="월운세 공개 알림" onChange={(v) => updateSettings({ monthlyOn: v })} />} />
        <Row title="성장·기념일 알림" sub="레벨 업, 100일 같은 날" right={<Toggle value={settings.growthOn} label="성장·기념일 알림" onChange={(v) => updateSettings({ growthOn: v })} />} last />
      </Group>

      <Group title="꼬복이 꾸미기">
        <Row title="위젯 테마" value={THEME_LABEL[settings.widgetTheme]} onPress={() => router.push('/settings/customize')} />
        <Row title="말투" value={settings.tone === 'friend' ? '친근' : '기본'} onPress={() => router.push('/settings/customize')} />
        <Row title="홈 배경" value={BG_LABEL[settings.homeBg]} onPress={() => router.push('/settings/customize')} last />
      </Group>

      <Group title="개인정보와 데이터" note="생일·이름·저장한 사람들은 이 폰에만 있어요. 통계에는 연령대·성별·사용 기록만 담기고, 사용자 ID나 광고식별자는 보내지 않아요.">
        <Row
          title="익명 통계 보내기"
          sub={settings.statsOn ? '연령대·성별·사용 기록을 모아 앱을 개선해요' : '꺼짐 · 통계를 보내지 않아요'}
          right={<Toggle value={settings.statsOn} label="익명 통계 보내기" onChange={(v) => updateSettings({ statsOn: v })} />}
        />
        <Row title="맞춤형 광고 설정" sub="광고 동의 창을 다시 열어요" onPress={() => router.push('/settings/ads')} />
        <Row title="데이터 옮기기" sub="QR이나 파일로 새 폰에 옮겨요" onPress={() => router.push('/settings/data-move')} />
        <Row title="모든 데이터 지우기" sub="저장한 사람들과 기록까지 지워져요" danger onPress={() => router.push('/settings/delete-data')} last />
      </Group>

      <Group title="함께하기">
        <Row
          title="친구에게 꼬복이 소개하기"
          sub={data.shareCount >= 3 ? '새싹 테마 보상을 받았어요' : `공유 ${Math.min(3, data.shareCount)}/3 · 3번이면 새싹 테마를 먼저 받아요`}
          onPress={() => router.push('/invite')}
        />
        <Row title="스토어에 리뷰 남기기" onPress={review} last />
      </Group>

      <Group title="정보">
        <Row title="개인정보처리방침" onPress={() => router.push('/settings/privacy')} />
        <Row title="이용약관" onPress={() => router.push('/settings/terms')} />
        <Row title="문의하기" onPress={() => router.push('/settings/contact')} />
        <Row title="버전" value={`${Application.nativeApplicationVersion ?? '1.0.0'} (${Application.nativeBuildVersion ?? '웹'})`} last />
      </Group>

      <TimeModal
        open={timeOpen}
        hour={settings.morningHour}
        minute={settings.morningMinute}
        onClose={() => setTimeOpen(false)}
        onSave={(h, m) => {
          setTimeOpen(false);
          updateSettings({ morningHour: h, morningMinute: m });
        }}
      />
    </Screen>
  );
}

function Step({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 52,
        height: 44,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: colors.field,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
      }}
    >
      <Txt size={20}>{label.includes('올') ? '+' : '−'}</Txt>
    </Pressable>
  );
}

function TimeModal({ open, hour, minute, onClose, onSave }: { open: boolean; hour: number; minute: number; onClose: () => void; onSave: (h: number, m: number) => void }) {
  const [h, setH] = useState(hour);
  const [m, setM] = useState(minute);
  const pm = h >= 12;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const setAmPm = (toPm: boolean) => setH((h % 12) + (toPm ? 12 : 0));
  const stepHour = (d: number) => setH((((h % 12) + d + 12) % 12) + (pm ? 12 : 0)); // 오전/오후는 그대로 두고 1~12시만 바꿔요
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} onShow={() => (setH(hour), setM(minute))}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(31,42,46,0.4)',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View
          style={{
            backgroundColor: colors.hanji,
            borderRadius: 24,
            padding: 20,
            gap: 16,
          }}
        >
          <Txt size={17} weight="bold">
            운세 알림 시각
          </Txt>
          <View
            accessibilityRole="radiogroup"
            style={{
              flexDirection: 'row',
              backgroundColor: colors.lineSoft,
              borderRadius: 14,
              padding: 4,
              gap: 4,
            }}
          >
            {[false, true].map((isPm) => {
              const on = pm === isPm;
              return (
                <Pressable
                  key={String(isPm)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => setAmPm(isPm)}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: on ? colors.white : 'transparent',
                    borderWidth: on ? 1.5 : 0,
                    borderColor: colors.pine,
                  }}
                >
                  <Txt size={16} weight="bold" color={on ? colors.pine : colors.muted}>
                    {isPm ? '오후' : '오전'}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <Spinner label="시" value={`${h12}`} onDown={() => stepHour(-1)} onUp={() => stepHour(1)} />
            <Txt serif size={36} style={{ alignSelf: 'center', marginTop: 18 }}>
              :
            </Txt>
            <Spinner label="분" value={String(m).padStart(2, '0')} onDown={() => setM((m + 55) % 60)} onUp={() => setM((m + 5) % 60)} />
          </View>
          <Txt size={13} color={colors.muted} center>
            {formatMinutes(h * 60 + m)}에 알려 드려요
          </Txt>
          <Button title="저장" onPress={() => onSave(h, m)} />
          <Button title="취소" kind="outline" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function Spinner({ label, value, onUp, onDown }: { label: string; value: string; onUp: () => void; onDown: () => void }) {
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Txt size={13} color={colors.muted}>
        {label}
      </Txt>
      <Step label={`${label} 올리기`} onPress={onUp} />
      <Txt serif size={36} lh={44}>
        {value}
      </Txt>
      <Step label={`${label} 내리기`} onPress={onDown} />
    </View>
  );
}
