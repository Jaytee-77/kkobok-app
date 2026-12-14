import { Platform } from 'react-native';
import type { KkobokWidgetProps } from '@/widgets/KkobokWidget';

const BG = { basic: '#FBF7EE', sprout: '#E3EFDF', gold: '#F3D88F' } as const;

/** 위젯 내용 갱신 (Android 개발 빌드에서만 동작) */
export function updateWidget(p: Omit<KkobokWidgetProps, 'bg'> & { theme: keyof typeof BG }) {
  if (Platform.OS !== 'android') return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const w = require('@/widgets/KkobokWidget').default;
    w.updateSnapshot({ title: p.title, sub: p.sub, footer: p.footer, bg: BG[p.theme] });
  } catch {}
}
