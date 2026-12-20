import * as Sharing from 'expo-sharing';
import * as StoreReview from 'expo-store-review';
import React, { useEffect, useRef } from 'react';
import { Platform, Share, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { formatTime, MISSION_LABEL, MissionType } from '../core/alarms';
import { FREE_MORNINGS, freeMorningsLeft } from '../core/paywall';
import { currentStreak } from '../core/streaks';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { SunMark } from '../components/Icon';
import { Button, Card, Screen, T } from '../components/ui';

export function Success({ type, reps, wokeAt, onDone, onPaywall }: { type: string; reps: number; wokeAt: Date; onDone: () => void; onPaywall: () => void }) {
  const { logs, settings, updateSettings, isPro } = useStore();
  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const streak = currentStreak(logs, wokeAt);
  const left = freeMorningsLeft(logs.length);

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
        <View style={{ gap: 4 }}>
          <Button title="Send to my Wake Squad" icon="share" onPress={share} testID="success-share" />
          <Button title="Done" variant="ghost" onPress={onDone} testID="success-done" />
        </View>
      }
    >
      <T size={44} variant="display" align="center" style={{ marginTop: 36 }}>
        You're up.
      </T>
      <T size={15} color={colors.textDim} align="center" style={{ marginTop: 6, marginBottom: 28 }}>
        Alarm off. Here's your proof.
      </T>
      <View
        ref={cardRef}
        collapsable={false}
        style={{ borderRadius: radius.lg, overflow: 'hidden', alignSelf: 'center', width: '100%', maxWidth: 380, backgroundColor: colors.cream, padding: 26 }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T size={11} variant="label" weight="semibold" color={colors.ink}>
            Proof of wake
          </T>
          <SunMark size={30} />
        </View>
        <T size={72} variant="display" color={colors.ink} testID="success-time" style={{ marginTop: 18 }}>
          {formatTime(wokeAt.getHours(), wokeAt.getMinutes(), settings.use24h)}
        </T>
        <T size={17} weight="medium" color={colors.ink}>
          {label}
        </T>
        <View style={{ height: 1, backgroundColor: 'rgba(20,18,15,0.12)', marginVertical: 18 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T size={14} weight="semibold" color={colors.ink}>
            {streak} day streak
          </T>
          <T size={14} color="rgba(20,18,15,0.6)">
            {wokeAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · RiseRep
          </T>
        </View>
      </View>

      {!isPro ? (
        <Card style={{ marginTop: 22, gap: 10 }}>
          <T size={14} color={colors.textDim}>
            {left > 0
              ? `${left} of ${FREE_MORNINGS} free mornings left. Pro keeps your alarms on after that.`
              : `That was your last free morning. Keep tomorrow's alarm on with Pro.`}
          </T>
          <Button title={left > 0 ? 'See Pro' : 'Keep my alarms on'} variant={left > 0 ? 'secondary' : 'primary'} onPress={onPaywall} testID="success-pro" />
        </Card>
      ) : null}
    </Screen>
  );
}
