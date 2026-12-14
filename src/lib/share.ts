import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** 화면의 카드(View)를 이미지로 만들어 공유 시트를 엽니다. */
export async function shareCard(ref: { current: any }, fallbackText: string) {
  try {
    if (Platform.OS !== 'web' && ref.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(ref, { format: 'png', quality: 1 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: '꼬복이 카드 공유' });
      return true;
    }
  } catch {}
  try {
    await Share.share({ message: fallbackText });
    return true;
  } catch {
    return false;
  }
}
