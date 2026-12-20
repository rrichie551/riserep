export type PlanId = 'yearly' | 'monthly' | 'lifetime';

export interface PlanInfo {
  id: PlanId;
  /** RevenueCat package identifier in the "default" offering */
  rcPackage: '$rc_annual' | '$rc_monthly' | '$rc_lifetime';
  title: string;
  fallbackPrice: string;
  trialDays: number;
}

export const ENTITLEMENT = 'pro';

export const PLANS: Record<PlanId, PlanInfo> = {
  yearly: { id: 'yearly', rcPackage: '$rc_annual', title: 'Yearly', fallbackPrice: '$29.99', trialDays: 3 },
  monthly: { id: 'monthly', rcPackage: '$rc_monthly', title: 'Monthly', fallbackPrice: '$7.99', trialDays: 0 },
  lifetime: { id: 'lifetime', rcPackage: '$rc_lifetime', title: 'Lifetime', fallbackPrice: '$59.99', trialDays: 0 },
};

/** "$29.99/yr" -> "$0.58/week" style helper. Returns null if the price can't be parsed. */
export function perWeek(price: number, plan: PlanId, currencySymbol = '$'): string | null {
  if (!Number.isFinite(price) || price <= 0) return null;
  const weeks = plan === 'yearly' ? 52 : plan === 'monthly' ? 52 / 12 : null;
  if (weeks === null) return null;
  return `${currencySymbol}${(price / weeks).toFixed(2)}/week`;
}

export function savingsVsMonthly(yearly: number, monthly: number): number | null {
  if (!(yearly > 0 && monthly > 0)) return null;
  const pct = Math.round((1 - yearly / (monthly * 12)) * 100);
  return pct > 0 ? pct : null;
}

export function trialEndDate(start: Date, days: number): Date {
  return new Date(start.getTime() + days * 24 * 3600 * 1000);
}

/** The day-before reminder we promise on the paywall. */
export function trialReminderDate(start: Date, days: number): Date | null {
  if (days < 2) return null;
  return new Date(start.getTime() + (days - 1) * 24 * 3600 * 1000);
}

/**
 * Everyone gets their first few real wake-ups free, with every feature, so they feel it work
 * before being asked to pay. After that, alarms need Pro (trial, subscription or lifetime).
 */
export const FREE_MORNINGS = 3;

export function freeMorningsLeft(completedWakes: number): number {
  return Math.max(0, FREE_MORNINGS - completedWakes);
}

export function alarmsActive(isPro: boolean, completedWakes: number): boolean {
  return isPro || freeMorningsLeft(completedWakes) > 0;
}
