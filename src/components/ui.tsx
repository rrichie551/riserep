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

import { colors, fonts, radius, useLayout } from '../theme';
import { Icon, IconName } from './Icon';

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
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {inner}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{inner}</View>
      )}
      {footer ? (
        <View style={{ paddingBottom: Math.max(insets.bottom, 18), paddingTop: 14 }}>
          <View style={{ width: '100%', maxWidth: contentWidth, alignSelf: 'center', paddingHorizontal: pad }}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

type Variant = 'display' | 'title' | 'body' | 'label' | 'caption';

/**
 * Text. `display` uses the serif for headlines and big numbers; everything else is Inter.
 */
export function T({
  children,
  size = 16,
  weight = 'regular',
  variant,
  color = colors.text,
  align,
  style,
  numberOfLines,
  testID,
}: {
  children: React.ReactNode;
  size?: number;
  weight?: 'regular' | 'medium' | 'semibold';
  variant?: Variant;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
  testID?: string;
}) {
  const { scale } = useLayout();
  const s = Math.round(size * scale);
  const display = variant === 'display';
  const label = variant === 'label';
  return (
    <Text
      testID={testID}
      numberOfLines={numberOfLines}
      maxFontSizeMultiplier={1.4}
      style={[
        {
          fontSize: s,
          fontFamily: display ? fonts.display : weight === 'semibold' ? fonts.semibold : weight === 'medium' ? fonts.medium : fonts.regular,
          color,
          textAlign: align,
          lineHeight: Math.round(s * (display ? 1.08 : 1.42)),
          letterSpacing: display ? -0.2 : label ? 1.1 : 0,
          textTransform: label ? 'uppercase' : undefined,
        },
        style,
      ]}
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
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  icon?: IconName;
}) {
  const fg = variant === 'primary' ? colors.ink : variant === 'danger' ? colors.danger : variant === 'ghost' ? colors.textDim : colors.text;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        variant === 'primary' && { backgroundColor: colors.cream },
        variant === 'secondary' && { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.hairline },
        variant === 'ghost' && { minHeight: 44 },
        { opacity: disabled ? 0.4 : pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2} /> : null}
          <T size={16} weight={variant === 'ghost' ? 'medium' : 'semibold'} color={fg} align="center">
            {title}
          </T>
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
        { backgroundColor: selected ? colors.cream : 'transparent', borderColor: selected ? colors.cream : colors.hairlineStrong },
        style,
      ]}
    >
      <T size={14} weight="medium" color={selected ? colors.ink : colors.textDim} align="center">
        {label}
      </T>
    </Pressable>
  );
}

/** A selectable row: icon, title, optional subtitle, and a quiet check when selected. */
export function Option({
  title,
  subtitle,
  selected,
  onPress,
  icon,
  testID,
}: {
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        { borderColor: selected ? colors.accentLine : colors.hairline, backgroundColor: selected ? colors.accentSoft : colors.surface, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      {icon ? (
        <View style={[styles.optionIcon, selected && { backgroundColor: 'rgba(255,122,69,0.18)' }]}>
          <Icon name={icon} size={20} color={selected ? colors.accent : colors.textDim} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T size={16} weight="medium">
          {title}
        </T>
        {subtitle ? (
          <T size={13} color={colors.textDim}>
            {subtitle}
          </T>
        ) : null}
      </View>
      <View style={[styles.radio, selected && { borderColor: colors.accent, backgroundColor: colors.accent }]}>
        {selected ? <Icon name="check" size={13} color={colors.ink} strokeWidth={2.6} /> : null}
      </View>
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
        <T size={44} variant="display">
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

export function RoundBtn({ label, onPress, disabled, a11y, icon }: { label?: string; onPress: () => void; disabled?: boolean; a11y?: string; icon?: IconName }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y ?? label}
      hitSlop={8}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.round, { opacity: disabled ? 0.3 : pressed ? 0.7 : 1 }]}
    >
      {icon ? (
        <Icon name={icon} size={18} color={colors.text} />
      ) : (
        <T size={22} weight="medium">
          {label}
        </T>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, label, testID }: { icon: IconName; onPress: () => void; label: string; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      onPress={onPress}
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Icon name={icon} size={20} color={colors.textDim} />
    </Pressable>
  );
}

export function Header({ title, onBack, right }: { title?: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      <View style={{ width: 64 }}>{onBack ? <IconButton icon="back" label="Back" onPress={onBack} testID="header-back" /> : null}</View>
      <T size={16} weight="medium" align="center" style={{ flex: 1 }} numberOfLines={1}>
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
      hitSlop={10}
      onPress={() => onChange(!value)}
      style={[styles.toggle, { backgroundColor: value ? colors.accent : colors.surface2, borderColor: value ? colors.accent : colors.hairlineStrong }]}
    >
      <View style={[styles.knob, { alignSelf: value ? 'flex-end' : 'flex-start', backgroundColor: value ? colors.cream : colors.textDim }]} />
    </Pressable>
  );
}

export function Divider() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.hairlineStrong }} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  btn: { minHeight: 56, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.hairline },
  chip: { minHeight: 40, minWidth: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, marginBottom: 10, minHeight: 64 },
  optionIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colors.hairlineStrong, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  round: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.hairlineStrong, alignItems: 'center', justifyContent: 'center' },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, minHeight: 56 },
  toggle: { width: 50, height: 30, borderRadius: 15, padding: 3, justifyContent: 'center', borderWidth: 1 },
  knob: { width: 22, height: 22, borderRadius: 11 },
});
