import type { XFilterOption } from '@/components/x/filter-chips';
import type { Id } from '@/types';
import type { ProjectActivity } from '@/types/projects';

/** The last seven days. `done` counts milestones on a project and projects on the Activity page. */
export type ActivityWeek = {
    comments: number;
    changes: number;
    files: number;
    done: number;
};

/** How many lines show, and how many there are with the filters on. */
export type ActivityMeta = { shown: number; total: number };

/** A line on the Activity page, which also names its project. */
export type WorkspaceActivity = ProjectActivity & {
    project: { key: string; name: string; colour?: string };
};

export type ActivityView = 'everything' | 'mentions' | 'mine';

export type ActivityPageProps = {
    view: ActivityView;
    items: WorkspaceActivity[];
    meta: ActivityMeta;
    views: Record<ActivityView, number>;
    filters: {
        type: string[];
        when: string | null;
        project: string[];
        person: Id[];
    };
    options: {
        types: XFilterOption[];
        periods: XFilterOption[];
        projects: XFilterOption[];
        people: XFilterOption[];
    };
    week: ActivityWeek;
    busiest: { key: string; name: string; colour: string; count: number }[];
};

/** The project Activity tab's segments, order and side cards. */
export type ProjectHistory = {
    type: 'all' | 'comments' | 'changes' | 'files';
    sort: 'newest' | 'oldest';
    counts: { all: number; comments: number; changes: number; files: number };
    week: ActivityWeek;
    people: {
        id: Id;
        name: string;
        avatar: string | null;
        count: number;
        you: boolean;
    }[];
};
