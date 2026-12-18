import type { XActivity } from '@/components/x/activity-feed';
import type { XMentionPerson } from '@/components/x/comment-box';
import type { XMediaFile } from '@/components/x/media-library';
import type { XStatus } from '@/components/x/status-badge';
import type { XTableMeta } from '@/components/x/table';
import type { Id } from '@/types';
import type { ActivityMeta, ProjectHistory } from '@/types/activity';

/** planned, on_track, at_risk or done: what ProjectStatus saves. */
export type ProjectStage = 'planned' | 'on_track' | 'at_risk' | 'done';

/** A status as the server sends it, for menus and the status cards on the edit page. */
export type StatusOption = XStatus & { value: ProjectStage; note?: string };

/** A row of the list, a card on the board, or a card on a phone. From ProjectData::row(). */
export type ProjectRow = {
    id: Id;
    key: string;
    name: string;
    area: string | null;
    colour: string;
    /** Overdue shows here in place of the stage. */
    status: XStatus;
    stage: ProjectStage;
    owner: { name: string; avatar: string | null };
    /** Such as Dec 19. */
    due: string | null;
    /** Such as "in 3 days", "Overdue by 1 day" or "Finished Dec 11". */
    dueNote: string | null;
    late: boolean;
    progress: number;
    demo: boolean;
    archived: boolean;
};

/** The project's own page and the edit page. From ProjectData::detail(). */
export type ProjectDetail = ProjectRow & {
    description: string | null;
    /** The description as HTML, made safe on the server. */
    descriptionHtml: string | null;
    /** Days as 2026-12-19, for the date pickers. */
    startsOn: string | null;
    dueOn: string | null;
    startsLabel: string | null;
    dueLabel: string | null;
    /** Such as "Friday, in 3 days". */
    dueLong: string | null;
    /** Such as "Started Nov 3 by Zainab Musa". */
    started: string;
    milestones: { done: number; total: number };
    /** Comments and events, for the delete dialog. */
    events: number;
    /** How many days it can be restored once deleted. */
    keepDays: number;
    pinned: boolean;
    archivedAt: string | null;
};

export type Milestone = {
    id: Id;
    title: string;
    due: string | null;
    done: boolean;
};

/** The tabs above the list: the four every account has, then saved ones. */
export type ProjectView = {
    /** all, at-risk, due-this-week, archived, or a saved view's id. */
    value: string;
    label: string;
    count: number;
    saved: boolean;
    /** A saved view's own id, for deleting it. */
    id: Id | null;
};

/** What the list is showing, read from the address by app/Support/ProjectList.php. */
export type ProjectQuery = {
    view: string;
    search: string;
    status: ProjectStage[];
    area: string[];
    due_preset: string | null;
    due_from: string | null;
    due_to: string | null;
    sort: 'due' | 'name' | 'updated' | 'created';
    direction: 'asc' | 'desc';
    mode: 'list' | 'board';
    per_page: number;
    page: number;
};

export type ProjectsIndexProps = {
    query: ProjectQuery;
    /** The list view's page of rows. Null on the board. */
    projects: { data: ProjectRow[]; meta: XTableMeta } | null;
    /** Every matching project. Null on the list. */
    board: ProjectRow[] | null;
    views: ProjectView[];
    /** The search or filters differ from the open view, so they can be saved as a new one. */
    saveable: boolean;
    areas: string[];
    statuses: StatusOption[];
    /** The account has no projects at all. */
    empty: boolean;
    /** How many days a deleted project can be restored. */
    keepDays: number;
};

/** A line of a project's history. A comment carries its own id, and `mine` when the person reading wrote it. */
export type ProjectActivity = XActivity & {
    commentId?: Id;
    mine?: boolean;
    /** The sentence without the project's name, for the compact list on phones. */
    short?: string;
    /** The project, for links from the Activity page. */
    project?: { key: string; name: string; colour?: string };
};

export type ProjectShowProps = {
    tab: 'overview' | 'activity' | 'files';
    project: ProjectDetail;
    milestones: Milestone[];
    activity: {
        total: number;
        items: ProjectActivity[];
        /** On the Activity tab: how many lines show, and how many there are. */
        meta: ActivityMeta | null;
    };
    /** On the Activity tab: the segment, the order and the side cards. */
    history: ProjectHistory | null;
    /** The last thing that happened, for the summary strip. */
    lastUpdate: { text: string; who: string; at: string } | null;
    statuses: StatusOption[];
    /** Who the comment box lists after @. */
    mentionable: XMentionPerson[];
    files: {
        total: number;
        /** Every file's size, in bytes. */
        size: number;
        /** The latest few, for the Files card. */
        recent: XMediaFile[];
        /** The largest upload, in megabytes. */
        maxMb: number;
    };
};

export type ProjectEditProps = {
    project: ProjectDetail;
    statuses: StatusOption[];
    areas: string[];
    descriptionMax: number;
};

/** A deleted project, on the page that offers to restore it. */
export type ProjectGoneProps = {
    project: {
        key: string;
        name: string;
        colour: string;
        deletedBy: string | null;
        deletedOn: string | null;
        deletedAgo: string | null;
        daysLeft: number;
    };
    others: { key: string; name: string; colour: string }[];
};

/** What the New project dialog fetches when it opens. */
export type NextProject = {
    key: string;
    colour: string;
    areas: string[];
    statuses: StatusOption[];
};

/** The side menu's count beside Projects, and the pinned projects under it. Shared with every page. */
export type ProjectMenu = {
    projects: number;
    pinned: { key: string; name: string; colour: string }[];
};
