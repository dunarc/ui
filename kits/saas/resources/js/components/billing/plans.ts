import type { XBillingPeriod, XPlan } from '@/components/x/pricing';

/** A change picked on the plans page, for the change-plan window. */
export type PlanChange = {
    to: XPlan;
    period: XBillingPeriod;
    seats: number;
    /** One payment on the new plan. */
    total: number;
    /** The window's title and the button's text when nothing is due, such as "Upgrade to Business". */
    title: string;
    kind: 'up' | 'down' | 'period' | 'seats';
    from: {
        name: string;
        period: XBillingPeriod;
        total: number;
    };
};

/** One payment on a plan, for its seats. */
export function planTotal(
    plan: XPlan,
    period: XBillingPeriod,
    seats: number,
): number {
    const price = plan.price?.[period] ?? 0;

    return plan.perSeat ? price * Math.max(1, seats) : price;
}
