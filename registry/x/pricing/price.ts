import { xConfig } from '@/components/x/config';
import type { XPlan, XPlanLabels, XBillingPeriod } from './types';

export const defaultPlanLabels: XPlanLabels = {
    current: 'Current plan',
    yours: 'Your plan',
    choose: 'Choose {plan}',
    upgrade: 'Upgrade to {plan}',
    downgrade: 'Move to {plan}',
    toMonthly: 'Switch to monthly',
    toYearly: 'Switch to yearly',
    perMonth: 'a month',
    perSeatMonth: 'per seat a month',
    paidYearly: 'paid yearly',
    free: 'free, for good',
    yearTotal: '{total} a year',
    monthTotal: '{total} a month',
    seatsYearTotal: '{total} a year for {seats} seats',
    seatsMonthTotal: '{total} a month for {seats} seats',
};

const settings = xConfig.components.pricing ?? {};

/** Only the settings that were given, so the others keep the component's defaults. */
function given<Key extends keyof typeof settings>(keys: Key[]): Pick<typeof settings, Key> {
    return Object.fromEntries(keys.flatMap((key) => (settings[key] === undefined ? [] : [[key, settings[key]]]))) as Pick<typeof settings, Key>;
}

/** Defaults from `config.ts` for each part. The words on the cards are merged with `labels`, so they are kept apart. */
export const planCardDefaults = given(['currency']);
export const planCardLabels: Partial<XPlanLabels> = settings.labels ?? {};
export const planPeriodDefaults = given(['monthlyText', 'yearlyText', 'saveText']);
export const planCompareDefaults = given(['featureText', 'includedText', 'excludedText']);

/** Fills `{name}` parts of a label. */
export function fill(label: string, values: Record<string, string | number>): string {
    return label.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}

/** Minor units as money, with no ".00" on whole amounts: 2900 in USD is $29, 2450 is $24.50. */
export function formatPrice(minor: number, currency: string = xConfig.region.currency): string {
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
    const amount = minor / 10 ** digits;
    const whole = Number.isInteger(amount);

    return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: whole ? 0 : digits, maximumFractionDigits: whole ? 0 : digits }).format(amount);
}

/** What the plan costs a month when paid this way, in minor units. A yearly price is spread over twelve months. */
export function monthlyPrice(plan: XPlan, period: XBillingPeriod): number | undefined {
    const price = plan.price?.[period];

    return price === undefined ? undefined : period === 'year' ? Math.round(price / 12) : price;
}

/** How much paying yearly saves on the plan that saves most, as a whole percent. */
export function yearlySaving(plans: XPlan[]): number {
    const savings = plans.flatMap((plan) => {
        const month = plan.price?.month;
        const year = plan.price?.year;

        return month && year !== undefined ? [1 - year / (month * 12)] : [];
    });

    return Math.max(0, Math.floor(Math.max(0, ...savings) * 100));
}
