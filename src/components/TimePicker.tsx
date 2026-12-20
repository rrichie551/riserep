import React from 'react';
import { Pressable, View } from 'react-native';

import { colors, radius } from '../theme';
import { RoundBtn, T } from './ui';

/** Calm, accessible time picker that behaves the same on iOS, Android and web. */
export function TimePicker({
  hour,
  minute,
  onChange,
  use24h = false,
}: {
  hour: number;
  minute: number;
  onChange: (h: number, m: number) => void;
  use24h?: boolean;
}) {
  const displayHour = use24h ? String(hour).padStart(2, '0') : String(hour % 12 === 0 ? 12 : hour % 12);
  const pm = hour >= 12;
  const step = (dh: number, dm: number) => {
    let total = hour * 60 + minute + dh * 60 + dm;
    total = ((total % 1440) + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  return (
    <View style={{ alignItems: 'center', paddingVertical: 8 }} testID="time-picker">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <RoundBtn label="+" a11y="Hour later" onPress={() => step(1, 0)} />
          <T size={84} variant="display" testID="time-hour" style={{ minWidth: 96, textAlign: 'center' }}>
            {displayHour}
          </T>
          <RoundBtn label="−" a11y="Hour earlier" onPress={() => step(-1, 0)} />
        </View>
        <T size={72} variant="display" color={colors.textMuted}>
          :
        </T>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <RoundBtn label="+" a11y="Five minutes later" onPress={() => step(0, 5)} />
          <T size={84} variant="display" testID="time-minute" style={{ minWidth: 96, textAlign: 'center' }}>
            {String(minute).padStart(2, '0')}
          </T>
          <RoundBtn label="−" a11y="Five minutes earlier" onPress={() => step(0, -5)} />
        </View>
      </View>
      {!use24h ? (
        <View style={{ flexDirection: 'row', marginTop: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.hairlineStrong, padding: 3 }}>
          {(['AM', 'PM'] as const).map((p) => {
            const sel = (p === 'PM') === pm;
            return (
              <Pressable
                key={p}
                accessibilityRole="button"
                accessibilityState={{ selected: sel }}
                onPress={() => !sel && step(p === 'PM' ? 12 : -12, 0)}
                style={{ paddingHorizontal: 20, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: sel ? colors.cream : 'transparent' }}
              >
                <T size={14} weight="semibold" color={sel ? colors.ink : colors.textDim}>
                  {p}
                </T>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
        <Pressable accessibilityRole="button" onPress={() => step(0, -1)} hitSlop={6} style={{ padding: 8 }}>
          <T size={13} color={colors.textMuted}>
            −1 min
          </T>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => step(0, 1)} hitSlop={6} style={{ padding: 8 }}>
          <T size={13} color={colors.textMuted}>
            +1 min
          </T>
        </Pressable>
      </View>
    </View>
  );
}
