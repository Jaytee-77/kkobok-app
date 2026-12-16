import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors } from '@/constants/theme';
import { Txt } from './ui';
import { MOOD5_LABEL, mood5, type Mood5 } from '@/lib/fortune';

/** 점수에 따라 꼬복이 얼굴 표정 5단계 (아주 좋음 → 많이 조심) */
export function ScoreFace({ score, mood, size = 24 }: { score?: number; mood?: Mood5; size?: number }) {
  const m = mood ?? mood5(score ?? 60);
  const ink = colors.ink;
  const sw = 1.8;
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" accessibilityLabel={`표정: ${MOOD5_LABEL[m]}`}>
      <Circle cx={16} cy={16.5} r={13.5} fill={colors.celadon} stroke={ink} strokeWidth={sw} />
      {m === 'great' || m === 'good' ? (
        <>
          <Ellipse cx={8.6} cy={19.6} rx={2.4} ry={1.4} fill={colors.blush} opacity={0.9} />
          <Ellipse cx={23.4} cy={19.6} rx={2.4} ry={1.4} fill={colors.blush} opacity={0.9} />
        </>
      ) : null}
      {/* 눈 */}
      {m === 'great' ? (
        <>
          <Path d="M9.4 15.2q2.2-2.8 4.4 0" stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />
          <Path d="M18.2 15.2q2.2-2.8 4.4 0" stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />
        </>
      ) : m === 'bad' ? (
        <>
          <Path d="M9.6 13.4l3.6 1.6M22.4 13.4l-3.6 1.6" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <Circle cx={11.6} cy={16.6} r={1.5} fill={ink} />
          <Circle cx={20.4} cy={16.6} r={1.5} fill={ink} />
          <Path d="M23.6 18.4q1.6 2.6 0 3.6q-1.6-1 0-3.6z" fill={colors.sky} stroke={ink} strokeWidth={0.8} />
        </>
      ) : m === 'low' ? (
        <>
          <Path d="M9.8 13.8l3 1M22.2 13.8l-3 1" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
          <Circle cx={11.6} cy={16.4} r={1.5} fill={ink} />
          <Circle cx={20.4} cy={16.4} r={1.5} fill={ink} />
        </>
      ) : (
        <>
          <Circle cx={11.6} cy={15.4} r={1.6} fill={ink} />
          <Circle cx={20.4} cy={15.4} r={1.6} fill={ink} />
        </>
      )}
      {/* 입 */}
      {m === 'great' ? (
        <Path d="M11 20h10q-.6 5-5 5t-5-5z" fill={colors.persimmon} stroke={ink} strokeWidth={1.4} strokeLinejoin="round" />
      ) : m === 'good' ? (
        <Path d="M12 20.4q4 3.6 8 0" stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />
      ) : m === 'okay' ? (
        <Path d="M12.6 21.6h6.8" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
      ) : m === 'low' ? (
        <Path d="M12.4 23q3.6-3 7.2 0" stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />
      ) : (
        <Path d="M11.4 24.2q4.6-5 9.2 0" stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />
      )}
    </Svg>
  );
}

/** 종합 점수 옆 작은 비교: 30일 평균 · 어제 */
export function ScoreCompare({ score, avg, yesterday, center = true }: { score: number; avg: number; yesterday: number; center?: boolean }) {
  const diff = score - yesterday;
  const sign = diff > 0 ? `▲${diff}` : diff < 0 ? `▼${-diff}` : '같음';
  return (
    <Txt size={13} color={colors.muted} center={center}>
      30일 평균 {avg} · 어제 {yesterday}
      <Txt size={13} weight="bold" color={diff > 0 ? colors.pine : diff < 0 ? colors.persimmon : colors.muted}>
        {'  '}
        {sign}
      </Txt>
    </Txt>
  );
}
