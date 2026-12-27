import { PERIOD_AREA_TEXT, PERIOD_PROFILE, RELATION_TEXT } from '@/content/periodTexts';
import { AREA_LABEL, GOD_PROFILE, LUCKY, WEATHER_BY_SCORE } from '@/content/texts';
import { AREAS, branchRelation, dailyFortune, hash, levelOf, type AreaResult } from './fortune';
import { ELEMENTS, getBranchTenGod, getHeavenlyStemElement, getTenGod, monthGanji, yearGanji, type EarthlyBranch, type FiveElement, type HeavenlyStem, type SajuResult, type TenGod } from './saju';

const pick = <T>(arr: T[], seed: number) => arr[seed % arr.length];
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** '올해'·'이번 달'을 보고 있는 해·달로 바꿔요. 12월에 내년 운세를 볼 때 헷갈리지 않게요. */
const nameYear = (t: string, year: number) => t.replace(/올해는/g, `${year}년은`).replace(/올해가/g, `${year}년이`).replace(/올해를/g, `${year}년을`).replace(/올해/g, `${year}년`);
const nameMonth = (t: string, month: number) => t.replace(/이번 달|이달/g, `${month}월`);

type Ganji = { stem: HeavenlyStem; branch: EarthlyBranch; korean: string; hanja: string };

type PeriodBase = {
  ganji: Ganji;
  /** 천간이 내게 하는 역할 */
  god: TenGod;
  /** 지지가 내게 하는 역할 */
  branchGod: TenGod;
  keyword: string;
  score: number;
  weather: string;
  areas: AreaResult[];
  topArea: AreaResult;
  lowArea: AreaResult;
  relation: { title: string; text: string };
};

/** 신년·월 운세 공통 계산: 천간 60% + 지지 40%의 십신, 그리고 내 일지와의 합·충 */
function periodBase(kind: 'year' | 'month', profileId: string, saju: SajuResult, ganji: Ganji, key: string): PeriodBase {
  const god = getTenGod(saju.dayStem, ganji.stem);
  const branchGod = getBranchTenGod(saju.dayStem, ganji.branch);
  const a = GOD_PROFILE[god];
  const b = GOD_PROFILE[branchGod];
  const rel = branchRelation(ganji.branch, saju.day.branch);
  const relMod = rel === 'harmony' ? 7 : rel === 'clash' ? -7 : rel === 'same' ? 2 : 0;
  const seed = hash(`${profileId}|${kind}|${key}`);
  const areas: AreaResult[] = AREAS.map((area, i) => {
    const noise = (hash(`${seed}|${area}`) % 11) - 5;
    const score = clamp(Math.round(67 + (a.mod[area] * 0.6 + b.mod[area] * 0.4) * 1.3 + relMod + noise), 38, 96);
    const level = levelOf(score);
    return { area, label: AREA_LABEL[area], score, level, text: pick(PERIOD_AREA_TEXT[kind][area][level], (seed >>> 3) + i) };
  });
  const avg = areas.reduce((s, x) => s + x.score, 0) / areas.length;
  const score = clamp(Math.round(avg + (a.base * 0.6 + b.base * 0.4) * 0.6 + 3), 42, 97);
  const sorted = [...areas].sort((x, y) => y.score - x.score);
  return {
    ganji,
    god,
    branchGod,
    keyword: PERIOD_PROFILE[god].keyword,
    score,
    weather: WEATHER_BY_SCORE(score),
    areas,
    topArea: sorted[0],
    lowArea: sorted[sorted.length - 1],
    relation: { title: RELATION_TEXT[rel].title, text: RELATION_TEXT[rel][kind] },
  };
}

const ANIMAL: Record<EarthlyBranch, string> = { 자: '쥐', 축: '소', 인: '호랑이', 묘: '토끼', 진: '용', 사: '뱀', 오: '말', 미: '양', 신: '원숭이', 유: '닭', 술: '개', 해: '돼지' };
const ELEMENT_COLOR: Record<FiveElement, string> = { 목: '푸른', 화: '붉은', 토: '노란', 금: '하얀', 수: '검은' };

export type MonthScore = { year: number; month: number; score: number };
export type YearFortune = PeriodBase & {
  year: number;
  /** 예: 붉은 양의 해 */
  animal: string;
  summary: string;
  halves: { label: string; keyword: string; text: string }[];
  months: MonthScore[];
  best: MonthScore[];
  careful: MonthScore[];
  todo: string;
  avoid: string;
  advice: string;
  lucky: { colorName: string; color: string; numbers: [number, number]; direction: string };
};

export function yearFortune(profileId: string, saju: SajuResult, year: number): YearFortune {
  const g = yearGanji(year);
  const base = periodBase('year', profileId, saju, g, String(year));
  const p = PERIOD_PROFILE[base.god];
  const months = Array.from({ length: 12 }, (_, i) => ({ year, month: i + 1, score: monthScore(profileId, saju, year, i + 1) }));
  const byScore = [...months].sort((x, y) => y.score - x.score || x.month - y.month);
  const inOrder = (l: MonthScore[]) => [...l].sort((x, y) => x.month - y.month);

  // 행운 오행: 내 사주에 가장 적은 기운(한 해 동안 고정)
  const min = Math.min(...ELEMENTS.map((e) => saju.elementCounts[e]));
  const lacking = ELEMENTS.filter((e) => saju.elementCounts[e] === min);
  const L = LUCKY[lacking[hash(`${profileId}|lucky|${year}`) % lacking.length]];

  return {
    ...base,
    year,
    animal: `${ELEMENT_COLOR[getHeavenlyStemElement(g.stem)]} ${ANIMAL[g.branch]}의 해`,
    summary: p.year,
    halves: [
      { label: '상반기', keyword: p.keyword, text: p.half },
      { label: '하반기', keyword: PERIOD_PROFILE[base.branchGod].keyword, text: PERIOD_PROFILE[base.branchGod].half },
    ],
    months,
    best: inOrder(byScore.slice(0, 3)),
    careful: inOrder(byScore.slice(-2)),
    todo: nameYear(p.todo, year),
    avoid: p.avoid,
    advice: nameYear(p.yearAdvice, year),
    relation: { ...base.relation, text: nameYear(base.relation.text, year) },
    lucky: { colorName: L.colorName, color: L.color, numbers: L.numbers, direction: L.direction },
  };
}

export type DayScore = { month: number; day: number; weekday: string; score: number; label: string };
export type MonthFortune = PeriodBase & {
  year: number;
  month: number;
  summary: string;
  weeks: { label: string; score: number }[];
  best: DayScore[];
  careful: DayScore[];
  advice: string;
};

function monthBase(profileId: string, saju: SajuResult, year: number, month: number) {
  return periodBase('month', profileId, saju, monthGanji(year, month), `${year}-${month}`);
}
export function monthScore(profileId: string, saju: SajuResult, year: number, month: number) {
  return monthBase(profileId, saju, year, month).score;
}

/** 월운세. 주별 흐름과 좋은 날·조심할 날은 오늘의 운세와 같은 점수를 써서 서로 어긋나지 않아요. */
export function monthFortune(profileId: string, saju: SajuResult, year: number, month: number): MonthFortune {
  const base = monthBase(profileId, saju, year, month);
  const p = PERIOD_PROFILE[base.god];
  const seed = hash(`${profileId}|${year}-${month}`);
  const last = new Date(year, month, 0).getDate();
  const days: DayScore[] = Array.from({ length: last }, (_, i) => {
    const d = new Date(year, month - 1, i + 1);
    const f = dailyFortune(profileId, saju, d);
    return { month, day: i + 1, weekday: '일월화수목금토'[d.getDay()], score: f.score, label: f.topArea.label };
  });
  const byScore = [...days].sort((x, y) => y.score - x.score || x.day - y.day);
  const inOrder = (l: DayScore[]) => [...l].sort((x, y) => x.day - y.day);
  const ranges: [number, number][] = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, last],
  ];
  return {
    ...base,
    year,
    month,
    summary: pick(p.month, seed),
    weeks: ranges.map(([s, e]) => {
      const l = days.slice(s - 1, e);
      return { label: `${s}–${e}일`, score: Math.round(l.reduce((t, x) => t + x.score, 0) / l.length) };
    }),
    best: inOrder(byScore.slice(0, 3)),
    careful: inOrder(byScore.slice(-3)),
    advice: nameMonth(p.monthAdvice, month),
    relation: { ...base.relation, text: nameMonth(base.relation.text, month) },
  };
}

/** 11월부터는 다음 해, 그 밖에는 올해 운세를 먼저 보여 줘요. */
export function featuredYear(todayKey: string) {
  const [y, m] = todayKey.split('-').map(Number);
  return m >= 11 ? y + 1 : y;
}
/** 11월~2월에는 '신년운세', 그 밖에는 '올해 운세' */
export function yearTitle(todayKey: string, year: number) {
  const [y, m] = todayKey.split('-').map(Number);
  return (m >= 11 && year === y + 1) || (m <= 2 && year === y) ? `${year} 신년운세` : `${year}년 운세`;
}

/** 달을 이어지는 번호로 (연도×12 + 월−1) */
export const monthIndex = (year: number, month: number) => year * 12 + month - 1;
export const monthOfIndex = (idx: number) => ({ year: Math.floor(idx / 12), month: (idx % 12) + 1 });

/** 지금 볼 수 있는 가장 늦은 달. 다음 달 월운세는 전달 말일에 열려요. */
export function openMonthIndex(todayKey: string) {
  const [y, m, d] = todayKey.split('-').map(Number);
  const tomorrow = new Date(y, m - 1, d + 1);
  return monthIndex(tomorrow.getFullYear(), tomorrow.getMonth() + 1);
}

/** 그달 월운세가 열리는 날(전달 말일)과 남은 날 수 */
export function monthOpensOn(idx: number, todayKey: string) {
  const { year, month } = monthOfIndex(idx);
  const open = new Date(year, month - 1, 0);
  const [y, m, d] = todayKey.split('-').map(Number);
  const days = Math.round((Date.UTC(open.getFullYear(), open.getMonth(), open.getDate()) - Date.UTC(y, m - 1, d)) / 86400000);
  return { year: open.getFullYear(), month: open.getMonth() + 1, day: open.getDate(), daysLeft: Math.max(0, days) };
}
