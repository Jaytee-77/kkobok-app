import { comebackCopy, eveningCopy, monthOpenCopy, morningCopy } from '../src/lib/pushCopy';
import { fromTimeText, toTimeText, typeHour, typeMinute } from '../src/lib/birthTime';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeSaju, formatMinutes } from '../src/lib/saju';
import { dailyFortune, compatibility, hash, mood5, scoreHistory } from '../src/lib/fortune';
import { featuredYear, monthFortune, monthIndex, monthOpensOn, openMonthIndex, yearFortune, yearTitle } from '../src/lib/period';
import { pickLuckySlots } from '../src/lib/luckySlots';
import { levelFor, nextLevel } from '../src/lib/growth';
import type { Profile } from '../src/lib/types';
import { defaultSettings } from '../src/lib/types';

const me: Profile = {
  id: 'me', name: '딸기', gender: 'female', regionId: 'seoul', createdAt: 0,
  birth: { year: 1990, month: 5, day: 21, hour: 7, minute: 30, isLunar: false, isLeapMonth: false, timeUnknown: false },
};

test('사주 계산: 1990-05-21 07:30 서울 여 → 경오년 신사월 병술일 임진시', () => {
  const s = computeSaju(me, defaultSettings);
  assert.equal(s.year.stem + s.year.branch, '경오');
  assert.equal(s.month.stem + s.month.branch, '신사');
  assert.equal(s.day.stem + s.day.branch, '병술');
  assert.equal(s.hour!.stem + s.hour!.branch, '임진');
  assert.deepEqual(s.elementCounts, { 목: 0, 화: 3, 토: 2, 금: 2, 수: 1 });
  // 서울 보정: 약 오전 7:01
  assert.equal(formatMinutes(s.correctedMinutes!), '오전 7:01');
});

test('시각 모름이면 시주 없음', () => {
  const s = computeSaju({ ...me, birth: { ...me.birth, timeUnknown: true } }, defaultSettings);
  assert.equal(s.hour, null);
});

test('오늘의 운세는 같은 날 같은 결과, 점수 범위 유지', () => {
  const s = computeSaju(me, defaultSettings);
  const d = new Date(2026, 11, 15);
  const a = dailyFortune('me', s, d);
  const b = dailyFortune('me', s, d);
  assert.deepEqual(a, b);
  for (let i = 0; i < 60; i++) {
    const f = dailyFortune('me', s, new Date(2026, 0, 1 + i));
    assert.ok(f.score >= 40 && f.score <= 98);
    assert.equal(f.areas.length, 4);
    assert.equal(f.slots.length, 3);
    assert.ok(f.summary.length > 10);
  }
});

test('궁합 점수 범위', () => {
  const s = computeSaju(me, defaultSettings);
  const mom = computeSaju({ ...me, id: 'mom', birth: { ...me.birth, year: 1963, month: 2, day: 9 } }, defaultSettings);
  const c = compatibility(s, mom, 'me|mom');
  assert.ok(c.score >= 45 && c.score <= 98);
});

test('성장 단계', () => {
  assert.equal(levelFor(1).level, 1);
  assert.equal(levelFor(37).level, 5);
  assert.equal(nextLevel(37)!.daysLeft, 13);
  assert.equal(levelFor(400).level, 10);
  assert.equal(nextLevel(400), null);
  assert.equal(typeof hash('x'), 'number');
});

test('400일 동안 깊은 조언·행운 음식이 빠지는 날이 없음 (음수 인덱스 회귀 방지)', () => {
  const s = computeSaju(me, defaultSettings);
  for (let i = 0; i < 400; i++) {
    const f = dailyFortune(`p${i}`, s, new Date(2026, 0, 1 + i));
    assert.ok(f.deep && !f.deep.includes('undefined'));
    assert.ok(f.lucky.food && f.lucky.foodEmoji);
    assert.ok(f.deep.split(/(?<=요\.)\s/).length >= 3);
  }
});

test('30일 평균·어제 점수', () => {
  const s = computeSaju(me, defaultSettings);
  const d = new Date(2026, 11, 16, 12);
  const h = scoreHistory('id', s, d);
  const y = new Date(d);
  y.setDate(y.getDate() - 1);
  assert.equal(h.yesterday, dailyFortune('id', s, y).score);
  assert.ok(h.avg >= 40 && h.avg <= 98);
  assert.deepEqual(mood5(90), 'great');
  assert.deepEqual(mood5(40), 'bad');
});

test('행운템 3칸: 색·음식·숫자, 모자라면 행운색으로 채우고 중복 없음', () => {
  const mk = (id: string, keyword: string) => ({ id, partner: 'coupang' as const, keyword, title: id, url: 'https://x.test/' + id });
  const feed = { updatedAt: '', items: [mk('r1', 'red'), mk('r2', 'red'), mk('r3', 'red'), mk('f1', 'food:녹차'), mk('n1', 'num:7')] };
  const lucky = { keyword: 'red', colorName: '홍시색', food: '녹차', number: 7 };
  const s = pickLuckySlots(feed, lucky, 'seed');
  assert.deepEqual(s.map((x) => x.tone), ['color', 'food', 'number']);
  const noExtra = pickLuckySlots(feed, { ...lucky, food: '두부', number: 3 }, 'seed');
  assert.equal(noExtra.length, 3);
  assert.equal(new Set(noExtra.map((x) => x.product.id)).size, 3);
  assert.deepEqual(pickLuckySlots(feed, lucky, 'seed'), s); // 같은 날·같은 사람이면 같은 결과
  assert.deepEqual(pickLuckySlots(null, lucky, 'seed'), []);
});

test('신년운세: 2027년은 정미년 붉은 양의 해, 12달 점수가 월운세와 같음', () => {
  const s = computeSaju(me, defaultSettings);
  const y = yearFortune('id', s, 2027);
  assert.equal(y.ganji.korean, '정미');
  assert.equal(y.animal, '붉은 양의 해');
  assert.equal(y.months.length, 12);
  for (const m of y.months) assert.equal(monthFortune('id', s, 2027, m.month).score, m.score);
  assert.deepEqual(yearFortune('id', s, 2027), y);
  assert.equal(y.best.filter((b) => y.careful.some((c) => c.month === b.month)).length, 0);
});

test('월운세: 월주와 날짜별 점수가 오늘의 운세와 같음', () => {
  const s = computeSaju(me, defaultSettings);
  assert.equal(monthFortune('id', s, 2026, 12).ganji.korean, '경자');
  assert.equal(monthFortune('id', s, 2027, 1).ganji.korean, '신축');
  const feb = monthFortune('id', s, 2028, 2); // 윤년
  assert.equal(feb.weeks[3].label, '22–29일');
  for (const d of [...feb.best, ...feb.careful]) assert.equal(dailyFortune('id', s, new Date(2028, 1, d.day)).score, d.score);
});

test('신년운세 제목: 11월부터 다음 해', () => {
  assert.equal(featuredYear('2026-12-23'), 2027);
  assert.equal(featuredYear('2027-01-05'), 2027);
  assert.equal(featuredYear('2027-10-31'), 2027);
  assert.equal(yearTitle('2026-12-23', 2027), '2027 신년운세');
  assert.equal(yearTitle('2026-12-23', 2026), '2026년 운세');
  assert.equal(yearTitle('2027-07-01', 2027), '2027년 운세');
});

test('신년·월 운세 문장에 올해·이번 달이 남지 않음', () => {
  for (let i = 0; i < 60; i++) {
    const s = computeSaju({ ...me, birth: { ...me.birth, day: 1 + (i % 28), month: 1 + (i % 12) } }, defaultSettings);
    const text = JSON.stringify([yearFortune(`p${i}`, s, 2027), monthFortune(`p${i}`, s, 2027, 1 + (i % 12))]);
    assert.doesNotMatch(text, /올해|이번 달|이달|undefined|년는|년가 |년를/);
  }
});

test('태어난 시각 입력: 오전/오후, 자정·정오, 빈 칸과 0 구분', () => {
  const blank = toTimeText(-1, -1);
  assert.deepEqual(fromTimeText(blank), { hour: -1, minute: -1 });
  const at = (pm: boolean, h: string, m: string) => fromTimeText(typeMinute(typeHour({ ...blank, pm }, h), m));
  assert.deepEqual(at(false, '12', '0'), { hour: 0, minute: 0 });
  assert.deepEqual(at(true, '12', '5'), { hour: 12, minute: 5 });
  assert.deepEqual(at(true, '07', '30'), { hour: 19, minute: 30 });
  assert.deepEqual(at(false, '15', '00'), { hour: 15, minute: 0 }); // 24시간제로 적어도 오후 3시
  assert.deepEqual(at(false, '7', ''), { hour: 7, minute: -1 });
  assert.equal(typeMinute(blank, '00').m, '00');
  assert.equal(toTimeText(7, 0).m, '00');
  assert.equal(typeHour({ ...blank, h: '2' }, '25').h, '2');
  for (let h = 0; h < 24; h++) assert.deepEqual(fromTimeText(toTimeText(h, 0)), { hour: h, minute: 0 });
});

test('월운세는 전달 말일에 열림', () => {
  assert.equal(openMonthIndex('2026-12-27'), monthIndex(2026, 12));
  assert.equal(openMonthIndex('2026-12-31'), monthIndex(2027, 1));
  assert.equal(openMonthIndex('2027-02-27'), monthIndex(2027, 2));
  assert.equal(openMonthIndex('2027-02-28'), monthIndex(2027, 3));
  assert.equal(openMonthIndex('2028-02-28'), monthIndex(2028, 2)); // 윤년
  assert.deepEqual(monthOpensOn(monthIndex(2027, 1), '2026-12-27'), { year: 2026, month: 12, day: 31, daysLeft: 4 });
});

test('알림 문구는 모두 운세도착!으로 시작', () => {
  const ctx = { profileId: 'id', saju: computeSaju(me, defaultSettings), settings: defaultSettings, age: 2, bestMatchName: '엄마' };
  const kinds = new Set<string>();
  let prev = null as Parameters<typeof morningCopy>[3];
  for (let i = 0; i < 60; i++) {
    const d = new Date(2026, 11, 27 + i);
    const c = morningCopy(ctx, d, i, prev);
    if (prev) assert.notEqual(c.kind, prev);
    prev = c.kind;
    kinds.add(c.kind);
    for (const x of [c, eveningCopy(ctx, d)]) {
      assert.ok(x.title.startsWith('운세도착! '));
      assert.doesNotMatch(x.title + x.body, /undefined|엄마/);
    }
  }
  assert.ok(kinds.size >= 4);
  assert.ok(monthOpenCopy(1).title.startsWith('운세도착! 1월') && comebackCopy.title.startsWith('운세도착!'));
});
