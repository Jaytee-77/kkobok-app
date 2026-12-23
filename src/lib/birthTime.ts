/** 태어난 시각 입력칸의 글자 → 저장값. 빈 칸은 -1이라 0시·0분과 구분돼요. */
export type TimeText = { pm: boolean; h: string; m: string };

const digits = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 2);

export function toTimeText(hour: number, minute: number): TimeText {
  return { pm: hour >= 12, h: hour < 0 ? '' : String(hour % 12 || 12), m: minute < 0 ? '' : String(minute).padStart(2, '0') };
}

/** 시 입력. 15처럼 24시간제로 적으면 오후 3시로 바꿔 주고, 24 이상은 무시해요. */
export function typeHour(t: TimeText, raw: string): TimeText {
  const s = digits(raw);
  const n = Number(s);
  if (n > 23) return t;
  return n > 12 ? { ...t, pm: true, h: String(n - 12) } : { ...t, h: s };
}
export function typeMinute(t: TimeText, raw: string): TimeText {
  const s = digits(raw);
  return Number(s) > 59 ? t : { ...t, m: s };
}

/** 오전 12시 = 0시(자정), 오후 12시 = 12시(정오) */
export function fromTimeText(t: TimeText): { hour: number; minute: number } {
  return { hour: t.h === '' ? -1 : (Number(t.h) % 12) + (t.pm ? 12 : 0), minute: t.m === '' ? -1 : Number(t.m) };
}
