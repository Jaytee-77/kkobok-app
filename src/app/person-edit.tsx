import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, View } from 'react-native';
import { BirthForm, emptyBirthForm, validateBirthForm, type BirthFormValue } from '@/components/BirthForm';
import { Kkobok } from '@/components/Kkobok';
import { BackHeader, Button, Card, Screen, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import { compatibility } from '@/lib/fortune';
import { useApp } from '@/lib/state';
import { newId } from '@/lib/storage';

export default function PersonEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { people, upsertPerson, removePerson, me, saju, sajuOf } = useApp();
  const existing = people.find((p) => p.id === id);
  const [form, setForm] = useState<BirthFormValue>(
    existing
      ? {
          name: existing.name,
          birth: existing.birth,
          gender: existing.gender,
          regionId: existing.regionId,
          relation: existing.relation,
        }
      : { ...emptyBirthForm(), relation: '친구' },
  );
  const [error, setError] = useState<string | null>(null);
  const compat = useMemo(() => (existing && saju && me ? compatibility(saju, sajuOf(existing), `${me.id}|${existing.id}`) : null), [existing, saju, me, sajuOf]);

  const save = async () => {
    const err = validateBirthForm(form);
    if (err) return setError(err);
    await upsertPerson({
      id: existing?.id ?? newId(),
      name: form.name.trim(),
      birth: form.birth,
      gender: form.gender,
      regionId: form.regionId,
      relation: form.relation,
      createdAt: existing?.createdAt ?? Date.now(),
    });
    router.back();
  };
  const remove = () => {
    if (!existing) return;
    const go = async () => {
      await removePerson(existing.id);
      router.back();
    };
    if (Platform.OS === 'web') return go();
    Alert.alert(`${existing.name}님을 지울까요?`, '이 폰에서만 지워져요.', [
      { text: '취소', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: go },
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen header={<BackHeader title={existing ? `${existing.name}님` : '사람 추가'} />}>
        {existing && compat ? (
          <Card tone="gold" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Kkobok mood="happy" size={72} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt size={13} weight="bold" color={colors.pine}>
                나와의 궁합 · {compat.relation}
              </Txt>
              <Txt serif size={36} lh={40}>
                {compat.score}
                <Txt serif size={16}>
                  점
                </Txt>
              </Txt>
              <Txt size={14}>{compat.line}</Txt>
            </View>
          </Card>
        ) : null}
        {existing ? (
          <Button
            title="궁합 카드 공유하기"
            kind="kakao"
            chevron
            onPress={() =>
              router.push({
                pathname: '/share',
                params: { type: 'compat', id: existing.id },
              })
            }
          />
        ) : null}
        <BirthForm value={form} onChange={setForm} mode="person" />
        {error ? (
          <Txt size={14} color={colors.danger} weight="bold">
            {error}
          </Txt>
        ) : null}
        <Button title={existing ? '저장하기' : '추가하기'} onPress={save} />
        {existing ? <Button title="이 사람 지우기" kind="outline" onPress={remove} /> : null}
        <Txt size={12} color={colors.muted}>
          입력한 정보는 이 폰에만 저장돼요.
        </Txt>
      </Screen>
    </KeyboardAvoidingView>
  );
}
