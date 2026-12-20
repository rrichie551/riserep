import * as Sharing from 'expo-sharing';
import * as StoreReview from 'expo-store-review';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Platform, Share, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { formatTime, MISSION_LABEL, MissionType } from '../core/alarms';
import { currentStreak } from '../core/streaks';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { Button, Screen, T } from '../components/ui';

export function Success({ type, reps, wokeAt, onDone }: { type: string; reps: number; wokeAt: Date; onDone: () => void }) {
  const { logs, settings, updateSettings } = useStore();
  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const streak = currentStreak(logs, wokeAt);

  // Ask for a rating after the third good morning, once. That's when people are happiest.
  useEffect(() => {
    if (Platform.OS === 'web' || settings.reviewPrompted || logs.length < 3) return;
    const t = setTimeout(async () => {
      if (await StoreReview.isAvailableAsync()) {
        StoreReview.requestReview().catch(() => {});
        updateSettings({ reviewPrompted: true });
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [logs.length, settings.reviewPrompted, updateSettings]);

  const share = async () => {
    const msg = `Up at ${formatTime(wokeAt.getHours(), wokeAt.getMinutes())}. ${streak} day streak on RiseRep.`;
    try {
      if (Platform.OS !== 'web' && cardRef.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(cardRef as never, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { dialogTitle: msg, mimeType: 'image/png' });
      } else {
        await Share.share({ message: msg });
      }
    } catch {
      // user closed the share sheet
    }
  };

  const label = type === 'scan' ? 'Code scanned' : `${reps} ${MISSION_LABEL[type as MissionType].toLowerCase()}`;
  return (
    <Screen
      footer={
        <View style={{ gap: 10 }}>
          <Button title="Send proof to my Wake Squad" onPress={share} testID="success-share" />
          <Button title="Done" variant="ghost" onPress={onDone} testID="success-done" />
        </View>
      }
    >
      <T size={34} weight="800" align="center" style={{ marginTop: 30 }}>
        You're up. 🎉
      </T>
      <T size={16} color={colors.textDim} align="center" style={{ marginTop: 6, marginBottom: 24 }}>
        Alarm off. Here's your proof card.
      </T>
      <View ref={cardRef} collapsable={false} style={{ borderRadius: radius.lg, overflow: 'hidden', alignSelf: 'center', width: '100%', maxWidth: 380 }}>
        <LinearGradient colors={[colors.orange, colors.amber]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 26, gap: 8 }}>
          <T size={14} weight="800" color={colors.bg}>
            RISEREP · PROOF OF WAKE
          </T>
          <T size={56} weight="800" color={colors.bg} testID="success-time">
            {formatTime(wokeAt.getHours(), wokeAt.getMinutes(), settings.use24h)}
          </T>
          <T size={20} weight="700" color={colors.bg}>
            {label}
          </T>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
            <T size={16} weight="800" color={colors.bg}>
              🔥 {streak} day streak
            </T>
            <T size={16} weight="700" color={colors.bg}>
              {wokeAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </T>
          </View>
        </LinearGradient>
      </View>
    </Screen>
  );
}
