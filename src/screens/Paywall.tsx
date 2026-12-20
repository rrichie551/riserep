import * as Notifications from 'expo-notifications';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';

import { CONFIG } from '../config';
import { PLANS, PlanId, perWeek, savingsVsMonthly, shouldShowExitOffer, trialReminderDate } from '../core/paywall';
import { buy, loadOffers, PlanOffer, restore } from '../services/purchases';
import { useStore } from '../store';
import { colors, radius } from '../theme';
import { Button, Card, Screen, T } from '../components/ui';

const BENEFITS = [
  ['⏰', 'A real alarm that rings through silent mode'],
  ['💪', 'Push-ups, squats, jumping jacks or scan to stop'],
  ['🔥', 'Streaks, weekly wake score and proof cards'],
  ['🔒', 'Counted on your phone, never recorded'],
];

export function Paywall({ onDone, onClose, initialOffer = false }: { onDone: () => void; onClose: () => void; initialOffer?: boolean }) {
  const { setPro, settings, updateSettings, isPro } = useStore();
  const [offers, setOffers] = useState<Record<PlanId, PlanOffer> | null>(null);
  const [plan, setPlan] = useState<PlanId>('yearly');
  const [busy, setBusy] = useState(false);
  const [exitOffer, setExitOffer] = useState(initialOffer);

  useEffect(() => {
    loadOffers().then(setOffers);
  }, []);

  const selected = offers?.[exitOffer ? 'lifetime' : plan];
  const trialDays = exitOffer ? 0 : PLANS[plan].trialDays;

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
            content: { title: 'Your RiseRep trial ends tomorrow', body: 'Keep it and do nothing, or cancel in Settings before it renews.' },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
          }).catch(() => {});
        }
      }
      onDone();
    } else if (r === 'error') {
      Alert.alert('Purchase did not go through', 'Nothing was charged. Please try again.');
    }
  };

  const close = () => {
    if (!exitOffer && shouldShowExitOffer({ exitOfferShown: settings.exitOfferShown, isPro })) {
      updateSettings({ exitOfferShown: true });
      setExitOffer(true);
      return;
    }
    onClose();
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
  const savings = yearly && monthly ? savingsVsMonthly(yearly.price, monthly.price) : null;

  const cta = exitOffer ? `Get lifetime for ${selected?.priceString ?? ''}` : trialDays > 0 ? `Start my ${trialDays}-day free trial` : 'Continue';
  const fine = exitOffer
    ? 'One-time payment. No subscription.'
    : trialDays > 0
      ? `Free for ${trialDays} days, then ${selected?.priceString ?? ''} per year. We'll remind you a day before it ends. Cancel any time in your ${Platform.OS === 'android' ? 'Google Play' : 'App Store'} settings at least 24 hours before renewal.`
      : `${selected?.priceString ?? ''} per month, renews automatically. Cancel any time in your ${Platform.OS === 'android' ? 'Google Play' : 'App Store'} settings.`;

  return (
    <Screen
      footer={
        <View style={{ gap: 10 }}>
          <Button title={cta} onPress={purchase} loading={busy} disabled={!selected} testID="paywall-cta" />
          <T size={12} color={colors.textMuted} align="center">
            {fine}
          </T>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18, flexWrap: 'wrap' }}>
            <Link label="Restore" onPress={onRestore} />
            <Link label="Terms" onPress={() => Linking.openURL(CONFIG.termsUrl)} />
            <Link label="Privacy" onPress={() => Linking.openURL(CONFIG.privacyUrl)} />
          </View>
        </View>
      }
    >
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={14} onPress={close} testID="paywall-close" style={{ padding: 6 }}>
          <T size={22} color={colors.textMuted}>
            ✕
          </T>
        </Pressable>
      </View>
      {exitOffer ? (
        <View style={{ gap: 14, marginTop: 10 }}>
          <T size={14} weight="800" color={colors.amber} align="center">
            ONE-TIME OFFER
          </T>
          <T size={34} weight="800" align="center">
            Own RiseRep for life
          </T>
          <T size={17} color={colors.textDim} align="center">
            Pay once, never think about a subscription. This offer won't show again.
          </T>
          <Card style={{ alignItems: 'center', gap: 6, borderColor: colors.orange, borderWidth: 2 }}>
            <T size={44} weight="800">
              {offers?.lifetime.priceString ?? ''}
            </T>
            <T size={15} color={colors.textDim}>
              once, all features, forever
            </T>
          </Card>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          <T size={32} weight="800" align="center">
            Wake up on the first alarm. Every day.
          </T>
          <View style={{ gap: 10, marginVertical: 10 }}>
            {BENEFITS.map(([e, t]) => (
              <View key={t} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <T size={22}>{e}</T>
                <T size={16} style={{ flex: 1 }}>
                  {t}
                </T>
              </View>
            ))}
          </View>
          <PlanCard
            selected={plan === 'yearly'}
            onPress={() => setPlan('yearly')}
            title="Yearly"
            price={yearly?.priceString ?? ''}
            sub={yearly ? `${perWeek(yearly.price, 'yearly', currencySymbol(yearly)) ?? ''} · 3 days free` : ''}
            badge={savings ? `SAVE ${savings}%` : undefined}
            testID="plan-yearly"
          />
          <PlanCard
            selected={plan === 'monthly'}
            onPress={() => setPlan('monthly')}
            title="Monthly"
            price={monthly?.priceString ?? ''}
            sub={monthly ? perWeek(monthly.price, 'monthly', currencySymbol(monthly)) ?? '' : ''}
            testID="plan-monthly"
          />
        </View>
      )}
    </Screen>
  );
}

function currencySymbol(o: PlanOffer) {
  const m = o.priceString.match(/^[^\d\s.,]+/);
  return m ? m[0] : o.currencyCode === 'USD' ? '$' : '';
}

function PlanCard(p: { selected: boolean; onPress: () => void; title: string; price: string; sub: string; badge?: string; testID?: string }) {
  return (
    <Pressable
      testID={p.testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: p.selected }}
      onPress={p.onPress}
      style={{
        borderWidth: 2,
        borderColor: p.selected ? colors.orange : colors.border,
        backgroundColor: p.selected ? '#2A1A14' : colors.card,
        borderRadius: radius.md,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <T size={18} weight="800">
            {p.title}
          </T>
          {p.badge ? (
            <View style={{ backgroundColor: colors.amber, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
              <T size={11} weight="800" color={colors.bg}>
                {p.badge}
              </T>
            </View>
          ) : null}
        </View>
        <T size={14} color={colors.textDim}>
          {p.sub}
        </T>
      </View>
      <T size={18} weight="800">
        {p.price}
      </T>
    </Pressable>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      <T size={13} color={colors.textDim} style={{ textDecorationLine: 'underline' }}>
        {label}
      </T>
    </Pressable>
  );
}
