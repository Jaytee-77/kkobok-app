// 꼬복이 디자인 시스템 · 색 10가지 (디자인 캔버스 '색 10가지 · 쓰임별 배치'와 동일)
export const colors = {
  // 바탕·글자
  hanji: '#FBF7EE', // 앱 바탕
  ink: '#1F2A2E', // 글자, 외곽선
  // 캐릭터·브랜드
  celadon: '#7DC0A6', // 꼬복이 몸
  pine: '#2F6F5E', // 등껍질, 주 버튼
  cream: '#F6E7B8', // 배, 강조 카드
  gold: '#E2A93B', // 복 배지, 점수 강조
  // 포인트
  persimmon: '#C2483A', // 행운색, 소품
  blush: '#F4A08C', // 볼터치, 꽃
  sky: '#8CC7E8', // 구름, 정보
  violet: '#8E7CC3', // 밤, 잠
  // 파생(면·선·보조 글자)
  mint: '#E6F2EC',
  line: '#E2DACA',
  lineSoft: '#EDE6D7',
  field: '#D8CFBD',
  muted: '#5C6763',
  mutedDark: '#3D4845',
  goldTint: '#FFF4DD',
  danger: '#A33A2E',
  dangerTint: '#F7E1DD',
  white: '#FFFFFF',
} as const;

export const fonts = {
  serif: 'GowunBatang_700Bold',
  sans: 'NotoSansKR_400Regular',
  sansMedium: 'NotoSansKR_500Medium',
  sansBold: 'NotoSansKR_700Bold',
} as const;

// 오행 색 (내 사주 표)
export const elementColors: Record<string, { bg: string; fg: string; bar: string }> = {
  목: { bg: '#E3EFDF', fg: '#3F7A38', bar: '#4E9A45' },
  화: { bg: '#F7E1DD', fg: '#A33A2E', bar: '#C2483A' },
  토: { bg: '#F4EAD2', fg: '#8A6216', bar: '#C9922F' },
  금: { bg: '#ECEDEF', fg: '#4F555E', bar: '#8A8F98' },
  수: { bg: '#E3ECF5', fg: '#2F5D8A', bar: '#2F5D8A' },
};
