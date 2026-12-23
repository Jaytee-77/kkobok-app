import {
  calculateFourPillars,
  equationOfTimeMinutes,
  getEarthlyBranchElement,
  getHeavenlyStemElement,
  getTenGod,
  getBranchTenGod,
  lunarToSolar,
  HEAVENLY_STEMS,
  HEAVENLY_STEMS_HANJA,
  EARTHLY_BRANCHES,
  EARTHLY_BRANCHES_HANJA,
  type HeavenlyStem,
  type EarthlyBranch,
  type FiveElement,
  type TenGod,
} from 'manseryeok';
import { regionById } from './regions';
import type { Profile, Settings } from './types';

export type { HeavenlyStem, EarthlyBranch, FiveElement, TenGod };
export const ELEMENTS: FiveElement[] = ['목', '화', '토', '금', '수'];

export type PillarView = {
  stem: HeavenlyStem;
  branch: EarthlyBranch;
  stemHanja: string;
  branchHanja: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  stemGod: TenGod | '일간';
  branchGod: TenGod;
};

export type SajuResult = {
  hour: PillarView | null; // 시각을 모르면 null
  day: PillarView;
  month: PillarView;
  year: PillarView;
  dayStem: HeavenlyStem;
  elementCounts: Record<FiveElement, number>;
  luck: { age: number; korean: string }[];
  /** 진태양시 보정 후 출생 시각(분 단위, 0~1439). 보정 안 하면 입력 시각 */
  correctedMinutes: number | null;
  inputMinutes: number | null;
};

export function stemHanja(s: HeavenlyStem) {
  return HEAVENLY_STEMS_HANJA[HEAVENLY_STEMS.indexOf(s)];
}
export function branchHanja(b: EarthlyBranch) {
  return EARTHLY_BRANCHES_HANJA[EARTHLY_BRANCHES.indexOf(b)];
}

/** 음력 입력이면 양력으로 바꾼 날짜 */
export function solarBirthDate(p: Profile): { year: number; month: number; day: number } {
  const b = p.birth;
  if (!b.isLunar) return { year: b.year, month: b.month, day: b.day };
  const s = lunarToSolar(b.year, b.month, b.day, b.isLeapMonth);
  return { year: s.year, month: s.month, day: s.day };
}

export function computeSaju(p: Profile, settings: Pick<Settings, 'dayBoundary' | 'trueSolar'>): SajuResult {
  const b = p.birth;
  const region = regionById(p.regionId);
  const useSolar = settings.trueSolar && region.longitude !== null && !b.timeUnknown;
  const hour = b.timeUnknown ? 12 : b.hour;
  const minute = b.timeUnknown ? 0 : b.minute;
  const r = calculateFourPillars({
    year: b.year,
    month: b.month,
    day: b.day,
    hour,
    minute,
    isLunar: b.isLunar,
    isLeapMonth: b.isLeapMonth,
    gender: p.gender,
    dayBoundary: settings.dayBoundary,
    ...(useSolar ? { trueSolarTime: { longitude: region.longitude as number } } : {}),
  });
  const dayStem = r.day.heavenlyStem;
  const view = (pl: { heavenlyStem: HeavenlyStem; earthlyBranch: EarthlyBranch }, isDay = false): PillarView => ({
    stem: pl.heavenlyStem,
    branch: pl.earthlyBranch,
    stemHanja: stemHanja(pl.heavenlyStem),
    branchHanja: branchHanja(pl.earthlyBranch),
    stemElement: getHeavenlyStemElement(pl.heavenlyStem),
    branchElement: getEarthlyBranchElement(pl.earthlyBranch),
    stemGod: isDay ? '일간' : getTenGod(dayStem, pl.heavenlyStem),
    branchGod: getBranchTenGod(dayStem, pl.earthlyBranch),
  });
  const pillars = { hour: b.timeUnknown ? null : view(r.hour), day: view(r.day, true), month: view(r.month), year: view(r.year) };
  const counts: Record<FiveElement, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const pv of [pillars.hour, pillars.day, pillars.month, pillars.year]) {
    if (!pv) continue;
    counts[pv.stemElement] += 1;
    counts[pv.branchElement] += 1;
  }
  let corrected: number | null = null;
  const inputMinutes = b.timeUnknown ? null : b.hour * 60 + b.minute;
  if (inputMinutes !== null) {
    corrected = inputMinutes;
    if (useSolar) {
      const sd = solarBirthDate(p);
      const ms = Date.UTC(sd.year, sd.month - 1, sd.day, b.hour - 9, b.minute);
      const offset = ((region.longitude as number) - 135) * 4 + equationOfTimeMinutes(ms);
      corrected = Math.round((((inputMinutes + offset) % 1440) + 1440) % 1440);
    }
  }
  return {
    ...pillars,
    dayStem,
    elementCounts: counts,
    luck: (r.luckPillars?.pillars ?? []).map((lp) => ({ age: lp.age, korean: lp.korean })),
    correctedMinutes: corrected,
    inputMinutes,
  };
}

/** 특정 날짜(현지 날짜)의 일진과 시간대 간지 */
export function dayGanji(date: Date) {
  const r = calculateFourPillars({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: 12, minute: 0 });
  return { stem: r.day.heavenlyStem, branch: r.day.earthlyBranch, korean: r.dayString, hanja: r.dayHanja };
}

export function hourGanji(date: Date, hour: number) {
  const r = calculateFourPillars({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour, minute: 0 });
  return { stem: r.hour.heavenlyStem, branch: r.hour.earthlyBranch };
}

export function yearGanji(year: number) {
  const r = calculateFourPillars({ year, month: 7, day: 1, hour: 12, minute: 0 });
  return { stem: r.year.heavenlyStem, branch: r.year.earthlyBranch, korean: r.yearString, hanja: r.yearHanja };
}

/** 그달의 월주. 달은 절기(매달 5~8일 무렵)에 바뀌어서 15일 기준으로 봐요. */
export function monthGanji(year: number, month: number) {
  const r = calculateFourPillars({ year, month, day: 15, hour: 12, minute: 0 });
  return { stem: r.month.heavenlyStem, branch: r.month.earthlyBranch, korean: r.monthString, hanja: r.monthHanja };
}

export function ageOn(p: Profile, date: Date) {
  const sd = solarBirthDate(p);
  let age = date.getFullYear() - sd.year;
  if (date.getMonth() + 1 < sd.month || (date.getMonth() + 1 === sd.month && date.getDate() < sd.day)) age -= 1;
  return age;
}

export function formatMinutes(m: number) {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h < 12 ? '오전' : '오후';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${ap} ${h12}:${String(mm).padStart(2, '0')}`;
}

export { getTenGod, getBranchTenGod, getHeavenlyStemElement, getEarthlyBranchElement };
