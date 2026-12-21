// 피드에서 오늘의 행운템을 고르는 순수 함수 (테스트하기 쉽도록 저장소·네트워크와 분리)
import { hash } from './fortune';
import type { Feed, Product } from './products';

export type LuckySlot = { label: string; tone: 'color' | 'food' | 'number'; product: Product };

const usable = (feed: Feed, keyword: string) => feed.items.filter((p) => p.keyword === keyword && /^https:\/\//.test(p.url));

export function pickProduct(feed: Feed | null, keyword: string, seedKey: string): Product | null {
  if (!feed) return null;
  const list = usable(feed, keyword);
  return list.length ? list[hash(seedKey) % list.length] : null;
}

/**
 * 오늘의 행운템 3개: 행운색 · 행운 음식 · 행운 숫자에 맞춘 상품을 하나씩.
 * 음식·숫자 상품이 피드에 없으면 같은 행운색의 다른 상품으로 채워요(중복 없이).
 * 같은 날·같은 사람에게는 늘 같은 순서로 보여요.
 */
export function pickLuckySlots(
  feed: Feed | null,
  lucky: { keyword: string; colorName: string; food: string; number: number },
  seedKey: string,
): LuckySlot[] {
  if (!feed) return [];
  const used = new Set<string>();
  const take = (keyword: string, salt: string) => {
    const list = usable(feed, keyword).filter((p) => !used.has(p.id));
    if (!list.length) return null;
    const p = list[hash(`${seedKey}|${salt}`) % list.length];
    used.add(p.id);
    return p;
  };
  const wanted: { label: string; tone: LuckySlot['tone']; keyword: string }[] = [
    { label: `행운색 · ${lucky.colorName}`, tone: 'color', keyword: lucky.keyword },
    { label: `행운 음식 · ${lucky.food}`, tone: 'food', keyword: `food:${lucky.food}` },
    { label: `행운 숫자 · ${lucky.number}`, tone: 'number', keyword: `num:${lucky.number}` },
  ];
  const slots: LuckySlot[] = [];
  for (const w of wanted) {
    const p = take(w.keyword, w.tone);
    if (p) slots.push({ label: w.label, tone: w.tone, product: p });
  }
  // 모자란 칸은 행운색 상품으로 채우기
  while (slots.length < 3) {
    const p = take(lucky.keyword, `fill${slots.length}`);
    if (!p) break;
    slots.push({ label: `행운색 · ${lucky.colorName}`, tone: 'color', product: p });
  }
  return slots;
}
