import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { CONFIG } from '../config';
import { describeDays, formatCountdown, formatTime, MISSION_LABEL, nextAlarm } from '../core/alarms';
import { currentStreak, last7, weeklyScore } from '../core/streaks';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { Button, Card, Screen, T, Toggle } from '../components/ui';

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

  const locked = CONFIG.paywallMode === 'hard' && !isPro;
  const next = nextAlarm(alarms, now);
  const streak = currentStreak(logs, now);
  const score = weeklyScore(logs, now);
  const strip = last7(logs, now);
  const canAdd = isPro || CONFIG.paywallMode === 'freemium' ? isPro || alarms.length < 1 : false;

  return (
    <Screen
      footer={<Button title="+ New alarm" onPress={canAdd ? onNew : onPaywall} testID="home-new" />}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 }}>
        <T size={26} weight="800">
          RiseRep
        </T>
        <Pressable accessibilityRole="button" accessibilityLabel="Settings" hitSlop={12} onPress={onSettings} testID="home-settings">
          <T size={24}>⚙️</T>
        </Pressable>
      </View>

      {locked ? (
        <Pressable onPress={onPaywall} accessibilityRole="button" testID="home-locked">
          <Card style={{ borderColor: colors.orange, borderWidth: 2, marginBottom: 14, gap: 4 }}>
            <T size={17} weight="800">
              Your alarms are paused
            </T>
            <T size={15} color={colors.textDim}>
              Start your free trial to switch them on. Tap to see plans.
            </T>
          </Card>
        </Pressable>
      ) : null}

      <Card style={{ gap: 6, marginBottom: 14 }}>
        <T size={14} color={colors.textDim} weight="600">
          NEXT ALARM
        </T>
        {next && !locked ? (
          <>
            <T size={48} weight="800" testID="next-time">
              {formatTime(next.alarm.hour, next.alarm.minute, settings.use24h)}
            </T>
            <T size={16} color={colors.textDim}>
              in {formatCountdown(now, next.at)} · {MISSION_LABEL[next.alarm.mission.type]}
              {next.alarm.mission.type !== 'scan' ? ` × ${next.alarm.mission.reps}` : ''}
            </T>
          </>
        ) : (
          <T size={20} weight="700">
            No alarm set
          </T>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        <Card style={{ flex: 1, gap: 2 }}>
          <T size={30} weight="800" testID="streak">
            🔥 {streak}
          </T>
          <T size={14} color={colors.textDim}>
            day streak
          </T>
        </Card>
        <Card style={{ flex: 1, gap: 2 }}>
          <T size={30} weight="800">
            {score}
          </T>
          <T size={14} color={colors.textDim}>
            wake score this week
          </T>
        </Card>
      </View>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
        {strip.map((d) => (
          <View key={d.key} style={{ alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: d.done ? colors.orange : colors.bgRaised,
                borderWidth: 1,
                borderColor: d.done ? colors.orange : colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <T size={13} weight="800" color={d.done ? colors.bg : colors.textMuted}>
                {d.done ? '✓' : ''}
              </T>
            </View>
            <T size={12} color={colors.textDim}>
              {d.label}
            </T>
          </View>
        ))}
      </Card>

      <T size={14} color={colors.textDim} weight="600" style={{ marginBottom: 8 }}>
        ALARMS
      </T>
      {alarms.length === 0 ? (
        <T size={15} color={colors.textMuted}>
          Tap “New alarm” to set your first wake-up.
        </T>
      ) : null}
      {alarms.map((a) => (
        <Pressable key={a.id} onPress={() => onEdit(a.id)} accessibilityRole="button" testID={`alarm-${a.id}`}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 16,
              borderRadius: radius.md,
              backgroundColor: colors.card,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 10,
              opacity: a.enabled && !locked ? 1 : 0.55,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <T size={30} weight="800">
                {formatTime(a.hour, a.minute, settings.use24h)}
              </T>
              <T size={14} color={colors.textDim} numberOfLines={1}>
                {a.label} · {describeDays(a.days)} · {MISSION_LABEL[a.mission.type]}
                {a.mission.type !== 'scan' ? ` × ${a.mission.reps}` : ''}
              </T>
            </View>
            <Toggle label={`Alarm ${formatTime(a.hour, a.minute)}`} value={a.enabled} onChange={(v) => (locked ? onPaywall() : toggleAlarm(a.id, v))} testID={`toggle-${a.id}`} />
          </View>
        </Pressable>
      ))}
    </Screen>
  );
}
