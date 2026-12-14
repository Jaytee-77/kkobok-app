import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { BackupBundle } from './storage';

// 데이터 옮기기: 서버를 거치지 않고 QR(폰 → 폰) 또는 파일로 옮깁니다.
// QR에는 용량 한계가 있어 한 줄 기록(일기)은 빼고, 방문 기록은 비트맵으로 압축합니다.

function encodeVisits(days: string[]): { start: string; bits: string } | null {
  if (!days.length) return null;
  const sorted = [...days].sort();
  const start = sorted[0];
  const s = new Date(`${start}T12:00:00`).getTime();
  const idx = sorted.map((d) => Math.round((new Date(`${d}T12:00:00`).getTime() - s) / 86400000));
  const max = Math.max(...idx);
  const bytes = new Uint8Array(Math.floor(max / 8) + 1);
  idx.forEach((i) => (bytes[i >> 3] |= 1 << (i & 7)));
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return { start, bits: btoa(bin) };
}

function decodeVisits(v: { start: string; bits: string } | null): string[] {
  if (!v) return [];
  const bin = atob(v.bits);
  const s = new Date(`${v.start}T12:00:00`);
  const out: string[] = [];
  for (let i = 0; i < bin.length * 8; i++) {
    if (bin.charCodeAt(i >> 3) & (1 << (i & 7))) {
      const d = new Date(s);
      d.setDate(d.getDate() + i);
      out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
  }
  return out;
}

export function toQrPayload(b: BackupBundle): string {
  const compact = {
    k: 'kkobok1',
    me: b.me,
    pp: b.people,
    st: b.settings,
    v: encodeVisits(b.data.visitDays),
    lc: b.data.lastLevelCelebrated,
    ic: b.data.inviteCode,
    sc: b.data.shareCount,
  };
  return JSON.stringify(compact);
}

export function fromQrPayload(text: string): BackupBundle | null {
  try {
    const c = JSON.parse(text);
    if (c.k !== 'kkobok1' || !c.me) return null;
    return {
      v: 1,
      me: c.me,
      people: c.pp ?? [],
      settings: c.st,
      data: {
        visitDays: decodeVisits(c.v),
        revealedDays: [],
        diary: {},
        shareCount: c.sc ?? 0,
        inviteCode: c.ic,
        installReferrerChecked: true,
        lastLevelCelebrated: c.lc ?? 0,
      },
      exportedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

export async function exportToFile(b: BackupBundle) {
  const f = new File(Paths.cache, 'kkobok-backup.json');
  if (f.exists) f.delete();
  f.create();
  await f.write(JSON.stringify(b));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: '꼬복이 데이터 저장' });
  }
}

export async function readBundleFromUri(uri: string): Promise<BackupBundle | null> {
  try {
    const text = await new File(uri).text();
    const b = JSON.parse(text) as BackupBundle;
    if (b.v !== 1 || !b.me) return null;
    return b;
  } catch {
    return null;
  }
}
