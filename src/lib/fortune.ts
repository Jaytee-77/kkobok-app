import { AREA_LABEL, AREA_TEXT, DEEP_CLOSING, GOD_PROFILE, HINT_BY_TOP_AREA, LUCKY, SLOT_TEXT, WEATHER_BY_SCORE, type Area, type Level } from '@/content/texts';
import { dayGanji, getHeavenlyStemElement, getTenGod, hourGanji, type EarthlyBranch, type FiveElement, type SajuResult, type TenGod } from './saju';
import type { Settings } from './types';

export const AREAS: Area[] = ['money', 'love', 'work', 'health'];

/** 날짜·사람별로 항상 같은 값을 주는 해시 (FNV-1a) */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
const pick = <T>(arr: T[], seed: number) => arr[seed % arr.length];
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const SIX_HARMONY: [EarthlyBranch, EarthlyBranch][] = [
  ['자', '축'],
  ['인', '해'],
  ['묘', '술'],
  ['진', '유'],
  ['사', '신'],
  ['오', '미'],
];
const SIX_CLASH: [EarthlyBranch, EarthlyBranch][] = [
  ['자', '오'],
  ['축', '미'],
  ['인', '신'],
  ['묘', '유'],
  ['진', '술'],
  ['사', '해'],
];
const isPair = (list: [EarthlyBranch, EarthlyBranch][], a: EarthlyBranch, b: EarthlyBranch) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function branchRelation(a: EarthlyBranch, b: EarthlyBranch): 'harmony' | 'clash' | 'same' | 'none' {
  if (a === b) return 'same';
  if (isPair(SIX_HARMONY, a, b)) return 'harmony';
  if (isPair(SIX_CLASH, a, b)) return 'clash';
  return 'none';
}

const GENERATES: Record<FiveElement, FiveElement> = {
  목: '화',
  화: '토',
  토: '금',
  금: '수',
  수: '목',
};
const CONTROLS: Record<FiveElement, FiveElement> = {
  목: '토',
  토: '수',
  수: '화',
  화: '금',
  금: '목',
};

export function levelOf(score: number): Level {
  return score >= 78 ? 'good' : score >= 60 ? 'normal' : 'caution';
}

export type AreaResult = {
  area: Area;
  label: string;
  score: number;
  level: Level;
  text: string;
};
export type SlotResult = {
  key: 'morning' | 'afternoon' | 'evening';
  label: string;
  level: Level;
  text: string;
};
export type DailyFortune = {
  dateKey: string;
  ganji: { korean: string; hanja: string };
  god: TenGod;
  keyword: string;
  score: number;
  weather: string;
  summary: string;
  deep: string;
  areas: AreaResult[];
  topArea: AreaResult;
  slots: SlotResult[];
  lucky: {
    element: FiveElement;
    colorName: string;
    color: string;
    number: number;
    direction: string;
    food: string;
    foodEmoji: string;
    keyword: string;
  };
  hint: string;
};

const SLOTS: { key: SlotResult['key']; label: string; hour: number }[] = [
  { key: 'morning', label: '오전 9–11시', hour: 9 },
  { key: 'afternoon', label: '오후 3–5시', hour: 15 },
  { key: 'evening', label: '저녁 7–9시', hour: 20 },
];

/** 오늘의 운세: 오늘 일진(간지)과 내 일간·일지의 관계로 계산합니다. */
export function dailyFortune(profileId: string, saju: SajuResult, date: Date, tone: Settings['tone'] = 'basic'): DailyFortune {
  const key = dateKey(date);
  const today = dayGanji(date);
  const god = getTenGod(saju.dayStem, today.stem);
  const gp = GOD_PROFILE[god];
  const rel = branchRelation(today.branch, saju.day.branch);
  const relMod = rel === 'harmony' ? 8 : rel === 'clash' ? -10 : rel === 'same' ? 3 : 0;
  const seed = hash(`${profileId}|${key}`);

  const areas: AreaResult[] = AREAS.map((area, i) => {
    const noise = (hash(`${seed}|${area}`) % 13) - 6;
    const score = clamp(Math.round(64 + gp.mod[area] + relMod + noise), 35, 97);
    const level = levelOf(score);
    return {
      area,
      label: AREA_LABEL[area],
      score,
      level,
      text: pick(AREA_TEXT[area][level], seed + i),
    };
  });
  const avg = areas.reduce((s, a) => s + a.score, 0) / areas.length;
  const score = clamp(Math.round(avg + gp.base * 0.6 + 6), 40, 98);
  const topArea = [...areas].sort((a, b) => b.score - a.score)[0];
  const lowArea = [...areas].sort((a, b) => a.score - b.score)[0];

  const slots: SlotResult[] = SLOTS.map((s, i) => {
    const hg = hourGanji(date, s.hour);
    const hgod = getTenGod(saju.dayStem, hg.stem);
    const hRel = branchRelation(hg.branch, saju.day.branch);
    const sc = 66 + GOD_PROFILE[hgod].base * 1.6 + (hRel === 'harmony' ? 8 : hRel === 'clash' ? -12 : 0) + ((hash(`${seed}|slot${i}`) % 9) - 4);
    const level = levelOf(sc);
    return {
      key: s.key,
      label: s.label,
      level,
      text: pick(SLOT_TEXT[level], seed + i * 7),
    };
  });

  // 행운 오행: 내 사주에 가장 부족한 기운. 오늘 일진이 이미 그 기운이면 그 기운이 낳는 기운으로.
  const order: FiveElement[] = ['목', '화', '토', '금', '수'];
  const min = Math.min(...order.map((e) => saju.elementCounts[e]));
  const lacking = order.filter((e) => saju.elementCounts[e] === min);
  let element = lacking[seed % lacking.length];
  if (getHeavenlyStemElement(today.stem) === element) element = GENERATES[element];
  const L = LUCKY[element];

  return {
    dateKey: key,
    ganji: { korean: today.korean, hanja: today.hanja },
    god,
    keyword: gp.keyword,
    score,
    weather: WEATHER_BY_SCORE(score),
    summary: pick(tone === 'friend' ? gp.friend : gp.basic, seed),
    deep: `${pick(gp.deep, seed >>> 3)} ${DEEP_CLOSING[lowArea.area]}`,
    areas,
    topArea,
    slots,
    lucky: {
      element,
      colorName: L.colorName,
      color: L.color,
      number: L.numbers[seed % 2],
      direction: L.direction,
      food: pick(L.foods, seed >>> 5)[0],
      foodEmoji: pick(L.foods, seed >>> 5)[1],
      keyword: L.keyword,
    },
    hint: HINT_BY_TOP_AREA[topArea.area],
  };
}

/** 점수 → 꼬복이 표정 5단계 */
export type Mood5 = 'great' | 'good' | 'okay' | 'low' | 'bad';
export function mood5(score: number): Mood5 {
  return score >= 85 ? 'great' : score >= 72 ? 'good' : score >= 58 ? 'okay' : score >= 45 ? 'low' : 'bad';
}
export const MOOD5_LABEL: Record<Mood5, string> = {
  great: '아주 좋음',
  good: '좋음',
  okay: '보통',
  low: '조심',
  bad: '많이 조심',
};

export type ScoreHistory = {
  avg: number;
  yesterday: number;
  areaAvg: Record<Area, number>;
  areaYesterday: Record<Area, number>;
};

/** 최근 30일(오늘 제외) 평균과 어제 점수. 운세는 날짜·사람마다 정해져 있어 기록 없이도 다시 계산할 수 있어요. */
export function scoreHistory(profileId: string, saju: SajuResult, date: Date, days = 30): ScoreHistory {
  const sum: Record<Area, number> = { money: 0, love: 0, work: 0, health: 0 };
  let total = 0;
  let y: DailyFortune | null = null;
  for (let i = 1; i <= days; i++) {
    const d = new Date(date);
    d.setDate(d.getDate() - i);
    const f = dailyFortune(profileId, saju, d);
    if (i === 1) y = f;
    total += f.score;
    f.areas.forEach((a) => (sum[a.area] += a.score));
  }
  const areaAvg = Object.fromEntries(AREAS.map((a) => [a, Math.round(sum[a] / days)])) as Record<Area, number>;
  const areaYesterday = Object.fromEntries(y!.areas.map((a) => [a.area, a.score])) as Record<Area, number>;
  return {
    avg: Math.round(total / days),
    yesterday: y!.score,
    areaAvg,
    areaYesterday,
  };
}

export type Compat = { score: number; line: string; relation: string };

/** 궁합: 두 사람의 일간 오행 관계와 일지·띠의 합충으로 계산 */
export function compatibility(a: SajuResult, b: SajuResult, seedKey: string): Compat {
  const ea = getHeavenlyStemElement(a.dayStem);
  const eb = getHeavenlyStemElement(b.dayStem);
  let s = 70;
  let line: string;
  let relation: string;
  if (ea === eb) {
    s += 6;
    relation = '같은 기운';
    line = '닮은 점이 많아 말하지 않아도 통하는 사이예요.';
  } else if (GENERATES[ea] === eb) {
    s += 12;
    relation = '내가 돕는 사이';
    line = `나의 ${ea} 기운이 상대의 ${eb} 기운을 키워 주는 사이예요.`;
  } else if (GENERATES[eb] === ea) {
    s += 14;
    relation = '나를 돕는 사이';
    line = `상대의 ${eb} 기운이 나의 ${ea} 기운을 든든히 받쳐 주는 사이예요.`;
  } else if (CONTROLS[ea] === eb || CONTROLS[eb] === ea) {
    s -= 6;
    relation = '긴장감 있는 사이';
    line = '서로 다른 점이 자극이 되는 사이예요. 한 발씩 양보하면 더 단단해져요.';
  } else {
    relation = '무난한 사이';
    line = '편안하게 오래가는 사이예요.';
  }
  const dr = branchRelation(a.day.branch, b.day.branch);
  if (dr === 'harmony') s += 10;
  if (dr === 'clash') s -= 10;
  const yr = branchRelation(a.year.branch, b.year.branch);
  if (yr === 'harmony') s += 4;
  if (yr === 'clash') s -= 4;
  s += (hash(seedKey) % 9) - 4;
  return { score: clamp(Math.round(s), 45, 98), line, relation };
}

/** 오늘 두 사람의 기운이 잘 맞는 정도 (나의 사람들 화면의 '오늘 가장 잘 맞는 사람') */
export function todayMatch(me: SajuResult, other: SajuResult, date: Date, seedKey: string) {
  const base = compatibility(me, other, seedKey).score;
  const today = dayGanji(date);
  const rel = branchRelation(today.branch, other.day.branch);
  return clamp(base + (rel === 'harmony' ? 6 : rel === 'clash' ? -6 : 0) + ((hash(`${seedKey}|${dateKey(date)}`) % 7) - 3), 40, 99);
}
