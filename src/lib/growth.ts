// 꼬복이 성장 10단계 – 앱을 연 날 수 기준(연속이 아니어도 됨)
export type LevelInfo = { level: number; days: number; name: string; item: string; reward: string };

export const LEVELS: LevelInfo[] = [
  { level: 1, days: 1, name: '알에서 깬 꼬복이', item: '알껍질 모자', reward: '첫 인사 카드' },
  { level: 2, days: 3, name: '아기 꼬복이', item: '턱받이', reward: "저녁 '내일 미리보기' 알림" },
  { level: 3, days: 7, name: '새싹 꼬복이', item: '머리 위 새싹', reward: "위젯 테마 '새싹'" },
  { level: 4, days: 14, name: '털모자 꼬복이', item: '방울 털모자', reward: '월간 운세 달력' },
  { level: 5, days: 30, name: '꽃화관 꼬복이', item: '꽃 화관', reward: "꼬복이 말투 '친근'" },
  { level: 6, days: 50, name: '선비 꼬복이', item: '갓', reward: '공유 카드 프레임' },
  { level: 7, days: 100, name: '영웅 꼬복이', item: '빨간 망토', reward: '100일 기념 카드' },
  { level: 8, days: 150, name: '임금 꼬복이', item: '금 왕관', reward: "홈 배경 '궁궐'" },
  { level: 9, days: 200, name: '황금 꼬복이', item: '왕관과 금빛 등껍질', reward: '금빛 위젯 테마' },
  { level: 10, days: 365, name: '백년 신선 꼬복이', item: '수염, 구름, 천도복숭아', reward: '1주년 카드, 굿즈 이벤트 응모' },
];

export function levelFor(age: number): LevelInfo {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (age >= l.days) cur = l;
  return cur;
}

export function nextLevel(age: number): { info: LevelInfo; daysLeft: number } | null {
  const n = LEVELS.find((l) => l.days > age);
  return n ? { info: n, daysLeft: n.days - age } : null;
}

export const UNLOCKS = {
  eveningPreview: 2,
  sproutTheme: 3,
  monthlyCalendar: 4,
  friendTone: 5,
  shareFrame: 6,
  palaceBg: 8,
  goldTheme: 9,
} as const;
