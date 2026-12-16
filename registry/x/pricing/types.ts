/** How often a plan is paid for. */
export type XBillingPeriod = 'month' | 'year';

/** A line in a card's list. A feature the plan lacks shows with a dash. */
export type XPlanFeature = string | { text: string; included?: boolean };

export type XPlan = {
    id: string;
    name: string;
    /** A sentence on who the plan is for. */
    description?: string;
    /** What one payment costs, in minor units such as cents or kobo: `{ month: 2900, year: 28800 }`. */
    price?: Partial<Record<XBillingPeriod, number>>;
    /** Shown in place of a price, such as "Custom". */
    priceText?: string;
    /** The price is for each seat. */
    perSeat?: boolean;
    /** Replaces the line under the price, such as "Up to 3 members and 5 projects". */
    summary?: string;
    /** A label beside the name, such as "Most popular". */
    badge?: string;
    /** Stands out, with the filled button. */
    featured?: boolean;
    /** The heading over the features, such as "Everything in Pro, plus". */
    featuresTitle?: string;
    features?: XPlanFeature[];
    /** The button's text, in place of the one worked out from the current plan. */
    action?: string;
    /** Makes the button a link, such as to a sign-up page. */
    href?: string;
    /** Turns the button off and says why under it, such as "Remove 5 members first". */
    unavailable?: string;
};

/** The plan the customer is on. */
export type XPlanCurrent = { plan: string; period: XBillingPeriod };

/** What each plan has, by plan id: true for a tick, false for a dash, or text such as "15 GB". */
export type XPlanCompareRow = { label: string; hint?: string; values: Record<string, boolean | string | number | null | undefined> };

export type XPlanCompareGroup = { label?: string; rows: XPlanCompareRow[] };

/** The words the cards use. `{plan}` and `{seats}` are filled in. */
export type XPlanLabels = {
    current: string;
    yours: string;
    choose: string;
    upgrade: string;
    downgrade: string;
    toMonthly: string;
    toYearly: string;
    perMonth: string;
    perSeatMonth: string;
    paidYearly: string;
    free: string;
    yearTotal: string;
    monthTotal: string;
    seatsYearTotal: string;
    seatsMonthTotal: string;
};
