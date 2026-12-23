import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useRef } from 'react';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Button, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { compatibility } from '@/lib/fortune';
import { levelFor } from '@/lib/growth';
import { featuredYear, yearFortune } from '@/lib/period';
import { inviteLink } from '@/lib/referrer';
import { shareCard } from '@/lib/share';
import { useApp } from '@/lib/state';

type Kind = 'today' | 'year' | 'compat' | 'level';

export default function ShareScreen() {
  const { type = 'today', id, year } = useLocalSearchParams<{ type?: Kind; id?: string; year?: string }>();
  const { me, today, todayKey, people, saju, sajuOf, age, data, updateData } = useApp();
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const link = inviteLink(data.inviteCode);
  const person = people.find((p) => p.id === id);
  const compat = useMemo(() => (saju && person ? compatibility(saju, sajuOf(person), `${me?.id}|${person.id}`) : null), [saju, person, sajuOf, me?.id]);
  const yf = useMemo(() => (type === 'year' && me && saju ? yearFortune(me.id, saju, Number(year) || featuredYear(todayKey)) : null), [type, me, saju, year, todayKey]);
  if (!me || !today) return null;
  const lv = levelFor(age);
  const now = new Date();
  const dateLabel = `${now.getMonth() + 1}월 ${now.getDate()}일`;

  const onShare = async () => {
    const text =
      type === 'compat' && person && compat
        ? `${me.name} × ${person.name} 궁합 ${compat.score}점! 우리 궁합도 볼래? ${link}`
        : type === 'level'
          ? `꼬복이와 함께한 지 ${age}일, ${lv.name}가 되었어요! ${link}`
          : yf
            ? `${yf.year}년 내 운세 ${yf.score}점, 키워드는 '${yf.keyword}'! 너의 새해 운세도 볼래? ${link}`
            : `오늘 내 운세 ${today.score}점 · ${today.weather}. 나도 오늘 운세 보기 ${link}`;
    const ok = await shareCard(ref, text);
    if (ok) {
      track('share_card', { type });
      await updateData((d) => ({ ...d, shareCount: d.shareCount + 1 }));
    }
  };

  const isDark = type === 'level';
  const bg = type === 'today' ? colors.mint : type === 'year' ? colors.goldTint : type === 'compat' ? colors.hanji : colors.ink;
  const fg = isDark ? colors.hanji : colors.ink;

  return (
    <Screen header={<BackHeader title="공유 카드" />}>
      <View ref={ref} collapsable={false} style={{ alignSelf: 'center', width: 315, height: 560, borderRadius: 28, backgroundColor: bg, borderWidth: type === 'compat' ? 2 : 0, borderColor: colors.gold, padding: 22, alignItems: 'center', gap: 10 }}>
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt serif size={14} color={isDark ? colors.gold : colors.pine}>
            {type === 'compat' ? '꼬복이 궁합' : '꼬복이 운세'}
          </Txt>
          <Txt size={13} color={isDark ? '#C9C3B6' : colors.muted}>
            {type === 'level' ? `Lv.${lv.level} 달성` : yf ? `${yf.year}년` : dateLabel}
          </Txt>
        </View>

        {type === 'today' && (
          <>
            <Txt size={16} weight="bold" style={{ marginTop: 10 }}>
              {me.name}님의 오늘
            </Txt>
            <Kkobok mood="happy" stage={lv.level} size={180} />
            <Txt serif size={56} lh={60}>
              {today.score}
              <Txt serif size={22}>
                점
              </Txt>
            </Txt>
            <Txt size={15} center>
              {today.weather} · {today.areas.find((a) => a.area === today.topArea.area)?.label}운이 가장 좋아요
            </Txt>
          </>
        )}

        {yf && (
          <>
            <Txt size={16} weight="bold" style={{ marginTop: 10 }}>
              {me.name}님의 {yf.year}년
            </Txt>
            <Kkobok mood="happy" stage={lv.level} size={170} />
            <Txt serif size={56} lh={60}>
              {yf.score}
              <Txt serif size={22}>
                점
              </Txt>
            </Txt>
            <Txt serif size={20} center>
              {yf.keyword}
            </Txt>
            <Txt size={14} center>
              기운이 좋은 달 {yf.best.map((m) => `${m.month}월`).join(', ')}
            </Txt>
          </>
        )}

        {type === 'compat' && person && compat && (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16 }}>
              <Avatar text={me.name.slice(0, 1)} />
              <Txt size={26} color={colors.persimmon}>
                ♥
              </Txt>
              <Avatar text={person.name.slice(0, 1)} />
            </View>
            <Txt size={16} weight="bold">
              {me.name} × {person.name}
            </Txt>
            <Txt serif size={64} lh={68} color={colors.pine}>
              {compat.score}
            </Txt>
            <Txt size={15} center>
              {compat.line}
            </Txt>
            <Kkobok mood="happy" stage={4} size={90} />
          </>
        )}

        {type === 'level' && (
          <>
            <Txt size={15} color="#E4DED2" style={{ marginTop: 14 }}>
              꼬복이와 함께한 지
            </Txt>
            <Txt serif size={54} lh={58} color={colors.gold}>
              {age}일
            </Txt>
            <Kkobok mood="happy" stage={lv.level} size={190} glow />
            <Txt serif size={20} color={fg}>
              {lv.name}가 되었어요
            </Txt>
          </>
        )}

        <View style={{ marginTop: 'auto', alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: isDark ? '#2E3B40' : colors.white, borderRadius: 16, padding: 10 }}>
          <View style={{ backgroundColor: colors.white, padding: 4, borderRadius: 6 }}>
            <QRCode value={link} size={52} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="bold" color={fg}>
              {type === 'compat' ? '우리 궁합도 볼래?' : type === 'level' ? '나만의 꼬복이 키우기' : type === 'year' ? '나도 한 해 운세 보기' : '나도 오늘 운세 보기'}
            </Txt>
            <Txt size={12} color={isDark ? '#C9C3B6' : colors.muted}>
              가입 없이 생일만 입력 · 꼬복이 운세
            </Txt>
          </View>
        </View>
      </View>
      <Button title="이미지로 공유하기" onPress={onShare} />
      <Txt size={12} color={colors.muted} center>
        공유 카드에는 이름(별칭)과 점수만 담겨요. 생년월일은 들어가지 않아요.
      </Txt>
    </Screen>
  );
}

function Avatar({ text }: { text: string }) {
  return (
    <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: colors.dangerTint, alignItems: 'center', justifyContent: 'center' }}>
      <Txt serif size={28}>
        {text}
      </Txt>
    </View>
  );
}
