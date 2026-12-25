import type { XTableMeta } from '@/components/x/table';

/** What every admin page shows around itself, from app/Support/Admin/AdminFrame.php. */
export type AdminFrame = {
    me: {
        name: string;
        avatar: string | null;
        /** "App owner" for the admin `app:admin:add` made, otherwise "Admin". */
        role: string;
    };
    /** "Back to the app". */
    back: string;
    counts: {
        users: number;
        // @kit teams
        teams: number;
        // @end
    };
    needs: {
        unconfirmed: number;
        // @kit billing
        failed: number;
        /** Trials that end in the next 7 days. */
        trials: number;
        // @end
    };
    /** Each is null when the app can't tell, such as with Redis for the queue. */
    system: {
        waiting: number | null;
        failed: number | null;
        deployedAt: string | null;
        /** Webhook events that ran out of tries. Null without webhooks. */
        webhooks: number | null;
    };
};

/** One page of a list, as XTable takes it in server mode. */
export type AdminTable<T> = { data: T[]; meta: XTableMeta };

/** "admin", "suspended" or "unconfirmed", for the label beside a name. */
export type AdminUserTag = 'admin' | 'suspended' | 'unconfirmed' | null;

/** A row of Users, from app/Support/Admin/UserList.php. */
export type AdminUserRow = {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    tag: AdminUserTag;
    /** Such as ['Email', 'GitHub']. */
    ways: string[];
    twoFactor: boolean;
    joined: string | null;
    /** Null when sessions are not kept in the database. */
    seen: string | null;
    url: string;
    // @kit teams
    /** Their teams' names, joined. */
    teams: string;
    // @end
};

/** One person's page, from app/Support/Admin/UserPage.php. */
export type AdminUserPage = {
    user: Omit<AdminUserRow, 'url' | 'teams'> & {
        verified: boolean;
        phone: string | null;
        timezone: string | null;
        devices: number | null;
    };
    /** Whether this person is an admin. Not `admin`, which is the frame every admin page shares. */
    adminRole: {
        is: boolean;
        owner: boolean;
        /** False for the app owner and for yourself. */
        canChange: boolean;
    };
    suspension: {
        reason: string;
        since: string | null;
        by: string | null;
    } | null;
    history: {
        text: string;
        meta: string | null;
        at: string;
        kind: 'joined' | 'linked' | 'team' | 'admin';
    }[];
    notes: { id: number; body: string; by: string | null; at: string }[];
    /** Why the account can't be deleted now, such as "Owns Mensah & Co: move it to someone first." */
    deleteBlocked: string | null;
    canSuspend: boolean;
    canSignInAs: boolean;
    // @kit billing
    /** Their plan and payments. Null when their team pays. */
    billing: AdminBilling | null;
    // @end
    // @kit teams
    teams: {
        id: number | string;
        name: string;
        url: string;
        role: string;
        // @kit billing
        plan: string;
        period: 'monthly' | 'yearly' | null;
        /** Such as "$240.00", what the team pays a month. */
        monthly: string | null;
        // @end
    }[];
    // @end
};

/** An entry of the audit log, from app/Support/Admin/AuditList.php. */
export type AuditEntry = {
    id: number;
    at: string;
    admin: string;
    avatar: string | null;
    text: string;
    reason: string | null;
    kind: 'signed-in-as' | 'money' | 'account' | 'lock';
    ip: string | null;
};

/** Who the admin is signed in as, for the bar over every page. */
export type Impersonating = {
    name: string;
    avatar: string | null;
    admin: { name: string; avatar: string | null };
    reason: string;
    /** Seconds until it ends, as the server counted them for this page. */
    secondsLeft: number;
};

/** The overview, from app/Support/Admin/Overview.php. */
export type AdminOverview = {
    /** Such as "December". */
    month: string;
    figures: {
        label: string;
        value: string;
        trend: {
            direction: 'up' | 'down' | 'flat';
            label: string;
            good: boolean;
        } | null;
        hint: string;
        /** The last 12 months, oldest first. */
        bars: number[];
    }[];
    signUps: AdminUserRow[];
    // @kit billing
    revenue: {
        months: AdminRevenuePoint[];
        weeks: AdminRevenuePoint[];
        currency: string;
        runRate: string;
        average: string;
        growth: { since: string; percent: number } | null;
    };
    plans: {
        payers: number;
        paying: number;
        rows: {
            key: string;
            name: string;
            count: number;
            monthly: string | null;
            free: boolean;
        }[];
        /** This month. */
        moved: { up: number; down: number };
        cancelled: number;
    };
    failed: {
        total: number;
        rows: (AdminPayment & { tries: number; next: string | null })[];
    };
    // @end
};
// @kit teams

/** A row of Teams, from app/Support/Admin/TeamList.php. */
export type AdminTeamRow = {
    id: number | string;
    name: string;
    logo: string | null;
    since: string | null;
    members: number;
    owner: {
        id: number;
        name: string;
        email: string;
        avatar: string | null;
        url: string;
    } | null;
    // @kit billing
    plan: string;
    period: 'monthly' | 'yearly' | null;
    seats: { taken: number; of: number | null };
    /** Such as "$240.00", what the team brings in a month. */
    monthly: string | null;
    status: AdminPlanStatus;
    /** Only on the team whose panel is open. */
    billing?: AdminBilling;
    // @end
};
// @end
// @kit billing

/** Revenue at the end of a month or week, in the smallest unit of the currency. */
export type AdminRevenuePoint = { label: string; full: string; value: number };

export type AdminPlanStatus = {
    key: 'active' | 'trial' | 'due' | 'ending' | 'extra' | 'free';
    label: string;
};

/** A payment, from BillingInvoice::toAdminRow(). */
export type AdminPaymentRow = {
    id: number;
    date: string;
    description: string;
    oneOff: boolean;
    amount: string;
    /** The part given back, or null. */
    refunded: string | null;
    status: 'paid' | 'open' | 'failed' | 'refunded';
    /** Why it failed, such as "Card expired". */
    because: string | null;
    card: { brand: string; last4: string } | null;
};

/** A row of Payments, from app/Support/Admin/PaymentList.php. */
export type AdminPayment = AdminPaymentRow & {
    /** Null once whoever paid is deleted. */
    payer: { name: string; url: string } | null;
    currency: string;
    /** What can still be given back from here, in the smallest unit of the currency. */
    refundable: number;
    /** Its page at the payment provider. */
    url: string | null;
};

/** The plan and payments of whoever pays, from HelpedByAdmins::toAdminPanel(). */
export type AdminBilling = {
    id: number | string;
    plan: string;
    period: 'monthly' | 'yearly' | null;
    seats: { taken: number; of: number | null };
    monthly: string | null;
    status: AdminPlanStatus;
    /** Everything paid so far, less refunds. */
    paid: string;
    failed: {
        amount: string;
        at: string;
        because: string | null;
        next: string | null;
    } | null;
    renewsAt: string | null;
    endsAt: string | null;
    /** Until when an admin keeps the plan on. */
    extraTime: string | null;
    payments: AdminPaymentRow[];
    can: ('retry' | 'more-time' | 'discount' | 'cancel')[];
    /** Such as "Stripe". */
    provider: string;
    providerUrl: string | null;
};
// @end
