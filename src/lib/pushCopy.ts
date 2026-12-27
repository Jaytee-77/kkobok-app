// 알림 문구. 모두 '운세도착!'으로 시작하고, 결과는 말하지 않고 궁금하게만 해요.
// 계산 결과와 어긋나는 말은 쓰지 않아요(예: '이번 주 최고'는 실제로 최고일 때만).
import { AREA_LABEL } from '@/content/texts';
import { dailyFortune, dateKey, hash } from './fortune';
import { LEVELS } from './growth';
import type { SajuResult } from './saju';
import type { Settings } from './types';

export type PushCtx = {
  profileId: string;
  saju: SajuResult;
  settings: Settings;
  age: number; // 꼬복이 나이(방문 일수)
  bestMatchName?: string; // 저장한 사람 중 이름 (폰 안에서만 쓰임)
};
export type PushKind = 'best' | 'caution' | 'lucky' | 'relation' | 'growth';
export type PushCopy = { title: string; body: string };
export const PUSH_HEAD = '운세도착!';

const pick = (list: [string, string][], seed: string): PushCopy => {
  const [title, body] = list[hash(seed) % list.length];
  return { title: `${PUSH_HEAD} ${title}`, body };
};

export function morningCopy(ctx: PushCtx, date: Date, i: number, prevKind: PushKind | null): PushCopy & { kind: PushKind } {
  const f = dailyFortune(ctx.profileId, ctx.saju, date, ctx.settings.tone);
  // 이번 주(오늘 포함 최근 7일) 중 같은 영역 최고인지
  let weeklyBest = true;
  for (let k = 1; k < 7; k++) {
    const d = new Date(date);
    d.setDate(d.getDate() - k);
    const g = dailyFortune(ctx.profileId, ctx.saju, d, ctx.settings.tone);
    if (g.areas.find((a) => a.area === f.topArea.area)!.score > f.topArea.score) weeklyBest = false;
  }
  const futureAge = ctx.age + i; // 매일 연다고 가정했을 때 나이
  const nextLv = LEVELS.find((l) => l.days === futureAge + 1);
  const caution = f.slots.find((s) => s.level === 'caution');
  const candidates: PushKind[] = [];
  if (nextLv && ctx.settings.growthOn) candidates.push('growth');
  if (weeklyBest) candidates.push('best');
  if (caution) candidates.push('caution');
  if (ctx.bestMatchName) candidates.push('relation');
  candidates.push('lucky');
  const kind = candidates.find((c) => c !== prevKind) ?? candidates[0];
  const label = AREA_LABEL[f.topArea.area];
  const lists: Record<PushKind, [string, string][]> = {
    growth: [[`그런데 꼬복이가 수상해요`, `내일 ${nextLv?.days}살이 되면 모습이 달라진대요. 오늘 운세부터 열어 주세요.`]],
    best: [
      [`오늘 ${label}운이 심상치 않아요`, '이번 주 들어 가장 높아요. 몇 점일까요?'],
      [`${label}운에 무슨 일이죠?`, '이번 주 최고 기록이에요. 등껍질을 열어 확인해 보세요.'],
    ],
    caution: [
      ['오늘 딱 한 번만 조심하세요', '언제인지는 등껍질 속에 적어 뒀어요.'],
      ['이 시간만 피하면 돼요', '오늘 조심할 시간, 꼬복이가 찾아 뒀어요.'],
    ],
    relation: [
      ['오늘 유독 잘 맞는 사람이 있어요', '저장한 사람 중 누구일까요?'],
      ['오늘은 이 사람에게 연락해 보세요', '누구인지 등껍질을 열면 알 수 있어요.'],
    ],
    lucky: [
      ['오늘 이 색이 행운을 불러요', '무슨 색인지 나가기 전에 확인해 보세요.'],
      ['등껍질 속에 뭔가 들어 있어요', '오늘 당신에게 필요한 한마디예요.'],
      ['꼬복이가 할 말이 있대요', '오늘의 행운 숫자와 방향도 함께 챙겨 왔어요.'],
      ['오늘 점수, 몇 점일 것 같아요?', '맞혀 보고 등껍질을 열어 보세요.'],
    ],
  };
  return { kind, ...pick(lists[kind], `${ctx.profileId}|push|${dateKey(date)}`) };
}

export function eveningCopy(ctx: PushCtx, tomorrow: Date): PushCopy {
  const f = dailyFortune(ctx.profileId, ctx.saju, tomorrow, ctx.settings.tone);
  return f.slots.some((s) => s.level === 'caution')
    ? { title: `${PUSH_HEAD} 내일 조심할 시간이 있어요`, body: '내일 아침, 언제인지 알려 드릴게요.' }
    : { title: `${PUSH_HEAD} 내일은 ${AREA_LABEL[f.topArea.area]}운이 눈에 띄어요`, body: '얼마나 좋은지는 내일 등껍질에서 만나요.' };
}

/** 월운세가 열리는 날(전달 말일) */
export const monthOpenCopy = (month: number): PushCopy => ({ title: `${PUSH_HEAD} ${month}월 월운세가 열렸어요`, body: `${month}월에 가장 좋은 날은 언제일까요? 지금 가장 먼저 확인해 보세요.` });

export const comebackCopy: PushCopy = { title: `${PUSH_HEAD} 아직 열지 않은 등껍질이 있어요`, body: '꼬복이가 오래 기다렸어요. 오늘 운세만 살짝 볼까요?' };
