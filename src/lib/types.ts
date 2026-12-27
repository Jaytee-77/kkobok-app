export type Gender = 'male' | 'female';
export type Relation = '가족' | '연인' | '친구' | '직장' | '기타';
export type DayBoundary = 'midnight' | 'jasi' | 'splitJasi';

export type BirthInput = {
  year: number;
  month: number;
  day: number;
  /** 0~23. timeUnknown 이면 무시 */
  hour: number;
  minute: number;
  isLunar: boolean;
  isLeapMonth: boolean;
  timeUnknown: boolean;
};

export type Profile = {
  id: string;
  name: string;
  birth: BirthInput;
  gender: Gender;
  regionId: string;
  relation?: Relation;
  createdAt: number;
};

export type Settings = {
  dayBoundary: DayBoundary;
  trueSolar: boolean;
  morningOn: boolean;
  morningHour: number;
  morningMinute: number;
  eveningOn: boolean;
  growthOn: boolean;
  /** 월운세가 열리는 날(전달 말일) 알림 */
  monthlyOn: boolean;
  statsOn: boolean;
  widgetTheme: 'basic' | 'sprout' | 'gold';
  homeBg: 'basic' | 'mint' | 'palace';
  tone: 'basic' | 'friend';
};

export const defaultSettings: Settings = {
  dayBoundary: 'midnight',
  trueSolar: true,
  morningOn: true,
  morningHour: 7,
  morningMinute: 30,
  eveningOn: false,
  growthOn: true,
  monthlyOn: true,
  statsOn: true,
  widgetTheme: 'basic',
  homeBg: 'basic',
  tone: 'basic',
};

/** 폰에만 저장되는 앱 상태(민감하지 않은 것) */
export type AppData = {
  /** 앱을 연 날짜들 (YYYY-MM-DD), 꼬복이 나이 = 개수 */
  visitDays: string[];
  /** 등껍질을 연 날짜 */
  revealedDays: string[];
  diary: Record<string, string>;
  shareCount: number;
  invitedBy?: string;
  inviteCode: string;
  installReferrerChecked: boolean;
  lastLevelCelebrated: number;
  reviewAskedAt?: number;
  /** 보상형 광고를 보고 자세한 운세(오늘·신년·월)를 연 날 (하루 한 번) */
  deepUnlockedDays?: string[];
  /** [테스트 전용 · 출시 전 삭제] 꼬복이 나이를 임의로 정할 때 */
  debugAge?: number | null;
};
