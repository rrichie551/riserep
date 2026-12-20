import { Platform } from 'react-native';
import Purchases, { CustomerInfo, PurchasesPackage } from 'react-native-purchases';

import { CONFIG } from '../config';
import { ENTITLEMENT, PLANS, PlanId } from '../core/paywall';

export interface PlanOffer {
  id: PlanId;
  priceString: string;
  price: number;
  currencyCode: string;
  pkg?: PurchasesPackage;
}

let configured = false;
let mockPro = false;

function apiKey(): string {
  if (Platform.OS === 'ios') return CONFIG.revenueCatIosKey;
  if (Platform.OS === 'android') return CONFIG.revenueCatAndroidKey;
  return '';
}

/** Mock store when no RevenueCat key is set: lets the whole flow be tested in dev and on the web. */
export const isMockStore = () => !apiKey();

export async function initPurchases(): Promise<void> {
  if (configured || isMockStore()) return;
  Purchases.configure({ apiKey: apiKey() });
  configured = true;
}

const hasPro = (info: CustomerInfo) => !!info.entitlements.active[ENTITLEMENT];

export async function checkPro(): Promise<boolean> {
  if (isMockStore()) return mockPro;
  try {
    return hasPro(await Purchases.getCustomerInfo());
  } catch {
    return false;
  }
}

export function onProChange(cb: (pro: boolean) => void): () => void {
  if (isMockStore()) return () => {};
  const listener = (info: CustomerInfo) => cb(hasPro(info));
  Purchases.addCustomerInfoUpdateListener(listener);
  return () => Purchases.removeCustomerInfoUpdateListener(listener);
}

const FALLBACK_PRICES: Record<PlanId, number> = { yearly: 29.99, monthly: 7.99, lifetime: 59.99 };

export async function loadOffers(): Promise<Record<PlanId, PlanOffer>> {
  const fallback = Object.fromEntries(
    (Object.keys(PLANS) as PlanId[]).map((id) => [
      id,
      { id, priceString: PLANS[id].fallbackPrice, price: FALLBACK_PRICES[id], currencyCode: 'USD' },
    ]),
  ) as Record<PlanId, PlanOffer>;
  if (isMockStore()) return fallback;
  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    if (!current) return fallback;
    const out = { ...fallback };
    for (const id of Object.keys(PLANS) as PlanId[]) {
      const pkg = current.availablePackages.find((p) => p.identifier === PLANS[id].rcPackage);
      if (pkg) {
        out[id] = {
          id,
          pkg,
          priceString: pkg.product.priceString,
          price: pkg.product.price,
          currencyCode: pkg.product.currencyCode,
        };
      }
    }
    return out;
  } catch {
    return fallback;
  }
}

export type PurchaseResult = 'purchased' | 'cancelled' | 'error';

export async function buy(offer: PlanOffer): Promise<PurchaseResult> {
  if (isMockStore()) {
    mockPro = true;
    return 'purchased';
  }
  if (!offer.pkg) return 'error';
  try {
    const { customerInfo } = await Purchases.purchasePackage(offer.pkg);
    return hasPro(customerInfo) ? 'purchased' : 'error';
  } catch (e) {
    const err = e as { userCancelled?: boolean };
    return err.userCancelled ? 'cancelled' : 'error';
  }
}

export async function restore(): Promise<boolean> {
  if (isMockStore()) return mockPro;
  try {
    return hasPro(await Purchases.restorePurchases());
  } catch {
    return false;
  }
}

/** Test hook */
export function __setMockPro(v: boolean) {
  mockPro = v;
}
