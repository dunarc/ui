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

/** What HandleInertiaRequests shares with every page. */
export type SharedProps = {
    name: string;
    auth: {
        user: User | null;
    };
    sidebarOpen: boolean;
    notifications: DatabaseNotification[];
    flash: Flash;
    /** The side menu's projects. Null before sign-in. */
    menu: ProjectMenu | null;
    /** Only at a /settings address, where the settings dialog opens over the page. */
    settings?: SettingsProps;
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
