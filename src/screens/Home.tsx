import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { describeDays, formatCountdown, formatTime, MISSION_LABEL, nextAlarm } from '../core/alarms';
import { alarmsActive, FREE_MORNINGS, freeMorningsLeft } from '../core/paywall';
import { currentStreak, last7, weeklyScore } from '../core/streaks';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { Icon } from '../components/Icon';
import { Button, Card, IconButton, Screen, T, Toggle } from '../components/ui';

export function Home({
  onEdit,
  onNew,
  onSettings,
  onPaywall,
  now: fixedNow,
}: {
  onEdit: (id: string) => void;
  onNew: () => void;
  onSettings: () => void;
  onPaywall: () => void;
  now?: Date;
}) {
  const { alarms, logs, toggleAlarm, isPro, settings } = useStore();
  const [now, setNow] = useState(fixedNow ?? new Date());
  useEffect(() => {
    if (fixedNow) return;
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, [fixedNow]);

  const active = alarmsActive(isPro, logs.length);
  const left = freeMorningsLeft(logs.length);
  const next = nextAlarm(alarms, now);
  const streak = currentStreak(logs, now);
  const score = weeklyScore(logs, now);
  const strip = last7(logs, now);

  return (
    <Screen footer={<Button title="New alarm" icon="plus" onPress={onNew} testID="home-new" />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, paddingBottom: 8 }}>
        <T size={26} variant="display">
          RiseRep
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {!isPro ? (
            <Pressable onPress={onPaywall} accessibilityRole="button" accessibilityLabel="See RiseRep Pro" testID="home-pro" hitSlop={8} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.accentLine }}>
              <T size={12} weight="semibold" color={colors.accent}>
                Pro
              </T>
            </Pressable>
          ) : null}
          <IconButton icon="settings" label="Settings" onPress={onSettings} testID="home-settings" />
        </View>
      </View>

      <View style={{ paddingVertical: 26 }}>
        <T size={12} variant="label" color={colors.textMuted} weight="medium">
          Next alarm
        </T>
        {next && active ? (
          <>
            <T size={76} variant="display" testID="next-time" style={{ marginTop: 6 }}>
              {formatTime(next.alarm.hour, next.alarm.minute, settings.use24h)}
            </T>
            <T size={15} color={colors.textDim} style={{ marginTop: 2 }}>
              in {formatCountdown(now, next.at)} · {MISSION_LABEL[next.alarm.mission.type]}
              {next.alarm.mission.type !== 'scan' ? ` × ${next.alarm.mission.reps}` : ''}
            </T>
          </>
        ) : (
          <T size={40} variant="display" color={colors.textDim} style={{ marginTop: 8 }}>
            {next ? 'Paused' : 'No alarm yet'}
          </T>
        )}
      </View>

      {!isPro ? (
        active ? (
          <Pressable onPress={onPaywall} accessibilityRole="button" testID="home-free-left" style={{ marginBottom: 18 }}>
            <T size={13} color={colors.textMuted}>
              {left} of {FREE_MORNINGS} free mornings left ·{' '}
              <T size={13} color={colors.accent} weight="medium">
                See Pro
              </T>
            </T>
          </Pressable>
        ) : (
          <Card style={{ marginBottom: 18, gap: 12, borderColor: colors.accentLine }}>
            <T size={22} variant="display">
              That's {FREE_MORNINGS} mornings up on time.
            </T>
            <T size={14} color={colors.textDim}>
              Your free mornings are done, so alarms are paused. Keep them ringing with Pro.
            </T>
            <Button title="Keep my alarms on" onPress={onPaywall} testID="home-locked" />
          </Card>
        )
      ) : null}

      <Card style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="flame" size={20} color={colors.accent} />
          <View>
            <T size={22} weight="semibold" testID="streak">
              {streak}
            </T>
            <T size={12} color={colors.textMuted}>
              day streak
            </T>
          </View>
        </View>
        <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.hairline, marginHorizontal: 14 }} />
        <View style={{ flex: 1 }}>
          <T size={22} weight="semibold">
            {score}
          </T>
          <T size={12} color={colors.textMuted}>
            wake score this week
          </T>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 30 }}>
        {strip.map((d) => (
          <View key={d.key} style={{ alignItems: 'center', gap: 8 }}>
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: d.done ? colors.accent : 'transparent',
                borderWidth: 1,
                borderColor: d.done ? colors.accent : colors.hairlineStrong,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {d.done ? <Icon name="check" size={14} color={colors.ink} strokeWidth={2.4} /> : null}
            </View>
            <T size={11} color={colors.textMuted}>
              {d.label}
            </T>
          </View>
        ))}
      </View>

      <T size={12} variant="label" color={colors.textMuted} weight="medium" style={{ marginBottom: 10 }}>
        Alarms
      </T>
      {alarms.length === 0 ? (
        <T size={15} color={colors.textMuted}>
          Set your first wake-up with New alarm.
        </T>
      ) : null}
      {alarms.map((a) => (
        <Pressable key={a.id} onPress={() => onEdit(a.id)} accessibilityRole="button" testID={`alarm-${a.id}`}>
          {({ pressed }) => (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 16,
                paddingHorizontal: 18,
                borderRadius: radius.md,
                backgroundColor: pressed ? colors.surface2 : colors.surface,
                borderWidth: 1,
                borderColor: colors.hairline,
                marginBottom: 10,
              }}
            >
              <View style={{ flex: 1, gap: 2, opacity: a.enabled && active ? 1 : 0.45 }}>
                <T size={34} variant="display">
                  {formatTime(a.hour, a.minute, settings.use24h)}
                </T>
                <T size={13} color={colors.textDim} numberOfLines={1}>
                  {a.label} · {describeDays(a.days)} · {MISSION_LABEL[a.mission.type]}
                  {a.mission.type !== 'scan' ? ` × ${a.mission.reps}` : ''}
                </T>
              </View>
              <Toggle label={`Alarm ${formatTime(a.hour, a.minute)}`} value={a.enabled} onChange={(v) => (active ? toggleAlarm(a.id, v) : onPaywall())} testID={`toggle-${a.id}`} />
            </View>
          )}
        </Pressable>
      ))}
    </Screen>
  );
}
