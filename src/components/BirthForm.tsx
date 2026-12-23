import { isValidSolarDate } from 'manseryeok';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { fromTimeText, toTimeText, typeHour, typeMinute, type TimeText } from '@/lib/birthTime';
import { REGIONS, regionById } from '@/lib/regions';
import type { BirthInput, Gender, Relation } from '@/lib/types';
import { ExpandIcon, Toggle, Txt } from './ui';

export type BirthFormValue = {
  name: string;
  birth: BirthInput;
  gender: Gender;
  regionId: string;
  relation?: Relation;
};

export const emptyBirthForm = (): BirthFormValue => ({
  name: '',
  birth: {
    year: 0,
    month: 0,
    day: 0,
    // -1 = 아직 적지 않음 (0시·0분과 구분)
    hour: -1,
    minute: -1,
    isLunar: false,
    isLeapMonth: false,
    timeUnknown: false,
  },
  gender: 'female',
  regionId: 'seoul',
});

export function validateBirthForm(v: BirthFormValue): string | null {
  if (!v.name.trim()) return '이름이나 별칭을 적어 주세요.';
  const { year, month, day, hour, minute, isLunar, timeUnknown } = v.birth;
  if (!(year >= 1900 && year <= 2050)) return '태어난 해를 1900~2050 사이로 적어 주세요.';
  if (!(month >= 1 && month <= 12)) return '태어난 달을 확인해 주세요.';
  if (isLunar ? !(day >= 1 && day <= 30) : !isValidSolarDate(year, month, day)) return '태어난 날을 확인해 주세요.';
  if (!timeUnknown && !(hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59)) return '태어난 시와 분을 모두 적어 주세요. 모르면 ‘몰라요’를 눌러 주세요.';
  return null;
}

const RELATIONS: Relation[] = ['가족', '연인', '친구', '직장', '기타'];

function NumField({ value, onChange, placeholder, width, label, max }: { value: number; onChange: (n: number) => void; placeholder: string; width: number; label: string; max: number }) {
  return (
    <TextInput
      accessibilityLabel={label}
      value={value ? String(value) : ''}
      onChangeText={(t) => onChange(Math.min(max, Number(t.replace(/[^0-9]/g, '')) || 0))}
      keyboardType="number-pad"
      maxLength={String(max).length}
      placeholder={placeholder}
      placeholderTextColor="#A39C90"
      style={[fieldStyle, { width, textAlign: 'center' }]}
    />
  );
}

const fieldStyle = {
  height: 48,
  borderWidth: 1.5,
  borderColor: colors.field,
  borderRadius: 14,
  backgroundColor: colors.white,
  paddingHorizontal: 12,
  // Android: Noto Sans KR은 글꼴 여백이 커서 높이가 정해진 입력칸에서 글자(예시 문구 포함)가 위로 밀려 잘려요.
  // 글꼴 여백과 기본 세로 여백을 없애고 세로 가운데로 맞춰요.
  includeFontPadding: false,
  paddingVertical: 0,
  textAlignVertical: 'center',
  fontFamily: fonts.sans,
  fontSize: 16,
  color: colors.ink,
} as const;

function Segmented<T extends string>({ options, value, onChange }: { options: { v: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {options.map((o) => {
        const on = o.v === value;
        return (
          <Pressable
            key={o.v}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.v)}
            style={{
              flex: 1,
              height: 44,
              borderRadius: 12,
              borderWidth: on ? 1.5 : 1.5,
              borderColor: on ? colors.pine : colors.field,
              backgroundColor: on ? colors.mint : colors.white,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Txt size={15} weight={on ? 'bold' : 'regular'}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <Txt size={14} weight="bold">
      {children}
    </Txt>
  );
}

function TimeField({ birth, onChange }: { birth: BirthInput; onChange: (patch: Partial<BirthInput>) => void }) {
  const unknown = birth.timeUnknown;
  const [text, setText] = useState<TimeText>(() => (unknown ? toTimeText(-1, -1) : toTimeText(birth.hour, birth.minute)));
  const update = (next: TimeText) => {
    setText(next);
    onChange({ ...fromTimeText(next), timeUnknown: false });
  };
  const toggleUnknown = () => {
    setText(toTimeText(-1, -1));
    onChange(unknown ? { hour: -1, minute: -1, timeUnknown: false } : { hour: 0, minute: 0, timeUnknown: true });
  };
  const input = (label: string, value: string, placeholder: string, onText: (t: string) => void) => (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onText}
      onBlur={() => !unknown && setText(toTimeText(birth.hour, birth.minute))}
      keyboardType="number-pad"
      maxLength={2}
      placeholder={placeholder}
      placeholderTextColor="#A39C90"
      style={[fieldStyle, { width: 60, textAlign: 'center' }]}
    />
  );
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Label>태어난 시각</Label>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: unknown }} hitSlop={10} onPress={toggleUnknown} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: colors.pine, backgroundColor: unknown ? colors.pine : colors.white }} />
          <Txt size={13} color={colors.muted}>
            몰라요
          </Txt>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', opacity: unknown ? 0.45 : 1 }}>
        <View style={{ width: 116 }}>
          <Segmented
            options={[
              { v: 'am', label: '오전' },
              { v: 'pm', label: '오후' },
            ]}
            value={text.pm ? 'pm' : 'am'}
            onChange={(v) => update({ ...text, pm: v === 'pm' })}
          />
        </View>
        {input('태어난 시', text.h, '7', (t) => update(typeHour(text, t)))}
        <Txt>시</Txt>
        {input('태어난 분', text.m, '30', (t) => update(typeMinute(text, t)))}
        <Txt>분</Txt>
      </View>
      <Txt size={12} color={colors.muted}>
        {unknown ? '시각을 몰라도 괜찮아요. 시주를 빼고 풀어 드려요.' : '밤 12시(자정)는 오전 12시, 낮 12시는 오후 12시예요. 정각이면 0분을 적어 주세요.'}
      </Txt>
    </View>
  );
}

export function BirthForm({ value, onChange, mode }: { value: BirthFormValue; onChange: (v: BirthFormValue) => void; mode: 'me' | 'person' }) {
  const [regionOpen, setRegionOpen] = useState(false);
  const b = value.birth;
  const setB = (patch: Partial<BirthInput>) => onChange({ ...value, birth: { ...b, ...patch } });
  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 6 }}>
        <Label>{mode === 'me' ? '이름 또는 별칭' : '이름'}</Label>
        <TextInput
          accessibilityLabel="이름"
          value={value.name}
          onChangeText={(t) => onChange({ ...value, name: t.slice(0, 12) })}
          placeholder={mode === 'me' ? '예: 딸기' : '예: 엄마'}
          placeholderTextColor="#A39C90"
          style={fieldStyle}
        />
      </View>

      {mode === 'person' && (
        <View style={{ gap: 6 }}>
          <Label>관계</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {RELATIONS.map((r) => {
              const on = value.relation === r;
              return (
                <Pressable
                  key={r}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => onChange({ ...value, relation: r })}
                  style={{
                    height: 40,
                    paddingHorizontal: 16,
                    borderRadius: 20,
                    borderWidth: on ? 2 : 1,
                    borderColor: on ? colors.pine : colors.field,
                    backgroundColor: on ? colors.mint : colors.white,
                    justifyContent: 'center',
                  }}
                >
                  <Txt size={14} weight="bold">
                    {r}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <View style={{ gap: 6 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Label>생년월일</Label>
          <View style={{ width: 140 }}>
            <Segmented
              options={[
                { v: 'solar', label: '양력' },
                { v: 'lunar', label: '음력' },
              ]}
              value={b.isLunar ? 'lunar' : 'solar'}
              onChange={(v) =>
                setB({
                  isLunar: v === 'lunar',
                  isLeapMonth: v === 'lunar' ? b.isLeapMonth : false,
                })
              }
            />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <NumField label="태어난 해" value={b.year} onChange={(n) => setB({ year: n })} placeholder="1990" width={96} max={2050} />
          <Txt>년</Txt>
          <NumField label="태어난 달" value={b.month} onChange={(n) => setB({ month: n })} placeholder="5" width={64} max={12} />
          <Txt>월</Txt>
          <NumField label="태어난 날" value={b.day} onChange={(n) => setB({ day: n })} placeholder="21" width={64} max={31} />
          <Txt>일</Txt>
        </View>
        {b.isLunar && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Toggle value={b.isLeapMonth} onChange={(v) => setB({ isLeapMonth: v })} label="윤달" />
            <Txt size={14}>윤달이에요</Txt>
          </View>
        )}
      </View>

      <TimeField birth={b} onChange={setB} />

      <View style={{ gap: 6 }}>
        <Label>성별</Label>
        <Segmented
          options={[
            { v: 'female', label: '여' },
            { v: 'male', label: '남' },
          ]}
          value={value.gender}
          onChange={(g) => onChange({ ...value, gender: g })}
        />
      </View>

      <View style={{ gap: 6 }}>
        <Label>태어난 지역 · 시각 보정용</Label>
        <Pressable
          accessibilityRole="button"
          onPress={() => setRegionOpen(true)}
          style={[
            fieldStyle,
            {
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            },
          ]}
        >
          <Txt size={16}>{regionById(value.regionId).name}</Txt>
          <ExpandIcon open={regionOpen} />
        </Pressable>
      </View>

      <Modal visible={regionOpen} transparent animationType="fade" onRequestClose={() => setRegionOpen(false)}>
        <Pressable
          style={{
            flex: 1,
            backgroundColor: 'rgba(31,42,46,0.4)',
            justifyContent: 'flex-end',
          }}
          onPress={() => setRegionOpen(false)}
        >
          <View
            style={{
              backgroundColor: colors.hanji,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: '70%',
              paddingVertical: 12,
            }}
          >
            <Txt size={16} weight="bold" style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
              태어난 지역
            </Txt>
            <ScrollView>
              {REGIONS.map((r) => (
                <Pressable
                  key={r.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: r.id === value.regionId }}
                  onPress={() => {
                    onChange({ ...value, regionId: r.id });
                    setRegionOpen(false);
                  }}
                  style={{
                    paddingHorizontal: 20,
                    paddingVertical: 14,
                    backgroundColor: r.id === value.regionId ? colors.mint : 'transparent',
                  }}
                >
                  <Txt size={16}>{r.name}</Txt>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
