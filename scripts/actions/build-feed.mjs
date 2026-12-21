// 매일 한 번 실행: 행운색별 추천 상품을 모아 feed/feed.json을 만듭니다.
// 앱은 이 정적 파일만 받아 쓰므로 서버도, 앱 속 API 키도 필요 없습니다.
//
// 비밀 변수 (GitHub › Settings › Secrets and variables › Actions)
//   COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY  쿠팡 파트너스 Open API
//   ADPICK_AFFID                            애드픽 회원 코드(쇼핑 피드용)
//   ADPICK_FEED_URL (선택)                  애드픽 쇼핑 피드 주소를 바꾸고 싶을 때
import { writeFileSync, mkdirSync } from 'node:fs';
import { BASE, coupang, coupangEnabled, sleep } from './coupang.mjs';
import { FOODS, KEYWORDS, NUMBERS } from './keywords.mjs';

const OUT = process.env.FEED_OUT ?? 'feed/feed.json';
const PER_KEYWORD = 4;
const items = [];

// 1) 쿠팡: 검색 API 결과의 productUrl에는 이미 내 제휴 추적이 붙어 있습니다.
//    subId로 노출 위치(today_detail)를 나눠 정산 리포트와 맞춰 봅니다.
async function searchCoupang(keyword, query, limit) {
  try {
    const qs = new URLSearchParams({ keyword: query, limit: String(limit), subId: 'kkobok_today' }).toString();
    const json = await coupang('GET', `${BASE}/products/search?${qs}`);
    for (const p of json.data?.productData ?? []) {
      items.push({
        id: `c${p.productId}`,
        partner: 'coupang',
        keyword,
        title: p.productName,
        image: p.productImage,
        priceText: p.productPrice ? `${Number(p.productPrice).toLocaleString('ko-KR')}원` : undefined,
        url: p.productUrl,
      });
    }
  } catch (e) {
    console.warn(`쿠팡 ${keyword}: ${e.message}`);
  }
  await sleep(7000); // 검색 API 분당 호출 제한 대비
}

async function fromCoupang() {
  if (!coupangEnabled) return console.log('쿠팡 키가 없어 건너뜀');
  const day = new Date().getDate();
  // 행운색: 3개 이상 있어야 음식·숫자 상품이 없는 날에도 카드 3칸을 채울 수 있어요
  for (const [keyword, queries] of Object.entries(KEYWORDS)) await searchCoupang(keyword, queries[day % queries.length], PER_KEYWORD);
  // 행운 음식·숫자: 칸마다 하나만 쓰므로 조금만
  for (const [food, query] of Object.entries(FOODS)) await searchCoupang(`food:${food}`, query, 2);
  for (const [n, query] of Object.entries(NUMBERS)) await searchCoupang(`num:${n}`, query, 2);
}

// 2) 애드픽 쇼핑메이트: 회원 코드로 받는 공개 쇼핑 피드. 1분에 한 번 이하로만 호출합니다.
//    응답 필드 이름은 애드픽 가이드에 맞춰 확인해 주세요(아래는 흔한 이름을 모두 받아 줌).
async function fromAdpick() {
  const affid = process.env.ADPICK_AFFID;
  if (!affid) return console.log('애드픽 코드가 없어 건너뜀');
  const url = process.env.ADPICK_FEED_URL ?? `https://adpick.co.kr/apis/sdk_shopping.php?affid=${encodeURIComponent(affid)}`;
  try {
    const res = await fetch(url);
    const json = await res.json();
    const list = Array.isArray(json) ? json : (json.data ?? json.list ?? json.items ?? []);
    const keys = Object.keys(KEYWORDS);
    list.slice(0, 40).forEach((p, i) => {
      const link = p.url ?? p.link ?? p.landing_url ?? p.trackingUrl;
      if (!link || !/^https:\/\//.test(link)) return;
      items.push({
        id: `a${p.id ?? p.product_id ?? i}`,
        partner: 'adpick',
        keyword: matchKeyword(p.title ?? p.name ?? '') ?? keys[i % keys.length],
        title: p.title ?? p.name ?? p.product_name,
        image: p.image ?? p.img ?? p.thumbnail,
        priceText: p.price ? `${Number(p.price).toLocaleString('ko-KR')}원` : undefined,
        url: link,
      });
    });
  } catch (e) {
    console.warn(`애드픽: ${e.message}`);
  }
}

function matchKeyword(title) {
  const map = { green: /초록|그린|green|민트/i, red: /빨강|레드|red|홍/i, yellow: /노랑|옐로|yellow|골드|꿀/i, white: /흰|화이트|white|아이보리/i, navy: /남색|네이비|navy|블루/i };
  return Object.entries(map).find(([, re]) => re.test(title))?.[0];
}

await fromCoupang();
await fromAdpick();

const feed = { updatedAt: new Date().toISOString(), items: items.filter((p) => p.title && p.url) };
mkdirSync(OUT.split('/').slice(0, -1).join('/') || '.', { recursive: true });
writeFileSync(OUT, JSON.stringify(feed));
console.log(`feed.json: ${feed.items.length}개 상품`);
if (!feed.items.length && process.env.REQUIRE_ITEMS) process.exit(1);
