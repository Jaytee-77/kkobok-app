import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { DISCLOSURE } from '@/config';
import { colors } from '@/constants/theme';
import { track } from '@/lib/analytics';
import { loadFeed, pickProduct, type Product } from '@/lib/products';
import { Button, Card, Chip, Txt } from './ui';

/** 오늘의 행운템 (쿠팡파트너스·애드픽 CPS). 상품이 없으면 카드를 숨깁니다. */
export function ShopCard({ keyword, colorName, seedKey, placement }: { keyword: string; colorName: string; seedKey: string; placement: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  useEffect(() => {
    let alive = true;
    loadFeed().then((f) => alive && setProduct(pickProduct(f, keyword, seedKey)));
    return () => {
      alive = false;
    };
  }, [keyword, seedKey]);
  if (!product) return null;
  const open = () => {
    track('shop_card_click', {
      partner: product.partner,
      placement,
      keyword,
      product_id: product.id,
    });
    Linking.openURL(product.url);
  };
  return (
    <Card>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Txt size={15} weight="bold">
          꼬복이가 고른 오늘의 행운템
        </Txt>
        <Chip text="광고" tone="line" />
      </View>
      <Pressable onPress={open} accessibilityRole="link" style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View
          style={{
            width: 84,
            height: 84,
            borderRadius: 14,
            backgroundColor: '#F3EBDD',
            overflow: 'hidden',
          }}
        >
          {product.image ? <Image source={{ uri: product.image }} style={{ width: 84, height: 84 }} contentFit="cover" /> : null}
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={12} weight="bold" color={colors.persimmon}>
            행운색 · {colorName}
          </Txt>
          <Txt size={15} weight="bold" numberOfLines={2}>
            {product.title}
          </Txt>
          <Txt size={13} color={colors.muted}>
            {product.priceText ? `${product.priceText} · ` : ''}최저가는 쇼핑몰에서 확인
          </Txt>
        </View>
      </Pressable>
      <Button title={product.partner === 'coupang' ? '쿠팡에서 보기' : '쇼핑몰에서 보기'} kind="outline" small chevron onPress={open} />
      <Txt size={12} color={colors.muted}>
        {product.partner === 'coupang' ? DISCLOSURE.coupang : DISCLOSURE.adpick}
      </Txt>
    </Card>
  );
}
