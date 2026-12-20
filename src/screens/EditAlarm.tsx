import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useState } from 'react';
import { Alert, Platform, TextInput, View } from 'react-native';

import { Alarm, DAY_SHORT, DEFAULT_REPS, MISSION_LABEL, MissionType, newAlarm, validateAlarm } from '../core/alarms';
import { normalizeCode } from '../core/scan';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { TimePicker } from '../components/TimePicker';
import { Button, Card, Chip, Header, Screen, Stepper, T } from '../components/ui';

const TYPES: MissionType[] = ['pushups', 'squats', 'jacks', 'random', 'scan'];

export function EditAlarm({ alarmId, onDone, onTest }: { alarmId?: string; onDone: () => void; onTest: (a: Alarm) => void }) {
  const { alarms, upsertAlarm, deleteAlarm, settings } = useStore();
  const existing = alarms.find((a) => a.id === alarmId);
  const [a, setA] = useState<Alarm>(() => existing ?? newAlarm());
  const [scanning, setScanning] = useState(false);
  const [perm, requestPerm] = useCameraPermissions();

  const setMission = (type: MissionType) =>
    setA((x) => ({ ...x, mission: { ...x.mission, type, reps: type === 'scan' ? x.mission.reps : DEFAULT_REPS[type] } }));

  const toggleDay = (d: number) => setA((x) => ({ ...x, days: x.days.includes(d) ? x.days.filter((y) => y !== d) : [...x.days, d].sort() }));

  const save = () => {
    const err = validateAlarm(a);
    if (err) {
      Alert.alert('Almost there', err);
      return;
    }
    upsertAlarm({ ...a, enabled: true });
    onDone();
  };

  const startScan = async () => {
    if (!perm?.granted) {
      const r = await requestPerm();
      if (!r.granted) {
        Alert.alert('Camera needed', 'Allow camera access in Settings to register a code.');
        return;
      }
    }
    setScanning(true);
  };

  if (scanning) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'datamatrix'] }}
          onBarcodeScanned={({ data }) => {
            setScanning(false);
            setA((x) => ({ ...x, mission: { ...x.mission, type: 'scan', scanCode: normalizeCode(data), scanLabel: 'Registered code' } }));
          }}
        />
        <View style={{ position: 'absolute', bottom: 40, left: 20, right: 20, gap: 10 }}>
          <T size={17} weight="700" align="center">
            Point at a barcode or QR code in another room
          </T>
          <Button title="Cancel" variant="secondary" onPress={() => setScanning(false)} />
        </View>
      </View>
    );
  }

  return (
    <Screen
      footer={
        <View style={{ gap: 10 }}>
          <Button title="Save alarm" onPress={save} testID="edit-save" />
          {Platform.OS !== 'web' ? <Button title="Try this mission" variant="secondary" onPress={() => onTest(a)} testID="edit-test" /> : null}
        </View>
      }
    >
      <Header
        title={existing ? 'Edit alarm' : 'New alarm'}
        onBack={onDone}
      />
      <TimePicker hour={a.hour} minute={a.minute} use24h={settings.use24h} onChange={(hour, minute) => setA((x) => ({ ...x, hour, minute }))} />

      <Section title="Repeat">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 3 }}>
          {DAY_SHORT.map((d, i) => (
            <Chip key={i} label={d} selected={a.days.includes(i)} onPress={() => toggleDay(i)} style={{ flex: 1, minWidth: 0, paddingHorizontal: 0 }} testID={`day-${i}`} />
          ))}
        </View>
        <T size={13} color={colors.textMuted} style={{ marginTop: 6 }}>
          {a.days.length === 0 ? 'Rings once' : 'Leave all days off for a one-time alarm'}
        </T>
      </Section>

      <Section title="Mission">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TYPES.map((t) => (
            <Chip key={t} label={MISSION_LABEL[t]} selected={a.mission.type === t} onPress={() => setMission(t)} testID={`mission-${t}`} />
          ))}
        </View>
        {a.mission.type === 'scan' ? (
          <Card style={{ marginTop: 12, gap: 10 }}>
            <T size={15} color={colors.textDim}>
              Scan a barcode or QR code that lives in another room, like your toothpaste or a printed code by the sink. To stop the alarm, you'll need to walk there and scan it.
            </T>
            <T size={15} weight="700">
              {a.mission.scanCode ? '✓ Code registered' : 'No code yet'}
            </T>
            <Button title={a.mission.scanCode ? 'Scan a different code' : 'Scan a code'} variant="secondary" onPress={startScan} />
          </Card>
        ) : (
          <Card style={{ marginTop: 12 }}>
            <Stepper value={a.mission.reps} onChange={(reps) => setA((x) => ({ ...x, mission: { ...x.mission, reps } }))} min={1} max={100} label="reps" testID="reps" />
          </Card>
        )}
      </Section>

      <Section title="Label">
        <TextInput
          value={a.label}
          onChangeText={(label) => setA((x) => ({ ...x, label }))}
          placeholder="Wake up"
          placeholderTextColor={colors.textMuted}
          maxLength={40}
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.md,
            color: colors.text,
            fontSize: 17,
            padding: 14,
          }}
          accessibilityLabel="Alarm label"
          testID="edit-label"
        />
      </Section>

      {existing ? (
        <Button
          title="Delete alarm"
          variant="danger"
          style={{ marginTop: 20 }}
          onPress={() => {
            deleteAlarm(existing.id);
            onDone();
          }}
          testID="edit-delete-btn"
        />
      ) : null}
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 22 }}>
      <T size={14} weight="600" color={colors.textDim} style={{ marginBottom: 10 }}>
        {title.toUpperCase()}
      </T>
      {children}
    </View>
  );
}
