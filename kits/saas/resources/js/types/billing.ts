import type {
    XBillingPeriod,
    XPlan,
    XPlanCompareGroup,
} from '@/components/x/pricing';
import type { BillingCard, BillingDetails, BillingLeaving } from '@/types';

/** A plan's card, from Plan::toCard(). */
export type PlanCard = XPlan & {
    /** Why it can't be picked, such as "Remove 5 members first". */
    unavailable?: string | null;
};

/** The plans page, from BillingData::plans(). */
export type PlansPageProps = {
    payer: string;
    plans: PlanCard[];
    /** The plan where they work. No period while nothing is paid, on the free plan or a trial. */
    current: { plan: string; period: XBillingPeriod | null };
    free: string;
    seats: {
        /** Null while nothing is paid. */
        bought: number | null;
        /** Members and invites still open. */
        taken: number;
        members: number;
        /** The seats follow the members, so there is nothing to pick. */
        auto: boolean;
    };
    renewsAt: string | null;
    endsAt: string | null;
    card: BillingCard | null;
    local: boolean;
    leaving: BillingLeaving;
    compare: XPlanCompareGroup[];
    currency: string;
    provider: string;
    /** The provider works tax out from the billing address. */
    tax: boolean;
};

/** Checkout, from BillingData::checkout(). */
export type CheckoutPageProps = {
    payer: string;
    plan: PlanCard & { key: string };
    period: XBillingPeriod;
    seats: number;
    taken: number;
    members: number;
    details: BillingDetails;
    currency: string;
    provider: string;
    local: boolean;
};

/** Payment done, from BillingData::done(). Null until the provider confirms the payment. */
export type PaymentDone = {
    payer: string;
    plan: { key: string; name: string; allows: string[] };
    seats: number | null;
    members: number;
    email: string;
    paid: number | null;
    currency: string;
    invoice: { id: number; number: string } | null;
    card: BillingCard | null;
    renewsAt: string | null;
};
