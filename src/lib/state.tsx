import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import { ageBand, peopleBand, setStatsEnabled, setUserBuckets, track } from './analytics';
import { dailyFortune, dateKey, scoreHistory, todayMatch, type DailyFortune, type ScoreHistory } from './fortune';
import { levelFor } from './growth';
import { rescheduleAll } from './notifications';
import { readInviteFromReferrer } from './referrer';
import { ageOn, computeSaju, formatMinutes, type SajuResult } from './saju';
import * as store from './storage';
import type { AppData, Profile, Settings } from './types';
import { defaultSettings } from './types';
import { updateWidget } from './widget';

type Ctx = {
  ready: boolean;
  me: Profile | null;
  people: Profile[];
  settings: Settings;
  data: AppData;
  saju: SajuResult | null;
  today: DailyFortune | null;
  /** 최근 30일 평균·어제 점수 */
  history: ScoreHistory | null;
  /** 오늘 광고를 보고 자세히 보기를 열었는지 */
  detailUnlocked: boolean;
  todayKey: string;
  /** 꼬복이 나이 = 앱을 연 날 수 */
  age: number;
  revealedToday: boolean;
  streak: number;
  saveMe: (p: Profile) => Promise<void>;
  upsertPerson: (p: Profile) => Promise<void>;
  removePerson: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  updateData: (fn: (d: AppData) => AppData) => Promise<void>;
  reveal: () => Promise<void>;
  sajuOf: (p: Profile) => SajuResult;
  exportBundle: () => store.BackupBundle | null;
  importBundle: (b: store.BackupBundle) => Promise<void>;
  wipe: () => Promise<void>;
};

const AppCtx = createContext<Ctx | null>(null);

function computeStreak(days: string[], todayKey: string) {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(todayKey)) return 0;
  while (set.has(dateKey(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [me, setMe] = useState<Profile | null>(null);
  const [people, setPeople] = useState<Profile[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [data, setData] = useState<AppData>(store.defaultData());
  const [todayKey, setTodayKey] = useState(dateKey(new Date()));
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // 처음 불러오기
  useEffect(() => {
    (async () => {
      const [m, ps, s, d] = await Promise.all([store.loadMe(), store.loadPeople(), store.loadSettings(), store.loadData()]);
      // 초대 리퍼러(첫 실행 1회)
      if (!d.installReferrerChecked) {
        const code = await readInviteFromReferrer();
        d.installReferrerChecked = true;
        if (code && code !== d.inviteCode) {
          d.invitedBy = code;
          track('invite_install', { source: 'referrer' });
        }
        await store.saveData(d);
      }
      setMe(m);
      setPeople(ps);
      setSettings(s);
      setData(d);
      await setStatsEnabled(s.statsOn);
      setReady(true);
    })();
  }, []);

  // 앱을 열 때마다(포그라운드) 오늘 방문 기록 → 꼬복이 나이 +1 (하루 한 번)
  const markVisit = useCallback(async () => {
    const k = dateKey(new Date());
    setTodayKey(k);
    const d = dataRef.current;
    if (!d.visitDays.includes(k)) {
      const next = { ...d, visitDays: [...d.visitDays, k] };
      setData(next);
      await store.saveData(next);
    }
  }, []);
  useEffect(() => {
    if (!ready || !me) return;
    // 외부 상태(앱 포그라운드)와 동기화하는 효과라 의도적으로 바로 호출
    // eslint-disable-next-line react-hooks/set-state-in-effect
    markVisit();
    const sub = RNAppState.addEventListener('change', (st) => st === 'active' && markVisit());
    return () => sub.remove();
  }, [ready, me, markVisit]);

  const saju = useMemo(() => (me ? computeSaju(me, settings) : null), [me, settings]);
  const today = useMemo(() => (me && saju ? dailyFortune(me.id, saju, new Date(`${todayKey}T12:00:00`), settings.tone) : null), [me, saju, todayKey, settings.tone]);
  const history = useMemo(() => (me && saju ? scoreHistory(me.id, saju, new Date(`${todayKey}T12:00:00`)) : null), [me, saju, todayKey]);
  const detailUnlocked = (data.deepUnlockedDays ?? []).includes(todayKey);
  // [테스트 전용] debugAge가 있으면 그 나이로 보여 줘요. 출시 전 debugAge와 함께 삭제.
  const age = data.debugAge ?? data.visitDays.length;
  const revealedToday = data.revealedDays.includes(todayKey);
  const streak = computeStreak(data.visitDays, todayKey);

  const sajuOf = useCallback((p: Profile) => computeSaju(p, settings), [settings]);

  // 알림 예약·위젯·통계 속성 갱신 (내 정보, 설정, 나이가 바뀔 때)
  useEffect(() => {
    if (!ready || !me || !saju) return;
    let best: string | undefined;
    if (people.length) {
      const now = new Date();
      best = [...people].sort((a, b) => todayMatch(saju, computeSaju(b, settings), now, `${me.id}|${b.id}`) - todayMatch(saju, computeSaju(a, settings), now, `${me.id}|${a.id}`))[0]?.name;
    }
    rescheduleAll({
      profileId: me.id,
      saju,
      settings,
      age,
      bestMatchName: best,
    }).catch(() => {});
    setUserBuckets({
      ageBand: ageBand(ageOn(me, new Date())),
      gender: me.gender,
      level: levelFor(age).level,
      peopleBand: peopleBand(people.length),
    });
  }, [ready, me, saju, settings, age, people]);

  useEffect(() => {
    if (!today) return;
    const morning = formatMinutes(settings.morningHour * 60 + settings.morningMinute);
    updateWidget(
      revealedToday
        ? {
            title: `${today.score}점 · ${today.weather}`,
            sub: `내일 운세는 ${morning}에 공개`,
            footer: `꼬복이 ${age}살 · 연속 ${streak}일`,
            theme: settings.widgetTheme,
          }
        : {
            title: today.hint.replace('오늘은 ', ''),
            sub: '눌러서 등껍질 열기',
            footer: `꼬복이 ${age}살 · 연속 ${streak}일`,
            theme: settings.widgetTheme,
          },
    );
  }, [today, revealedToday, age, streak, settings.widgetTheme, settings.morningHour, settings.morningMinute]);

  const saveMe = useCallback(
    async (p: Profile) => {
      await store.saveMe(p);
      setMe(p);
      await setStatsEnabled(settings.statsOn);
    },
    [settings.statsOn],
  );
  const upsertPerson = useCallback(
    async (p: Profile) => {
      const exists = people.some((x) => x.id === p.id);
      const next = exists ? people.map((x) => (x.id === p.id ? p : x)) : [...people, p].slice(0, 10);
      await store.savePeople(next);
      setPeople(next);
      if (!exists) track('person_add', { relation: p.relation ?? '기타' });
    },
    [people],
  );
  const removePerson = useCallback(
    async (id: string) => {
      const next = people.filter((x) => x.id !== id);
      await store.savePeople(next);
      setPeople(next);
    },
    [people],
  );
  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await store.saveSettings(next);
      if (patch.statsOn !== undefined) await setStatsEnabled(patch.statsOn);
    },
    [settings],
  );
  const updateData = useCallback(async (fn: (d: AppData) => AppData) => {
    const next = fn(dataRef.current);
    setData(next);
    await store.saveData(next);
  }, []);
  const reveal = useCallback(async () => {
    await updateData((d) => (d.revealedDays.includes(todayKey) ? d : { ...d, revealedDays: [...d.revealedDays, todayKey] }));
    track('shell_open', {
      score_band: today ? Math.floor(today.score / 10) * 10 : 0,
    });
  }, [todayKey, today, updateData]);

  const exportBundle = useCallback((): store.BackupBundle | null => {
    if (!me) return null;
    return { v: 1, me, people, settings, data, exportedAt: Date.now() };
  }, [me, people, settings, data]);

  const importBundle = useCallback(
    async (b: store.BackupBundle) => {
      // 꼬복이 나이는 둘 중 더 많은 쪽으로
      const mergedDays = Array.from(new Set([...b.data.visitDays, ...data.visitDays])).sort();
      const nextData = { ...b.data, visitDays: mergedDays };
      await store.saveMe(b.me);
      await store.savePeople(b.people);
      await store.saveSettings(b.settings);
      await store.saveData(nextData);
      setMe(b.me);
      setPeople(b.people);
      setSettings(b.settings);
      setData(nextData);
    },
    [data.visitDays],
  );

  const wipe = useCallback(async () => {
    await store.wipeAll();
    await setStatsEnabled(false);
    setMe(null);
    setPeople([]);
    setSettings(defaultSettings);
    setData(store.defaultData());
  }, []);

  const value: Ctx = {
    ready,
    me,
    people,
    settings,
    data,
    saju,
    today,
    history,
    detailUnlocked,
    todayKey,
    age,
    revealedToday,
    streak,
    saveMe,
    upsertPerson,
    removePerson,
    updateSettings,
    updateData,
    reveal,
    sajuOf,
    exportBundle,
    importBundle,
    wipe,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp must be used inside AppProvider');
  return c;
}
