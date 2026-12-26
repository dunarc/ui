import type { XActivity } from '@/components/x/activity-feed';
import type { XStatus } from '@/components/x/status-badge';
import type { Id } from '@/types';

/** One of the four tiles. A new account gets them with no value. */
export type OverviewFigure = {
    /** With teams, Members takes the place of On time. */
    key: 'active' | 'due' | 'completed' | 'onTime' | 'members';
    label: string;
    value: number | null;
    unit: string;
    /** Such as "+3" or "2 at risk", in a small pill. */
    delta: string | null;
    tone: 'up' | 'down' | 'warn' | 'flat';
    note: string | null;
    /** The last 12 weeks, oldest first, drawn as small bars. */
    bars: number[];
    // @kit dashboard-layout:floating
    /** What the figure is a part of, such as "of 24 projects". */
    about: string;
    /** From 0 to 100, for the bar. */
    share: number;
    // @end
};

export type ThroughputPeriod = {
    unit: 'day' | 'week' | 'month';
    span: number;
    points: { label: string; started: number; completed: number }[];
    started: number;
    /** Against the same stretch before, such as "+21%". Null with nothing to compare. */
    change: string | null;
    average: number;
    best: { value: number; label: string };
};

export type Throughput = {
    days: ThroughputPeriod;
    weeks: ThroughputPeriod;
    months: ThroughputPeriod;
    onTime: number | null;
    averageLength: number | null;
};

export type WaitingItem = {
    id: Id;
    /** Such as HAL-142, for the link. */
    key: string;
    title: string;
    meta: string;
    badge: 'overdue' | 'today' | 'later';
    /** From 0 to 100: how full the ring around the icon is. */
    urgency: number;
    // @kit teams
    /** People asking to join projects, which opens the project's Members tab. */
    kind?: 'request';
    href?: string;
    // @kit dashboard-layout:floating
    /** The one request to answer here. With more, the button opens them. */
    request?: { id: Id; name: string; avatar: string | null } | null;
    // @end
    // @end
};

export type RecentProject = {
    id: Id;
    key: string;
    name: string;
    colour: string;
    status: XStatus;
    owner: { name: string; avatar: string | null };
    due: string | null;
    // @kit dashboard-layout:floating
    /** Such as "Today" or "Mon 28 Dec". */
    dueDay: string | null;
    // @end
    late: boolean;
    progress: number;
    demo: boolean;
};

export type SetupStep = {
    key: 'account' | 'project' | 'invite' | 'photo';
    title: string;
    note: string;
    done: boolean;
};

/** The "Load demo data" card. Null on a live site. */
export type DemoData = {
    /** Shown to an account with no projects, until "Not now". */
    card: boolean;
    /** Demo projects in the account now. */
    count: number;
    total: number;
    /** The same thing on the command line. */
    command: string;
};

// @kit dashboard-layout:floating
type Milestones = { done: number; total: number };

/** The project with the nearest due date, at the top. */
export type NextProject = {
    key: string;
    name: string;
    colour: string;
    status: XStatus;
    /** "you", or the owner's name. */
    lead: string;
    due: string;
    /** Below zero once it is late. */
    days: number;
    milestones: Milestones;
    progress: number;
    /** The next milestone to finish. */
    milestone: string | null;
    people: { name: string; src: string | null }[];
    canUpdate: boolean;
};

export type ProjectsProgress = {
    rows: {
        key: string;
        name: string;
        milestones: Milestones;
        progress: number;
        due: string | null;
        urgency: WaitingItem['badge'];
    }[];
    /** Every milestone, or every project while none has milestones. */
    whole: { done: number; total: number; unit: 'Milestones' | 'Projects' };
};

/** Seven days, and the open projects due in them. */
export type DueWeek = {
    /** 0 is this week, 1 the next, -1 the one before. */
    week: number;
    month: string;
    days: {
        date: string;
        weekday: string;
        day: number;
        long: string;
        today: boolean;
        count: number;
    }[];
    projects: {
        key: string;
        name: string;
        colour: string;
        date: string;
        due: string;
        /** Milestones left. */
        left: number;
        lead: string;
        urgency: WaitingItem['badge'];
    }[];
};

// @end
/** What app/Support/Overview.php sends. */
export type OverviewProps = {
    date: string;
    greeting: string;
    hasProjects: boolean;
    setup: SetupStep[] | null;
    counts: { overdue: number; dueThisWeek: number };
    figures: OverviewFigure[];
    throughput: Throughput | null;
    waiting: WaitingItem[];
    recent: { recentOnly: boolean; rows: RecentProject[] } | null;
    activity: { sinceYesterday: boolean; items: XActivity[] } | null;
    // @kit dashboard-layout:floating
    next: NextProject | null;
    progress: ProjectsProgress | null;
    due: DueWeek;
    // @end
    demo: DemoData | null;
};
