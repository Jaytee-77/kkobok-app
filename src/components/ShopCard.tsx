import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { DISCLOSURE } from '@/config';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { loadFeed, pickLuckySlots, type LuckySlot } from '@/lib/products';
import { Button, Card, Chip, Txt } from './ui';

type Lucky = { keyword: string; colorName: string; food: string; number: number };
const TONE_COLOR = { color: colors.persimmon, food: colors.pine, number: '#8A6216' } as const;

/**
 * 오늘의 행운템 (쿠팡파트너스·애드픽 CPS).
 * 행운색·행운 음식·행운 숫자에 맞춘 상품 3개를 밀어서 넘기거나 < > 버튼으로 봐요.
 * 상품이 하나도 없으면 카드를 숨겨요.
 */
export function ShopCard({ lucky, seedKey, placement }: { lucky: Lucky; seedKey: string; placement: string }) {
  const [slots, setSlots] = useState<LuckySlot[]>([]);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const scroller = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    let alive = true;
    loadFeed().then((f) => {
      if (!alive) return;
      setSlots(pickLuckySlots(f, lucky, seedKey));
      setIndex(0);
    });
    return () => {
      alive = false;
    };
  }, [lucky.keyword, lucky.colorName, lucky.food, lucky.number, seedKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!slots.length) return null;
  const count = slots.length;

  const goTo = (i: number) => {
    const next = (i + count) % count; // 끝에서 누르면 처음으로
    setIndex(next);
    scroller.current?.scrollTo({ x: next * width, animated: true });
  };
  const onSwipeEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };
  const open = (s: LuckySlot, i: number) => {
    track('shop_card_click', { partner: s.product.partner, placement, keyword: s.product.keyword, slot: s.tone, position: i + 1, product_id: s.product.id });
    Linking.openURL(s.product.url);
  };
  const partners = new Set(slots.map((s) => s.product.partner));

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt size={15} weight="bold">
          꼬복이가 고른 오늘의 행운템
        </Txt>
        <Chip text="광고" tone="line" />
      </View>

      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessibilityLabel="오늘의 행운템" accessibilityHint="옆으로 밀어서 다른 상품을 볼 수 있어요">
        {width > 0 ? (
          <ScrollView ref={scroller} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onSwipeEnd} scrollEventThrottle={16}>
            {slots.map((s, i) => (
              <View key={s.product.id} style={{ width, gap: 12 }}>
                <Pressable onPress={() => open(s, i)} accessibilityRole="link" style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <View style={{ width: 84, height: 84, borderRadius: 14, backgroundColor: '#F3EBDD', overflow: 'hidden' }}>
                    {s.product.image ? <Image source={{ uri: s.product.image }} style={{ width: 84, height: 84 }} contentFit="cover" /> : null}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt size={12} weight="bold" color={TONE_COLOR[s.tone]}>
                      {s.label}
                    </Txt>
                    <Txt size={15} weight="bold" numberOfLines={2}>
                      {s.product.title}
                    </Txt>
                    <Txt size={13} color={colors.muted}>
                      {s.product.priceText ? `${s.product.priceText} · ` : ''}최저가는 쇼핑몰에서 확인
                    </Txt>
                  </View>
                </Pressable>
                <Button title={s.product.partner === 'coupang' ? '쿠팡에서 보기' : '쇼핑몰에서 보기'} kind="outline" small chevron onPress={() => open(s, i)} />
              </View>
            ))}
          </ScrollView>
        ) : null}
      </View>

      {count > 1 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <ArrowButton dir="prev" onPress={() => goTo(index - 1)} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {slots.map((s, i) => (
              <View key={s.product.id} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i === index ? colors.pine : '#D8CFBD' }} />
            ))}
            <Txt size={12} color={colors.muted} style={{ marginLeft: 6 }} accessibilityLiveRegion="polite">
              {index + 1} / {count}
            </Txt>
          </View>
          <ArrowButton dir="next" onPress={() => goTo(index + 1)} />
        </View>
      ) : null}

      {partners.has('coupang') ? (
        <Txt size={12} color={colors.muted}>
          {DISCLOSURE.coupang}
        </Txt>
      ) : null}
      {partners.has('adpick') ? (
        <Txt size={12} color={colors.muted}>
          {DISCLOSURE.adpick}
        </Txt>
      ) : null}
    </Card>
  );
}

function ArrowButton({ dir, onPress }: { dir: 'prev' | 'next'; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={dir === 'prev' ? '이전 상품' : '다음 상품'}
      onPress={onPress}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d={dir === 'prev' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} stroke={colors.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}
