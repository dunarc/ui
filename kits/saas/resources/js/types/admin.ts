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
    needs: { unconfirmed: number };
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
    // @kit teams
    teams: {
        id: number | string;
        name: string;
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
