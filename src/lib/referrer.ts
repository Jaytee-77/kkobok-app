import * as Application from 'expo-application';
import { Platform } from 'react-native';
import { PLAY_STORE_URL } from '@/config';

/** 초대 링크: Play 스토어 링크에 초대 코드를 referrer로 붙입니다. */
export function inviteLink(code: string) {
  const ref = encodeURIComponent(`utm_source=invite&utm_medium=share&utm_content=${code}`);
  return `${PLAY_STORE_URL}&referrer=${ref}`;
}

/** 첫 실행 때 한 번만: Play 설치 리퍼러에서 초대 코드를 읽습니다(Android). */
export async function readInviteFromReferrer(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    const ref = await Application.getInstallReferrerAsync();
    const m = /utm_content=(BOK-[A-Z0-9]{4})/.exec(decodeURIComponent(ref));
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

export function isValidInviteCode(code: string) {
  return /^BOK-[A-Z0-9]{4}$/.test(code.trim().toUpperCase());
}
