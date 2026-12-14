// 매일 15시 이후 실행: 쿠팡 파트너스 리포트(클릭·주문·취소·수익)를 subId별로 받아
// reports/coupang-YYYYMMDD.json으로 남깁니다. 앱의 익명 통계(shop_card_click)와
// 맞춰 보며 정산을 크로스체크하는 용도입니다. 결과는 공개 폴더(feed)에 두지 않습니다.
import { writeFileSync, mkdirSync } from 'node:fs';
import { BASE, coupang, coupangEnabled, sleep } from './coupang.mjs';

if (!coupangEnabled) {
  console.log('쿠팡 키가 없어 건너뜀');
  process.exit(0);
}

const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
const end = new Date(Date.now() - 24 * 3600 * 1000); // 어제까지 확정
const start = new Date(end.getTime() - 6 * 24 * 3600 * 1000); // 최근 7일
const qs = `startDate=${ymd(start)}&endDate=${ymd(end)}`;

const out = { range: [ymd(start), ymd(end)], fetchedAt: new Date().toISOString() };
for (const kind of ['clicks', 'orders', 'cancels', 'commission']) {
  try {
    const json = await coupang('GET', `${BASE}/v1/reports/${kind}?${qs}`);
    out[kind] = json.data ?? [];
  } catch (e) {
    out[kind] = { error: e.message };
  }
  await sleep(2000);
}

mkdirSync('reports', { recursive: true });
const file = `reports/coupang-${ymd(end)}.json`;
writeFileSync(file, JSON.stringify(out, null, 2));
console.log(`저장: ${file}`);
