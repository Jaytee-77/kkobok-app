import React from 'react';
import { View } from 'react-native';
import { colors } from '@/constants/theme';
import { BackHeader, Card, Screen, Txt } from './ui';

export type DocSection = { title: string; body?: string; items?: string[]; todo?: string };

/** 개인정보처리방침·이용약관 같은 긴 문서 화면 */
export function DocPage({ title, intro, sections, footer }: { title: string; intro?: string; sections: DocSection[]; footer: string[] }) {
  return (
    <Screen header={<BackHeader title={title} />}>
      <View style={{ alignSelf: 'flex-start', backgroundColor: colors.dangerTint, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
        <Txt size={12} weight="bold" color={colors.danger}>
          초안 · 출시 전 전문가 검토 필요
        </Txt>
      </View>
      {intro ? (
        <Card tone="mint">
          <Txt size={14}>{intro}</Txt>
        </Card>
      ) : null}
      <View>
        {sections.map((s, i) => (
          <View key={s.title} style={{ gap: 6, paddingVertical: 14, borderTopWidth: 1, borderTopColor: colors.line }}>
            <Txt size={16} weight="bold">
              {i + 1}. {s.title}
            </Txt>
            {s.body ? <Txt size={14}>{s.body}</Txt> : null}
            {s.items?.map((it) => (
              <Txt key={it} size={14}>
                · {it}
              </Txt>
            ))}
            {s.todo ? (
              <Txt size={13} color={colors.danger}>
                {s.todo}
              </Txt>
            ) : null}
          </View>
        ))}
      </View>
      {footer.map((f) => (
        <Txt key={f} size={12} color={colors.muted}>
          {f}
        </Txt>
      ))}
    </Screen>
  );
}
