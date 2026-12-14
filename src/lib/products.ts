import { FEED_URL } from '@/config';
import { getCache, setCache } from './storage';
import { hash } from './fortune';

// 쇼핑 추천(CPS) 상품은 예약 작업(GitHub Actions)이 만든 정적 JSON을 하루 한 번 받아 씁니다.
// 앱에는 API 키가 없고, 상품·제휴 링크는 미리 발급되어 JSON에 들어 있습니다.
export type Product = {
  id: string;
  partner: 'coupang' | 'adpick';
  keyword: string; // 행운색 키워드: green | red | yellow | white | navy
  title: string;
  image?: string;
  priceText?: string;
  url: string; // 위치별 subId/링크가 이미 붙은 제휴 링크
};
export type Feed = { updatedAt: string; items: Product[] };

const CACHE_KEY = 'feed';

export async function loadFeed(force = false): Promise<Feed | null> {
  const cached = await getCache<{ fetchedAt: number; feed: Feed }>(CACHE_KEY);
  const fresh = cached && Date.now() - cached.fetchedAt < 12 * 3600 * 1000;
  if (cached && fresh && !force) return cached.feed;
  try {
    const res = await fetch(FEED_URL, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(String(res.status));
    const feed = (await res.json()) as Feed;
    if (!Array.isArray(feed.items)) throw new Error('bad feed');
    await setCache(CACHE_KEY, { fetchedAt: Date.now(), feed });
    return feed;
  } catch {
    return cached?.feed ?? null; // 네트워크가 없으면 마지막 파일 사용
  }
}

export function pickProduct(feed: Feed | null, keyword: string, seedKey: string): Product | null {
  if (!feed) return null;
  const list = feed.items.filter((p) => p.keyword === keyword && /^https:\/\//.test(p.url));
  if (!list.length) return null;
  return list[hash(seedKey) % list.length];
}
