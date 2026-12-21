import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeSaju, formatMinutes } from '../src/lib/saju';
import { dailyFortune, compatibility, hash, mood5, scoreHistory } from '../src/lib/fortune';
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
