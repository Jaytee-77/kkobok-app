// 웹 미리보기용: 광고 SDK는 네이티브 전용이라 웹에서는 빈 구현을 씁니다.
export function adsModule(): null {
  return null;
}
export function bannerUnitId(): string | null {
  return null;
}
export async function initAds() {}
export async function showAdPrivacyOptions(): Promise<boolean> {
  return false;
}
export function showRewarded(): Promise<boolean> {
  return Promise.resolve(true);
}
