import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';

import { CONFIG } from '../config';
import { alarmPermissionStatus, capabilities, requestAlarmPermissions, scheduleTestAlarm } from '../services/alarmService';
import { isMockStore, restore } from '../services/purchases';
import { useStore } from '../store';
import { colors } from '../theme';
import { Icon } from '../components/Icon';
import { Button, Card, Header, Screen, T, Toggle } from '../components/ui';

export function Settings({ onBack, onPaywall }: { onBack: () => void; onPaywall: () => void }) {
  const { isPro, setPro, settings, updateSettings } = useStore();
  const [perm, setPerm] = useState<string>('…');
  const caps = capabilities();

  useEffect(() => {
    alarmPermissionStatus().then(setPerm).catch(() => setPerm('unknown'));
  }, []);

  const engine = caps.alarmKit ? 'iOS system alarm' : caps.platform === 'android' ? 'Android exact alarm' : caps.platform === 'web' ? 'Preview only' : 'Notification (update to iOS 26 for full alarms)';

  return (
    <Screen>
      <Header title="Settings" onBack={onBack} />
      <Card style={{ gap: 12, marginBottom: 12 }}>
        <T size={22} variant="display">
          {isPro ? 'RiseRep Pro is on' : 'Free mornings'}
        </T>
        {!isPro ? <Button title="See RiseRep Pro" onPress={onPaywall} testID="settings-plans" /> : null}
        <Button
          title="Restore purchases"
          variant="secondary"
          onPress={async () => {
            const ok = await restore();
            setPro(ok);
            Alert.alert(ok ? 'Restored' : 'Nothing to restore');
          }}
        />
        {isPro && Platform.OS !== 'web' ? (
          <Button
            title="Manage subscription"
            variant="ghost"
            onPress={() =>
              Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions')
            }
          />
        ) : null}
        {isMockStore() ? (
          <T size={12} color={colors.textMuted}>
            Test store: no RevenueCat key set, purchases are simulated.
          </T>
        ) : null}
      </Card>

      <Card style={{ gap: 14, marginBottom: 12 }}>
        <Row label="Alarm type" value={engine} />
        <Row label="Alarm permission" value={perm} />
        {perm !== 'authorized' && Platform.OS !== 'web' ? (
          <Button
            title="Allow alarms"
            variant="secondary"
            onPress={async () => setPerm(await requestAlarmPermissions())}
          />
        ) : null}
        {Platform.OS !== 'web' ? (
          <Button
            title="Ring a test alarm in 10 seconds"
            variant="secondary"
            onPress={async () => {
              await scheduleTestAlarm(10);
              Alert.alert('Test alarm set', 'Lock your phone. It rings in about 10 seconds.');
            }}
            testID="settings-test"
          />
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T size={15}>24-hour time</T>
          <Toggle label="24-hour time" value={settings.use24h} onChange={(use24h) => updateSettings({ use24h })} />
        </View>
      </Card>

      <Card style={{ gap: 8, marginBottom: 12 }}>
        <T size={22} variant="display">
          Getting reps counted
        </T>
        <T size={15} color={colors.textDim}>
          Push-ups: phone on the floor about 1.5 m away, your side facing it. Squats and jumping jacks: stand about 2 m away, facing it, whole body in view. Good light helps.
        </T>
      </Card>

      <Card style={{ gap: 14 }}>
        <LinkRow label="Privacy policy" onPress={() => Linking.openURL(CONFIG.privacyUrl)} />
        <LinkRow label="Terms of use" onPress={() => Linking.openURL(CONFIG.termsUrl)} />
        <LinkRow label="Contact support" onPress={() => Linking.openURL(`mailto:${CONFIG.supportEmail}`)} />
      </Card>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <T size={15} color={colors.textDim}>
        {label}
      </T>
      <T size={15} weight="semibold" align="right" style={{ flexShrink: 1 }}>
        {value}
      </T>
    </View>
  );
}

function LinkRow({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <T size={15}>{label}</T>
      <Icon name="chevron" size={16} color={colors.textMuted} />
    </Pressable>
  );
}
