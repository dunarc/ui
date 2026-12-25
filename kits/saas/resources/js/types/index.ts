// @kit billing
import type { XBillingPeriod } from '@/components/x/pricing';
// @end
// @kit admin
import type { AdminFrame, Impersonating } from '@/types/admin';
// @end
import type { ProjectMenu } from '@/types/projects';

/** The key of a record such as a project: a number, or a UUID when the app was made with UUIDs. */
export type Id = number;

/** Settings › Appearance, saved on the account. */
export type Appearance = {
    theme: 'light' | 'dark' | 'system';
    /** A hex colour such as #0E8A5F, or null for the app's own. */
    accent: string | null;
    motion: 'none' | 'subtle' | 'full';
    density: 'comfortable' | 'compact';
};

/** The signed-in person, as every page gets them. */
export type User = {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    appearance: Appearance;
    // @kit admin
    /** Whether they can open the owner admin. */
    admin: boolean;
    // @end
};

/** A device in Settings › Security. */
export type Device = {
    key: string;
    name: string;
    kind: 'phone' | 'computer';
    ip: string | null;
    lastActive: string;
    current: boolean;
};

// @kit social
/** Google or GitHub, linked in Settings › Security. */
export type LinkedAccount = {
    id: number;
    provider: { value: string; label: string };
    handle: string | null;
    linkedAt: string | null;
};
// @end

/** The rules XPassword lists, read from Laravel's Password::defaults(). */
export type PasswordRules = {
    min: number;
    max: number | null;
    mixedCase: boolean;
    letters: boolean;
    numbers: boolean;
    symbols: boolean;
};

/** The fields of Settings › Profile that save together. */
export type ProfileFields = {
    name: string;
    job_title: string;
    phone: string;
    timezone: string | null;
};

/** What a page gets at a /settings address, from app/Support/SettingsData.php. */
export type SettingsProps = {
    /** Empty at /settings, where a phone shows the menu. */
    section: string;
    /** The page behind the dialog. Closing goes back to it. */
    from: string;
    /** Such as halcyon.app/settings/, for the line under the menu. */
    address: string;
    profile: {
        name: string;
        email: string;
        verified: boolean;
        pendingEmail: string | null;
        jobTitle: string | null;
        phone: string | null;
        timezone: string | null;
        avatar: string | null;
    };
    security: {
        hasPassword: boolean;
        passwordChangedAt: string | null;
        passwordRules: PasswordRules;
        twoFactor: boolean;
        twoFactorSince: string | null;
        recoveryCodes: number;
        confirmHours: number;
        // @kit billing
        /** Whether a paid plan ends when the account is deleted. */
        endsPlan: boolean;
        // @end
        /** Null when sessions are not kept in the database. */
        devices: Device[] | null;
        // @kit social
        linkedAccounts: LinkedAccount[];
        // @end
    };
    notifications: {
        topics: {
            value: string;
            label: string;
            note: string;
            email: boolean;
            app: boolean;
            defaults: { email: boolean; app: boolean };
        }[];
        summary: string;
        summaries: { value: string; label: string }[];
        quiet: boolean;
    };
    appearance: Appearance;
    // @kit teams
    team: TeamGeneral | null;
    members: TeamMembers | null;
    // @end
    // @kit billing
    /** Null for people who don't manage billing. */
    billing: BillingSettings | null;
    // @end
};

/** Messages a controller sends with a redirect, such as back()->with('success', 'Saved.'). */
export type Flash = {
    success: string | null;
    error: string | null;
    warning: string | null;
    info: string | null;
    /** "Brand refresh was deleted", with the request that puts it back for the toast's Undo. */
    undo: {
        message: string;
        url: string;
        method: 'post' | 'delete';
        data?: Record<string, string | number | boolean | (string | number)[]>;
    } | null;
};

/** A row of Laravel's notifications table. Its fields for the bell are in `data`. */
export type DatabaseNotification = {
    id: string;
    data: Record<string, unknown>;
    read_at: string | null;
    created_at: string;
};

// @kit teams
/** owner, admin or member. */
export type TeamRole = 'owner' | 'admin' | 'member';

/** A team as the switcher and the settings show it. */
export type TeamSummary = {
    slug: string;
    name: string;
    logo: string | null;
};

/** The team switcher and the count beside Members, on every page after sign-in. */
export type TeamSwitcher = {
    current: TeamSummary & {
        role: TeamRole | null;
        members: number;
        /** Invites not yet taken. */
        invites: number;
        // @kit billing
        /** The plan's name, such as "Pro". */
        plan: string;
        seats: TeamSeats | null;
        // @end
    };
    /** Every team of theirs by name, the open one too. ⌃1 to ⌃9 follow this order. */
    teams: (TeamSummary & { role: string; members: number })[];
};

// @kit billing
/** Seats on a plan priced per seat, or the member limit of a flat plan. Invites still open take a seat. */
export type TeamSeats = {
    taken: number;
    limit: number;
    left: number;
    perSeat: boolean;
};

// @end
/** Someone in the team, for pickers such as a project's owner. */
export type TeamPerson = {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    jobTitle: string | null;
};

/** A project someone owns, in the dialogs that hand projects on. */
export type OwnedProject = { name: string; key: string; colour: string };

/** Settings › General, from TeamData::general(). */
export type TeamGeneral = TeamSummary & {
    role: TeamRole | null;
    owner: {
        id: number;
        name: string;
        email: string;
        avatar: string | null;
    } | null;
    projects: number;
    files: { count: number; size: number };
    members: number;
    /** Days an old address keeps working. */
    oldDays: number;
    /** The projects of theirs that go to the owner if they leave. */
    mine: OwnedProject[];
    /** The team they go to after deleting this one, if they have another. */
    next: string | null;
    // @kit billing
    /** The paid plan that ends with the team, if it has one. */
    endsPlan: string | null;
    // @end
};

/** Someone in Settings › Members. */
export type TeamMember = Omit<TeamPerson, 'jobTitle'> & {
    role: TeamRole;
    roleLabel: string;
    you: boolean;
    /** Null when sessions are not kept in the database. */
    lastActive: string | null;
    projects: OwnedProject[];
    /** How many projects of others they are on. */
    onProjects: number;
};

/** Settings › Members, from TeamData::members(). */
export type TeamMembers = {
    members: TeamMember[];
    invitations: {
        id: Id;
        email: string;
        role: string;
        by: string | null;
        sent: string | null;
        expired: boolean;
        expires: string;
    }[];
    roles: { value: TeamRole; label: string; description: string }[];
    inviteDays: number;
};

/** An invite as its pages show it, from InvitationData::for(). */
export type Invite = {
    email: string;
    role: string;
    inviter: { name: string; avatar: string | null } | null;
    team: TeamSummary;
    members: number;
    /** The first few people in the team. */
    people: { name: string; avatar: string | null }[];
    projects: number;
    expires: string;
};

// @end
/** What HandleInertiaRequests shares with every page. */
// @kit billing
/** A plan from config/billing.php, and what it allows, such as 'milestones' or 'import'. */
export type PlanSummary = {
    key: string;
    name: string;
    allows: string[];
};

/** A card on file, such as Visa •••• 4242. */
export type BillingCard = {
    brand: string;
    last4: string;
    /** Such as 08/28. */
    expires: string | null;
};

/** The name and address on invoices. */
export type BillingDetails = {
    name: string;
    email: string;
    country: string;
    address: string;
    city: string;
    taxId: string | null;
};

/** A line of a bill: the plan, a discount, the credit for unused time, or tax. Amounts are minor units. */
export type BillLine = {
    kind: 'item' | 'discount' | 'credit' | 'tax';
    label: string;
    note?: string | null;
    amount: number;
};

/** What a checkout or a change costs, from app/Billing/Bill.php. */
export type Bill = {
    lines: BillLine[];
    /** Due today. */
    due: number;
    currency: string;
    /** What each later payment costs, from `from`. */
    then: number | null;
    from: string | null;
    /** Tax is added on the provider's page. */
    taxLater: boolean;
    code: string | null;
    codeError: string | null;
};

/** The payment that failed, from BillingData::failed(). */
export type FailedPayment = {
    plan: string;
    description: string;
    amount: number;
    currency: string;
    attempts: number;
    /** Null after the last try. */
    nextAttemptAt: string | null;
    failedAt: string;
    card: BillingCard | null;
    /** The provider has a page to pay this invoice with another card. */
    canPayElsewhere: boolean;
};

/** An add-on bought once, such as more storage. */
export type BillingAddOn = {
    key: string;
    name: string;
    note: string;
    /** For one, in minor units. */
    amount: number;
    storageGb: number;
    /** More than one can be bought at a time. */
    many: boolean;
};

export type BillingInvoiceRow = {
    id: number;
    date: string;
    description: string;
    oneOff: boolean;
    amount: number;
    /** The part given back. */
    refunded: number;
    currency: string;
    status: 'paid' | 'open' | 'failed';
};

/** What moving to the free plan keeps and takes away, for the cancel window. */
export type BillingLeaving = {
    free: string;
    keeps: string;
    loses: string[];
};

/** Settings › Billing, from BillingData::settings(). */
export type BillingSettings = {
    plan: PlanSummary & {
        free: boolean;
        perSeat: boolean;
        period: XBillingPeriod | null;
        /** One payment, for one seat on a plan priced per seat. */
        price: number | null;
    };
    seats: { taken: number; bought: number } | null;
    next: { amount: number; date: string } | null;
    /** The day a cancelled plan ends. */
    endsAt: string | null;
    /** Bytes. No limit is null. */
    storage: { used: number; limit: number | null };
    card: BillingCard | null;
    details: BillingDetails;
    addOns: BillingAddOn[];
    invoices: BillingInvoiceRow[];
    failed: FailedPayment | null;
    leaving: BillingLeaving;
    currency: string;
    provider: string;
    /** No provider keys yet, or the demo's plan: changes are made here, without paying. */
    local: boolean;
};

// @end

export type SharedProps = {
    name: string;
    auth: {
        user: User | null;
    };
    // @kit admin
    /** On owner admin pages only. */
    admin?: AdminFrame;
    /** The owner admin signed in as someone, for the bar over every page. */
    impersonating?: Impersonating | null;
    // @end
    sidebarOpen: boolean;
    notifications: DatabaseNotification[];
    flash: Flash;
    /** The side menu's projects. Null before sign-in. */
    menu: ProjectMenu | null;
    // @kit billing
    /** The plan where they work. Null before sign-in. */
    plan: PlanSummary | null;
    /** Null before sign-in. */
    billing: {
        /** Owners and admins, or the person who pays without teams. */
        manage: boolean;
        failed: FailedPayment | null;
    } | null;
    // @end
    /** Only at a /settings address, where the settings dialog opens over the page. */
    settings?: SettingsProps;
    // @kit teams
    /** The team that is open and the others. Null before sign-in. */
    team: TeamSwitcher | null;
    // @end
};

/** What every error page gets from app/Exceptions/ErrorPage.php. */
export type ErrorProps = {
    name: string;
    /** The signed-in person's email, if anyone is signed in. */
    email: string | null;
    links: {
        status: string | null;
        help: string | null;
        support: string | null;
    };
};
