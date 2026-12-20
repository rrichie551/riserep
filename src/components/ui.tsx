import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, useLayout } from '../theme';

/** Full-height screen with safe areas, centered and width-capped for tablets / web. */
export function Screen({
  children,
  scroll = true,
  footer,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  footer?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const { contentWidth, pad } = useLayout();
  const inner = (
    <View style={[{ width: '100%', maxWidth: contentWidth, alignSelf: 'center', paddingHorizontal: pad }, style]}>{children}</View>
  );
  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {inner}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{inner}</View>
      )}
      {footer ? (
        <View style={{ paddingBottom: Math.max(insets.bottom, 16), paddingTop: 12, backgroundColor: colors.bg }}>
          <View style={{ width: '100%', maxWidth: contentWidth, alignSelf: 'center', paddingHorizontal: pad }}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

export function T({
  children,
  size = 16,
  weight = '400',
  color = colors.text,
  align,
  style,
  numberOfLines,
  testID,
}: {
  children: React.ReactNode;
  size?: number;
  weight?: TextStyle['fontWeight'];
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  testID?: string;
}) {
  const { scale } = useLayout();
  return (
    <Text
      testID={testID}
      numberOfLines={numberOfLines}
      maxFontSizeMultiplier={1.4}
      style={[{ fontSize: Math.round(size * scale), fontWeight: weight, color, textAlign: align, lineHeight: Math.round(size * scale * 1.3) }, style]}
    >
      {children}
    </Text>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
  testID,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const content = loading ? (
    <ActivityIndicator color={variant === 'primary' ? colors.bg : colors.text} />
  ) : (
    <T size={17} weight="700" color={variant === 'primary' ? colors.bg : variant === 'danger' ? colors.red : colors.text} align="center">
      {title}
    </T>
  );
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [{ opacity: disabled ? 0.45 : pressed ? 0.85 : 1, borderRadius: radius.pill, overflow: 'hidden' }, style]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={[colors.orange, colors.amber]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.btn, variant === 'secondary' && { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}>
          {content}
        </View>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({
  label,
  selected,
  onPress,
  style,
  testID,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? colors.orange : colors.card, borderColor: selected ? colors.orange : colors.border },
        style,
      ]}
    >
      <T size={15} weight="600" color={selected ? colors.bg : colors.text} align="center">
        {label}
      </T>
    </Pressable>
  );
}

export function Option({
  title,
  subtitle,
  selected,
  onPress,
  emoji,
  testID,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  emoji?: string;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.option, { borderColor: selected ? colors.orange : colors.border, backgroundColor: selected ? '#2A1A14' : colors.card }]}
    >
      {emoji ? <T size={24}>{emoji}</T> : null}
      <View style={{ flex: 1 }}>
        <T size={17} weight="700">
          {title}
        </T>
        {subtitle ? (
          <T size={14} color={colors.textDim}>
            {subtitle}
          </T>
        ) : null}
      </View>
      <View style={[styles.radio, selected && { borderColor: colors.orange, backgroundColor: colors.orange }]} />
    </Pressable>
  );
}

export function Stepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  testID,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  label?: string;
  testID?: string;
}) {
  return (
    <View style={styles.stepper} testID={testID}>
      <RoundBtn label="−" a11y={`Fewer ${label ?? ''}`} onPress={() => onChange(Math.max(min, value - step))} disabled={value <= min} />
      <View style={{ alignItems: 'center', minWidth: 80 }}>
        <T size={34} weight="800">
          {value}
        </T>
        {label ? (
          <T size={13} color={colors.textDim}>
            {label}
          </T>
        ) : null}
      </View>
      <RoundBtn label="+" a11y={`More ${label ?? ''}`} onPress={() => onChange(Math.min(max, value + step))} disabled={value >= max} />
    </View>
  );
}

export function RoundBtn({ label, onPress, disabled, a11y }: { label: string; onPress: () => void; disabled?: boolean; a11y?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      hitSlop={8}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.round, { opacity: disabled ? 0.35 : pressed ? 0.7 : 1 }]}
    >
      <T size={26} weight="700">
        {label}
      </T>
    </Pressable>
  );
}

export function Header({ title, onBack, right }: { title?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={{ width: 64 }}>
        {onBack ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={12} onPress={onBack}>
            <T size={17} color={colors.amber} weight="600">
              ‹ Back
            </T>
          </Pressable>
        ) : null}
      </View>
      <T size={17} weight="700" align="center" style={{ flex: 1 }} numberOfLines={1}>
        {title ?? ''}
      </T>
      <View style={{ width: 64, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export function Toggle({ value, onChange, testID, label }: { value: boolean; onChange: (v: boolean) => void; testID?: string; label: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => onChange(!value)}
      style={[styles.toggle, { backgroundColor: value ? colors.orange : colors.border }]}
    >
      <View style={[styles.knob, { alignSelf: value ? 'flex-end' : 'flex-start' }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  btn: { minHeight: 56, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, borderWidth: 1, borderColor: colors.border },
  chip: { minHeight: 44, minWidth: 44, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.md, borderWidth: 2, marginBottom: 10, minHeight: 64 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.bgRaised, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, minHeight: 52 },
  toggle: { width: 54, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.cream },
});
