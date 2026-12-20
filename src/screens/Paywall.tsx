import * as Notifications from 'expo-notifications';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';

import { CONFIG } from '../config';
import { FREE_MORNINGS, freeMorningsLeft, PLANS, PlanId, perWeek, savingsVsMonthly, trialReminderDate } from '../core/paywall';
import { buy, loadOffers, PlanOffer, restore } from '../services/purchases';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { Icon, IconName } from '../components/Icon';
import { Button, IconButton, Screen, T } from '../components/ui';

const BENEFITS: [IconName, string][] = [
  ['alarm', 'A real alarm that rings through silent mode'],
  ['pushup', 'Push-ups, squats, jumping jacks or scan to stop'],
  ['flame', 'Streaks, weekly wake score and proof cards'],
  ['shield', 'Counted on your phone. Nothing is recorded.'],
];

/**
 * One calm screen with honest terms. It never blocks: "Not now" is always visible,
 * and there are no pop-ups or second offers when someone closes it.
 */
export function Paywall({ onDone, onClose, context = 'default' }: { onDone: () => void; onClose: () => void; context?: 'onboarding' | 'default' }) {
  const { setPro, updateSettings, logs } = useStore();
  const [offers, setOffers] = useState<Record<PlanId, PlanOffer> | null>(null);
  const [plan, setPlan] = useState<PlanId>('yearly');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadOffers().then(setOffers);
  }, []);

  const selected = offers?.[plan];
  const trialDays = PLANS[plan].trialDays;
  const left = freeMorningsLeft(logs.length);
  const store = Platform.OS === 'android' ? 'Google Play' : 'App Store';

  const purchase = async () => {
    if (!selected) return;
    setBusy(true);
    const r = await buy(selected);
    setBusy(false);
    if (r === 'purchased') {
      setPro(true);
      if (trialDays > 0) {
        const now = new Date();
        updateSettings({ trialStartedAt: now.getTime() });
        const when = trialReminderDate(now, trialDays);
        if (when && Platform.OS !== 'web') {
          Notifications.scheduleNotificationAsync({
            content: { title: 'Your RiseRep trial ends tomorrow', body: 'Keep it and do nothing, or cancel before it renews.' },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
          }).catch(() => {});
        }
      }
      onDone();
    } else if (r === 'error') {
      Alert.alert('Purchase did not go through', 'Nothing was charged. Please try again.');
    }
  };

  const onRestore = async () => {
    setBusy(true);
    const ok = await restore();
    setBusy(false);
    if (ok) {
      setPro(true);
      onDone();
    } else Alert.alert('Nothing to restore', 'We could not find an active RiseRep purchase for this account.');
  };

  const yearly = offers?.yearly;
  const monthly = offers?.monthly;
  const lifetime = offers?.lifetime;
  const savings = yearly && monthly ? savingsVsMonthly(yearly.price, monthly.price) : null;

  const cta = plan === 'yearly' ? `Start ${trialDays}-day free trial` : plan === 'lifetime' ? 'Buy once' : 'Subscribe';
  const fine =
    plan === 'yearly'
      ? `Free for ${trialDays} days, then ${yearly?.priceString ?? ''} a year. We'll remind you the day before. Cancel any time in ${store} settings.`
      : plan === 'monthly'
        ? `${monthly?.priceString ?? ''} a month, renews automatically. Cancel any time in ${store} settings.`
        : `${lifetime?.priceString ?? ''} once. No subscription.`;
  const notNow = context === 'onboarding' && left > 0 ? `Try ${left} free mornings first` : 'Not now';

  return (
    <Screen
      footer={
        <View style={{ gap: 6 }}>
          <Button title={cta} onPress={purchase} loading={busy} disabled={!selected} testID="paywall-cta" />
          <Button title={notNow} variant="ghost" onPress={onClose} testID="paywall-close" />
          <T size={12} color={colors.textMuted} align="center">
            {fine}
          </T>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 4 }}>
            <Link label="Restore" onPress={onRestore} />
            <Link label="Terms" onPress={() => Linking.openURL(CONFIG.termsUrl)} />
            <Link label="Privacy" onPress={() => Linking.openURL(CONFIG.privacyUrl)} />
          </View>
        </View>
      }
    >
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 6 }}>
        <IconButton icon="close" label="Close" onPress={onClose} testID="paywall-x" />
      </View>
      <T size={13} variant="label" color={colors.accent} weight="semibold">
        RiseRep Pro
      </T>
      <T size={40} variant="display" style={{ marginTop: 8 }}>
        Up on the first alarm. Every morning.
      </T>
      {context !== 'onboarding' && left === 0 ? (
        <T size={15} color={colors.textDim} style={{ marginTop: 10 }}>
          Your {FREE_MORNINGS} free mornings are done. Keep your alarms on with Pro.
        </T>
      ) : null}
      <View style={{ gap: 14, marginTop: 24, marginBottom: 26 }}>
        {BENEFITS.map(([icon, text]) => (
          <View key={text} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Icon name={icon} size={20} color={colors.accent} />
            <T size={15} color={colors.text} style={{ flex: 1 }}>
              {text}
            </T>
          </View>
        ))}
      </View>
      <View style={{ gap: 10 }}>
        <PlanRow
          selected={plan === 'yearly'}
          onPress={() => setPlan('yearly')}
          title="Yearly"
          price={yearly?.priceString ?? ''}
          sub={yearly ? `${trialDays} days free, then ${perWeek(yearly.price, 'yearly', symbol(yearly)) ?? ''}` : ''}
          badge={savings ? `Save ${savings}%` : undefined}
          testID="plan-yearly"
        />
        <PlanRow
          selected={plan === 'monthly'}
          onPress={() => setPlan('monthly')}
          title="Monthly"
          price={monthly?.priceString ?? ''}
          sub={monthly ? perWeek(monthly.price, 'monthly', symbol(monthly)) ?? '' : ''}
          testID="plan-monthly"
        />
        <PlanRow
          selected={plan === 'lifetime'}
          onPress={() => setPlan('lifetime')}
          title="Lifetime"
          price={lifetime?.priceString ?? ''}
          sub="Pay once, keep it forever"
          testID="plan-lifetime"
        />
      </View>
    </Screen>
  );
}

function symbol(o: PlanOffer) {
  const m = o.priceString.match(/^[^\d\s.,]+/);
  return m ? m[0] : o.currencyCode === 'USD' ? '$' : '';
}

function PlanRow(p: { selected: boolean; onPress: () => void; title: string; price: string; sub: string; badge?: string; testID?: string }) {
  return (
    <Pressable
      testID={p.testID}
      accessibilityRole="radio"
      accessibilityLabel={`${p.title}, ${p.price}`}
      accessibilityState={{ checked: p.selected }}
      onPress={p.onPress}
      style={{
        borderWidth: 1,
        borderColor: p.selected ? colors.accentLine : colors.hairline,
        backgroundColor: p.selected ? colors.accentSoft : colors.surface,
        borderRadius: radius.md,
        paddingVertical: 14,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: p.selected ? colors.accent : colors.hairlineStrong, alignItems: 'center', justifyContent: 'center' }}>
        {p.selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent }} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <T size={16} weight="semibold">
            {p.title}
          </T>
          {p.badge ? (
            <View style={{ borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, backgroundColor: 'rgba(255,122,69,0.18)' }}>
              <T size={11} weight="semibold" color={colors.accent}>
                {p.badge}
              </T>
            </View>
          ) : null}
        </View>
        <T size={13} color={colors.textDim}>
          {p.sub}
        </T>
      </View>
      <T size={16} weight="semibold">
        {p.price}
      </T>
    </Pressable>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      <T size={12} color={colors.textMuted} style={{ textDecorationLine: 'underline' }}>
        {label}
      </T>
    </Pressable>
  );
}
