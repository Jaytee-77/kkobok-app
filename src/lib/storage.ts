import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { defaultSettings, type AppData, type Profile, type Settings } from './types';

// 개인정보(내 정보, 저장한 사람들)는 기기 보안 저장소(암호화)에만 둡니다. 서버로 보내지 않습니다.
// 웹(개발 미리보기)에서는 보안 저장소가 없어 AsyncStorage를 씁니다.
const secure = {
  async get(key: string) {
    if (Platform.OS === 'web') return AsyncStorage.getItem(`secure_${key}`);
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string) {
    if (Platform.OS === 'web') return AsyncStorage.setItem(`secure_${key}`, value);
    return SecureStore.setItemAsync(key, value);
  },
  async del(key: string) {
    if (Platform.OS === 'web') return AsyncStorage.removeItem(`secure_${key}`);
    return SecureStore.deleteItemAsync(key);
  },
};

const K = {
  me: 'kkobok_me',
  peopleIndex: 'kkobok_people_index',
  person: (id: string) => `kkobok_person_${id}`,
  settings: 'kkobok_settings',
  data: 'kkobok_data',
  products: 'kkobok_products_cache',
};

export function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function newInviteCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `BOK-${s}`;
}

export const defaultData = (): AppData => ({
  visitDays: [],
  revealedDays: [],
  diary: {},
  shareCount: 0,
  inviteCode: newInviteCode(),
  installReferrerChecked: false,
  lastLevelCelebrated: 0,
});

export async function loadMe(): Promise<Profile | null> {
  const v = await secure.get(K.me);
  return v ? (JSON.parse(v) as Profile) : null;
}
export async function saveMe(p: Profile) {
  await secure.set(K.me, JSON.stringify(p));
}

// 보안 저장소는 항목당 크기가 작아서 사람마다 따로 저장합니다.
export async function loadPeople(): Promise<Profile[]> {
  const idx = await secure.get(K.peopleIndex);
  const ids: string[] = idx ? JSON.parse(idx) : [];
  const out: Profile[] = [];
  for (const id of ids) {
    const v = await secure.get(K.person(id));
    if (v) out.push(JSON.parse(v));
  }
  return out;
}
export async function savePeople(people: Profile[]) {
  const prevIdx = await secure.get(K.peopleIndex);
  const prev: string[] = prevIdx ? JSON.parse(prevIdx) : [];
  for (const p of people) await secure.set(K.person(p.id), JSON.stringify(p));
  for (const id of prev) if (!people.find((p) => p.id === id)) await secure.del(K.person(id));
  await secure.set(K.peopleIndex, JSON.stringify(people.map((p) => p.id)));
}

export async function loadSettings(): Promise<Settings> {
  const v = await AsyncStorage.getItem(K.settings);
  return { ...defaultSettings, ...(v ? JSON.parse(v) : {}) };
}
export async function saveSettings(s: Settings) {
  await AsyncStorage.setItem(K.settings, JSON.stringify(s));
}

export async function loadData(): Promise<AppData> {
  const v = await AsyncStorage.getItem(K.data);
  return { ...defaultData(), ...(v ? JSON.parse(v) : {}) };
}
export async function saveData(d: AppData) {
  await AsyncStorage.setItem(K.data, JSON.stringify(d));
}

export async function getCache<T>(key: string): Promise<T | null> {
  const v = await AsyncStorage.getItem(`cache_${key}`);
  return v ? (JSON.parse(v) as T) : null;
}
export async function setCache(key: string, value: unknown) {
  await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(value));
}

/** 데이터 옮기기용 묶음 */
export type BackupBundle = { v: 1; me: Profile; people: Profile[]; settings: Settings; data: AppData; exportedAt: number };

export async function wipeAll() {
  const people = await loadPeople();
  for (const p of people) await secure.del(K.person(p.id));
  await secure.del(K.peopleIndex);
  await secure.del(K.me);
  await AsyncStorage.multiRemove([K.settings, K.data]);
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith('cache_') || k.startsWith('secure_')));
}
