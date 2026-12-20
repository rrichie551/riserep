import React from 'react';
import { Pressable, View } from 'react-native';

import { colors, radius } from '../theme';
import { RoundBtn, T } from './ui';

/** Simple, accessible time picker that works the same on iOS, Android and web. */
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
  const displayHour = use24h ? hour : hour % 12 === 0 ? 12 : hour % 12;
  const pm = hour >= 12;
  const step = (dh: number, dm: number) => {
    let total = hour * 60 + minute + dh * 60 + dm;
    total = ((total % 1440) + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  return (
    <View style={{ alignItems: 'center' }} testID="time-picker">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <RoundBtn label="▲" a11y="Hour later" onPress={() => step(1, 0)} />
          <T size={64} weight="800" testID="time-hour">
            {use24h ? String(displayHour).padStart(2, '0') : displayHour}
          </T>
          <RoundBtn label="▼" a11y="Hour earlier" onPress={() => step(-1, 0)} />
        </View>
        <T size={56} weight="800" color={colors.textDim}>
          :
        </T>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <RoundBtn label="▲" a11y="Five minutes later" onPress={() => step(0, 5)} />
          <T size={64} weight="800" testID="time-minute">
            {String(minute).padStart(2, '0')}
          </T>
          <RoundBtn label="▼" a11y="Five minutes earlier" onPress={() => step(0, -5)} />
        </View>
        {!use24h ? (
          <View style={{ gap: 8, marginLeft: 6 }}>
            {(['AM', 'PM'] as const).map((p) => {
              const sel = (p === 'PM') === pm;
              return (
                <Pressable
                  key={p}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  onPress={() => !sel && step(p === 'PM' ? 12 : -12, 0)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: radius.sm,
                    backgroundColor: sel ? colors.orange : colors.card,
                    borderWidth: 1,
                    borderColor: sel ? colors.orange : colors.border,
                  }}
                >
                  <T size={15} weight="700" color={sel ? colors.bg : colors.text}>
                    {p}
                  </T>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 8 }}>
        <Pressable accessibilityRole="button" onPress={() => step(0, 1)} hitSlop={6} style={{ padding: 8 }}>
          <T size={13} color={colors.textDim}>
            +1 min
          </T>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => step(0, -1)} hitSlop={6} style={{ padding: 8 }}>
          <T size={13} color={colors.textDim}>
            −1 min
          </T>
        </Pressable>
      </View>
    </View>
  );
}
