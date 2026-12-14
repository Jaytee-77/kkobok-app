import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

export type KkobokMood = 'default' | 'happy' | 'worry' | 'sleep' | 'hidden';
export type KkobokView = 'front' | 'side' | 'back';

type Props = {
  mood?: KkobokMood;
  view?: KkobokView;
  /** 성장 단계 1~10 (0이면 소품 없음) */
  stage?: number;
  size?: number;
  glow?: boolean;
};

const O = '#1F2A2E';
const BODY = '#7DC0A6';
const CREAM = '#F6E7B8';
const GOLD = '#E2A93B';
const PINE = '#2F6F5E';

/** 꼬복이 캐릭터. 디자인 캔버스의 Kkobok 컴포넌트를 그대로 옮긴 것입니다. */
export function Kkobok({ mood = 'default', view = 'front', stage = 0, size = 200, glow = false }: Props) {
  const hidden = mood === 'hidden' && view === 'front';
  const front = view === 'front' && !hidden;
  const gold = stage >= 9;
  const shellFill = gold ? GOLD : PINE;
  const rimColor = gold ? '#FFF1C9' : GOLD;
  const tier = stage >= 1 && stage <= 3 ? 'wood' : stage >= 4 && stage <= 6 ? 'silver' : 'gold';
  const badgeFill = tier === 'wood' ? '#C9A27A' : tier === 'silver' ? '#D5D9DE' : GOLD;
  const badgeStroke = tier === 'wood' ? '#8A6A45' : tier === 'silver' ? '#8A8F98' : '#B07E1E';
  const badgeText = tier === 'silver' ? '#4F555E' : '#FFF8E6';
  const showGlow = hidden || glow;

  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" accessibilityLabel="꼬복이">
      {showGlow && (
        <G>
          <Ellipse cx={100} cy={128} rx={96} ry={76} fill={GOLD} fillOpacity={0.16} />
          <Ellipse cx={100} cy={130} rx={84} ry={66} fill={GOLD} fillOpacity={0.22} />
        </G>
      )}

      {front && (
        <G>
          {stage === 10 && (
            <Path
              d="M14 190 Q8 168 34 170 Q40 150 66 160 Q86 144 104 158 Q124 144 142 160 Q168 150 172 172 Q196 172 188 192 L24 198 Q12 198 14 190 Z"
              fill="#FFFFFF"
              stroke="#8CC7E8"
              strokeWidth={3}
            />
          )}
          {stage === 7 && (
            <Path d="M46 110 Q22 168 34 194 L166 194 Q178 168 154 110 Z" fill="#C2483A" stroke={O} strokeWidth={3.5} strokeLinejoin="round" />
          )}
          <Ellipse cx={100} cy={132} rx={72} ry={55} fill={shellFill} stroke={O} strokeWidth={4} />
          <Ellipse cx={100} cy={132} rx={64} ry={48} fill="none" stroke={rimColor} strokeWidth={3} />
          <Ellipse cx={76} cy={182} rx={17} ry={11} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={124} cy={182} rx={17} ry={11} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={100} cy={142} rx={46} ry={40} fill={CREAM} stroke={O} strokeWidth={3.5} />
          <Path d="M60 128 Q100 136 140 128" stroke="#E0C98A" strokeWidth={2.5} fill="none" />
          <Path d="M58 156 Q100 164 142 156" stroke="#E0C98A" strokeWidth={2.5} fill="none" />
          {stage === 10 && <Circle cx={100} cy={146} r={18} fill="none" stroke={GOLD} strokeWidth={2.5} strokeDasharray="4 3" />}
          <Circle cx={100} cy={146} r={13} fill={badgeFill} stroke={badgeStroke} strokeWidth={2} />
          <SvgText x={100} y={151} textAnchor="middle" fontSize={14} fontWeight="700" fill={badgeText}>
            복
          </SvgText>
          <Ellipse cx={53} cy={134} rx={12} ry={17} fill={BODY} stroke={O} strokeWidth={3.5} transform="rotate(-32 53 134)" />
          <Ellipse cx={147} cy={134} rx={12} ry={17} fill={BODY} stroke={O} strokeWidth={3.5} transform="rotate(32 147 134)" />
          {stage === 10 && (
            <G>
              <Path
                d="M158 140 Q144 146 146 160 Q150 174 160 172 Q170 174 174 160 Q176 146 162 140 Q160 144 158 140 Z"
                fill="#F4A08C"
                stroke={O}
                strokeWidth={2.5}
              />
              <Ellipse cx={168} cy={137} rx={8} ry={4} fill={BODY} stroke={O} strokeWidth={2} transform="rotate(-25 168 137)" />
            </G>
          )}
          <Circle cx={100} cy={74} r={56} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={74} cy={42} rx={13} ry={7} fill="#FFFFFF" fillOpacity={0.4} transform="rotate(-25 74 42)" />
          <Ellipse cx={63} cy={98} rx={10} ry={6} fill="#F4A08C" fillOpacity={0.75} />
          <Ellipse cx={137} cy={98} rx={10} ry={6} fill="#F4A08C" fillOpacity={0.75} />
          <Face mood={mood} />
          {stage === 2 && (
            <G>
              <Path d="M68 118 Q100 160 132 118 Q100 128 68 118 Z" fill="#FFFFFF" stroke={O} strokeWidth={2.5} />
              <Path d="M100 140 Q93 133 95 129 Q98 126 100 130 Q102 126 105 129 Q107 133 100 140 Z" fill="#C2483A" />
            </G>
          )}
          {stage === 7 && <Circle cx={100} cy={128} r={7} fill={GOLD} stroke={O} strokeWidth={2.5} />}
          {stage === 1 && (
            <Path
              d="M60 36 Q100 4 140 36 L131 29 L122 39 L112 27 L100 39 L88 27 L78 39 L69 29 Z"
              fill="#FFFDF5"
              stroke="#B9AE98"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
          )}
          {stage === 3 && (
            <G>
              <Path d="M100 19 Q99 11 100 4" stroke="#3F8A3A" strokeWidth={3.5} fill="none" strokeLinecap="round" />
              <Ellipse cx={91} cy={6} rx={9} ry={4.5} fill="#6DBB5A" stroke="#3F8A3A" strokeWidth={1.8} transform="rotate(-28 91 6)" />
              <Ellipse cx={109} cy={6} rx={9} ry={4.5} fill="#6DBB5A" stroke="#3F8A3A" strokeWidth={1.8} transform="rotate(28 109 6)" />
            </G>
          )}
          {stage === 4 && (
            <G>
              <Path d="M48 58 Q48 12 100 12 Q152 12 152 58 Q100 46 48 58 Z" fill="#C2483A" stroke={O} strokeWidth={3} />
              <Path d="M62 34 Q100 24 138 34" stroke={CREAM} strokeWidth={5} fill="none" strokeLinecap="round" />
              <Path d="M46 56 Q100 42 154 56 L153 66 Q100 52 47 66 Z" fill={CREAM} stroke={O} strokeWidth={2.5} strokeLinejoin="round" />
              <Circle cx={100} cy={10} r={9} fill={CREAM} stroke={O} strokeWidth={2.5} />
            </G>
          )}
          {stage === 5 && (
            <G>
              <Ellipse cx={71} cy={34} rx={6} ry={3} fill="#6DBB5A" transform="rotate(-40 71 34)" />
              <Ellipse cx={129} cy={34} rx={6} ry={3} fill="#6DBB5A" transform="rotate(40 129 34)" />
              <Ellipse cx={90} cy={22} rx={6} ry={3} fill="#6DBB5A" transform="rotate(-15 90 22)" />
              <Ellipse cx={110} cy={22} rx={6} ry={3} fill="#6DBB5A" transform="rotate(15 110 22)" />
              {[
                [60, 44, '#F4A08C', 9],
                [80, 27, '#FFFFFF', 9],
                [100, 20, '#8E7CC3', 10],
                [120, 27, '#FFFFFF', 9],
                [140, 44, '#F4A08C', 9],
              ].map(([x, y, c, r]) => (
                <G key={`${x}`}>
                  <Circle cx={x as number} cy={y as number} r={r as number} fill={c as string} stroke={O} strokeWidth={2} />
                  <Circle cx={x as number} cy={y as number} r={3.5} fill={GOLD} />
                </G>
              ))}
            </G>
          )}
          {stage === 6 && (
            <G>
              <Path d="M70 34 Q66 70 64 104" stroke={O} strokeWidth={1.5} fill="none" strokeDasharray="2 3" />
              <Path d="M130 34 Q134 70 136 104" stroke={O} strokeWidth={1.5} fill="none" strokeDasharray="2 3" />
              <Path d="M81 32 L83 4 Q100 0 117 4 L119 32 Z" fill={O} fillOpacity={0.9} stroke={O} strokeWidth={2} />
              <Ellipse cx={100} cy={32} rx={72} ry={10} fill={O} fillOpacity={0.85} stroke={O} strokeWidth={2} />
              <Rect x={81} y={24} width={38} height={5} fill="#8E7CC3" />
            </G>
          )}
          {(stage === 8 || stage === 9) && (
            <G>
              <Path d="M66 38 L70 8 L85 24 L100 3 L115 24 L130 8 L134 38 Q100 30 66 38 Z" fill={GOLD} stroke="#B07E1E" strokeWidth={2.5} strokeLinejoin="round" />
              <Circle cx={100} cy={27} r={5} fill={PINE} stroke="#FFF1C9" strokeWidth={1.5} />
              <Circle cx={81} cy={31} r={3.5} fill="#C2483A" />
              <Circle cx={119} cy={31} r={3.5} fill="#C2483A" />
              <Circle cx={70} cy={8} r={3} fill="#FFF1C9" />
              <Circle cx={100} cy={3} r={3} fill="#FFF1C9" />
              <Circle cx={130} cy={8} r={3} fill="#FFF1C9" />
            </G>
          )}
          {stage === 10 && (
            <G>
              <Path d="M68 64 Q79 55 90 64" stroke="#FFFFFF" strokeWidth={5.5} fill="none" strokeLinecap="round" />
              <Path d="M110 64 Q121 55 132 64" stroke="#FFFFFF" strokeWidth={5.5} fill="none" strokeLinecap="round" />
              <Path d="M84 112 Q100 152 116 112 Q100 120 84 112 Z" fill="#FFFFFF" stroke="#D9D2C3" strokeWidth={2} />
            </G>
          )}
        </G>
      )}

      {(hidden || view === 'back') && (
        <G>
          {view === 'back' && (
            <G>
              <Circle cx={100} cy={52} r={40} fill={BODY} stroke={O} strokeWidth={3.5} />
              <Ellipse cx={26} cy={126} rx={12} ry={17} fill={BODY} stroke={O} strokeWidth={3.5} transform="rotate(25 26 126)" />
              <Ellipse cx={174} cy={126} rx={12} ry={17} fill={BODY} stroke={O} strokeWidth={3.5} transform="rotate(-25 174 126)" />
              <Path d="M92 184 Q100 200 108 184 Z" fill={BODY} stroke={O} strokeWidth={3} />
            </G>
          )}
          <Ellipse cx={62} cy={186} rx={16} ry={10} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={138} cy={186} rx={16} ry={10} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={100} cy={130} rx={76} ry={62} fill={shellFill} stroke={O} strokeWidth={4} />
          <Ellipse cx={100} cy={130} rx={68} ry={54} fill="none" stroke={rimColor} strokeWidth={3} />
          <G stroke={O} strokeWidth={3} strokeLinecap="round">
            <Line x1={120} y1={132} x2={168} y2={132} />
            <Line x1={110} y1={149.3} x2={134} y2={178} />
            <Line x1={90} y1={149.3} x2={66} y2={178} />
            <Line x1={80} y1={132} x2={32} y2={132} />
            <Line x1={90} y1={114.7} x2={66} y2={86} />
            <Line x1={110} y1={114.7} x2={134} y2={86} />
          </G>
          <Polygon points="120,132 110,149.3 90,149.3 80,132 90,114.7 110,114.7" fill="#5FA88E" stroke={GOLD} strokeWidth={3} />
          <SvgText x={100} y={138.5} textAnchor="middle" fontSize={17} fontWeight="700" fill="#FFF8E6">
            복
          </SvgText>
          {hidden && (
            <G>
              <Ellipse cx={100} cy={82} rx={24} ry={12} fill={O} />
              <Circle cx={93} cy={82} r={3} fill="#FFFFFF" />
              <Circle cx={107} cy={82} r={3} fill="#FFFFFF" />
            </G>
          )}
        </G>
      )}

      {view === 'side' && (
        <G>
          <Ellipse cx={96} cy={176} rx={16} ry={12} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={164} cy={176} rx={16} ry={12} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Path d="M188 146 L200 152 L188 158 Z" fill={BODY} stroke={O} strokeWidth={3} />
          <Path d="M72 160 Q130 174 192 160 L192 150 L72 150 Z" fill={CREAM} stroke={O} strokeWidth={3.5} />
          <Path d="M72 152 Q70 80 132 74 Q194 76 194 152 Z" fill={PINE} stroke={O} strokeWidth={4} />
          <Path d="M80 146 Q80 88 132 82 Q186 84 186 146" fill="none" stroke={GOLD} strokeWidth={3} />
          <Polygon points="152,114 144,127.9 128,127.9 120,114 128,100.1 144,100.1" fill="#5FA88E" stroke={GOLD} strokeWidth={3} />
          <Circle cx={64} cy={84} r={52} fill={BODY} stroke={O} strokeWidth={3.5} />
          <Ellipse cx={46} cy={54} rx={12} ry={6} fill="#FFFFFF" fillOpacity={0.4} transform="rotate(-25 46 54)" />
          <Ellipse cx={44} cy={86} rx={8} ry={10.5} fill={O} />
          <Circle cx={46} cy={82} r={3} fill="#FFFFFF" />
          <Ellipse cx={38} cy={106} rx={9} ry={5.5} fill="#F4A08C" fillOpacity={0.75} />
          <Path d="M18 102 Q22 107 27 103" stroke={O} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
}

function Face({ mood }: { mood: KkobokMood }) {
  if (mood === 'happy') {
    return (
      <G>
        <Path d="M71 83 Q80 70 89 83" stroke={O} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Path d="M111 83 Q120 70 129 83" stroke={O} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Path d="M91 98 Q100 113 109 98 Z" fill="#C2483A" stroke={O} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M170 30 L173 39 L182 42 L173 45 L170 54 L167 45 L158 42 L167 39 Z" fill={GOLD} />
        <Path d="M28 40 L30 46 L36 48 L30 50 L28 56 L26 50 L20 48 L26 46 Z" fill={GOLD} />
      </G>
    );
  }
  if (mood === 'worry') {
    return (
      <G>
        <Path d="M69 67 L88 61" stroke={O} strokeWidth={3.2} strokeLinecap="round" />
        <Path d="M131 67 L112 61" stroke={O} strokeWidth={3.2} strokeLinecap="round" />
        <Ellipse cx={80} cy={82} rx={7} ry={9} fill={O} />
        <Ellipse cx={120} cy={82} rx={7} ry={9} fill={O} />
        <Circle cx={82} cy={79} r={2.5} fill="#FFFFFF" />
        <Circle cx={122} cy={79} r={2.5} fill="#FFFFFF" />
        <Path d="M90 105 Q95 100 100 105 Q105 110 110 105" stroke={O} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        <Path d="M150 46 Q158 59 150 64 Q142 59 150 46 Z" fill="#8CC7E8" stroke="#4F8FB3" strokeWidth={1.5} />
      </G>
    );
  }
  if (mood === 'sleep') {
    return (
      <G>
        <Path d="M71 80 Q80 88 89 80" stroke={O} strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <Path d="M111 80 Q120 88 129 80" stroke={O} strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <Path d="M96 102 Q100 105 104 102" stroke={O} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        <SvgText x={156} y={38} fontSize={20} fontWeight="700" fill="#8E7CC3">
          Z
        </SvgText>
        <SvgText x={173} y={22} fontSize={14} fontWeight="700" fill="#8E7CC3">
          z
        </SvgText>
      </G>
    );
  }
  return (
    <G>
      <Ellipse cx={80} cy={80} rx={8.5} ry={10.5} fill={O} />
      <Ellipse cx={120} cy={80} rx={8.5} ry={10.5} fill={O} />
      <Circle cx={83} cy={76} r={3.2} fill="#FFFFFF" />
      <Circle cx={123} cy={76} r={3.2} fill="#FFFFFF" />
      <Circle cx={78} cy={85} r={1.6} fill="#FFFFFF" />
      <Circle cx={118} cy={85} r={1.6} fill="#FFFFFF" />
      <Path d="M92 100 Q96 105 100 100 Q104 105 108 100" stroke={O} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  );
}
