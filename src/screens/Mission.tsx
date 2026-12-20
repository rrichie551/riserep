import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PoseCameraView, PoseEvent, ScanScene } from '../../modules/pose-camera';
import { MISSION_LABEL, MissionConfig, resolveMission } from '../core/alarms';
import { fromRaw } from '../core/pose';
import { createRepCounter, Exercise, FEEDBACK_TEXT, RepState } from '../core/repCounter';
import { codesMatch } from '../core/scan';
import { setAlarmVolume, startAlarmLoop, stopAlarmLoop } from '../services/sound';
import { colors, useLayout } from '../theme';
import { ProgressRing } from '../components/ProgressRing';
import { Button, T } from '../components/ui';

const ORDER: Exercise[] = ['pushups', 'squats', 'jacks'];

const TIPS: Record<Exercise, string> = {
  pushups: 'Put your phone on the floor about 1.5 m away, side-on to you.',
  squats: 'Stand facing the phone, about 2 m away, whole body in view.',
  jacks: 'Stand facing the phone, about 2 m away, arms and feet in view.',
};

export interface MissionResult {
  type: string;
  reps: number;
}

export function Mission({
  mission,
  ringing,
  onComplete,
  onCancel,
  demoState,
}: {
  mission: MissionConfig;
  /** true when a real alarm is going off: plays sound and hides the cancel button */
  ringing: boolean;
  onComplete: (r: MissionResult) => void;
  onCancel?: () => void;
  /** Web previews / screenshots only */
  demoState?: Partial<RepState>;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useLayout();
  const resolved = useMemo(() => resolveMission(mission, new Date().getDate()), [mission]);
  const [exercise, setExercise] = useState<Exercise>(resolved.type === 'scan' ? 'pushups' : (resolved.type as Exercise));
  const target = resolved.reps;
  const counter = useMemo(() => createRepCounter(exercise), [exercise]);
  const [state, setState] = useState<RepState>({ ...counter.state(), ...demoState });
  const [perm, requestPerm] = useCameraPermissions();
  const [scanError, setScanError] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (ringing) startAlarmLoop();
    return () => {
      if (ringing) stopAlarmLoop();
    };
  }, [ringing]);

  useEffect(() => {
    if (Platform.OS !== 'web' && perm && !perm.granted && perm.canAskAgain) requestPerm();
  }, [perm, requestPerm]);

  const finish = useCallback(
    (reps: number) => {
      if (done.current) return;
      done.current = true;
      stopAlarmLoop();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onComplete({ type: resolved.type === 'scan' ? 'scan' : exercise, reps });
    },
    [exercise, onComplete, resolved.type],
  );

  const onPose = useCallback(
    (e: { nativeEvent: PoseEvent }) => {
      const prev = state.reps;
      const next = counter.update(fromRaw(e.nativeEvent.points), e.nativeEvent.t);
      setState(next);
      if (next.reps > prev) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        // The alarm gets quieter with every rep.
        setAlarmVolume(1 - (next.reps / target) * 0.8);
      }
      if (next.reps >= target) finish(next.reps);
    },
    [counter, finish, state.reps, target],
  );

  const switchExercise = () => {
    const i = ORDER.indexOf(exercise);
    counter.reset();
    setExercise(ORDER[(i + 1) % ORDER.length]);
    setState(createRepCounter(ORDER[(i + 1) % ORDER.length]).state());
  };

  const ringSize = Math.min(width * 0.5, height * 0.28, 240);

  if (Platform.OS !== 'web' && perm && !perm.granted) {
    return (
      <View style={[styles.center, { paddingTop: insets.top + 20, paddingHorizontal: 24 }]}>
        <T size={34} variant="display" align="center">
          Camera access needed
        </T>
        <T size={16} color={colors.textDim} align="center" style={{ marginVertical: 14 }}>
          RiseRep counts your reps on your phone with the camera. Nothing is recorded or uploaded.
        </T>
        <Button title={perm.canAskAgain ? 'Allow camera' : 'Open Settings'} onPress={() => (perm.canAskAgain ? requestPerm() : Linking.openSettings())} />
      </View>
    );
  }

  if (resolved.type === 'scan') {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {Platform.OS !== 'web' ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'datamatrix'] }}
            onBarcodeScanned={({ data }) => {
              if (codesMatch(mission.scanCode, data)) finish(1);
              else setScanError(true);
            }}
          />
        ) : (
          <View style={StyleSheet.absoluteFill}>
            <ScanScene />
          </View>
        )}
        <View style={[styles.overlayTop, { paddingTop: insets.top + 16 }]}>
          <T size={36} variant="display" align="center">
            Go scan your code
          </T>
          <T size={16} color={colors.textDim} align="center">
            {scanError ? "That's a different code. Find the one you registered." : 'Walk to where you keep it and point the camera at it.'}
          </T>
        </View>
      </View>
    );
  }

  const progress = Math.min(1, state.reps / target);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} testID="mission-screen">
      <PoseCameraView active style={StyleSheet.absoluteFill} onPose={onPose} demoScene={exercise} />
      <View style={[styles.overlayTop, { paddingTop: insets.top + 14 }]}>
        <T size={12} variant="label" weight="semibold" color={colors.accent} align="center">
          {MISSION_LABEL[exercise]}
        </T>
        <T size={26} variant="display" align="center" testID="mission-feedback">
          {state.inPosition || state.reps > 0 ? FEEDBACK_TEXT[state.feedback] : TIPS[exercise]}
        </T>
      </View>
      <View style={[styles.overlayBottom, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <ProgressRing size={ringSize} progress={progress}>
          <T size={Math.round(ringSize * 0.4)} variant="display" testID="mission-reps">
            {state.reps}
          </T>
          <T size={13} color={colors.textDim}>
            of {target}
          </T>
        </ProgressRing>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, width: '100%', maxWidth: 420 }}>
          <Button title="Switch" variant="secondary" onPress={switchExercise} style={{ flex: 1 }} testID="mission-switch" />
          {!ringing && onCancel ? <Button title="Cancel" variant="ghost" onPress={onCancel} style={{ flex: 1 }} testID="mission-cancel" /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  overlayTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 6,
    backgroundColor: 'rgba(15,14,13,0.78)',
  },
  overlayBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: 18,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(15,14,13,0.78)',
  },
});
