import { reactive } from 'vue';

/** What a kit is for. */
export type KitInfo = {
    name: string;
    title: string;
    /** One or two sentences, for its card. */
    text: string;
    kind: string;
    stack: string[];
    /** What you can add when you make the app. */
    extras: string[];
    /** Its own page. A kit without one is still being made. */
    href?: string;
};

/** Every starter kit, in the order they are listed. A new kit goes here, with its page in routes.ts. */
export const kits: KitInfo[] = [
    {
        name: 'saas',
        title: 'SaaS app',
        text: 'Sign-in, projects, settings and a history of what changed. Add teams, payments and an owner admin.',
        kind: 'SaaS',
        stack: ['Laravel', 'Vue'],
        extras: ['Teams', 'Payments', 'Owner admin', 'Social sign-in'],
        href: '/starter-kits/saas',
    },
    {
        name: 'business',
        title: 'Business admin',
        text: 'Orders, customers and products, on the same shell as the SaaS app.',
        kind: 'Business',
        stack: ['Laravel', 'Vue'],
        extras: ['Teams', 'Owner admin'],
    },
];

export type Filter = 'kind' | 'extras' | 'stack';
export type Filters = Record<Filter, string[]>;

export const filterGroups: { key: Filter; title: string }[] = [
    { key: 'kind', title: 'Kind' },
    { key: 'extras', title: 'Can come with' },
    { key: 'stack', title: 'Built with' },
];

export const noFilters = (): Filters => reactive({ kind: [], extras: [], stack: [] });

const valuesOf = (kit: KitInfo, key: Filter): string[] => [kit[key]].flat();

/** Any kind that is ticked, and all of the extras and the stack that are. */
export function fits(kit: KitInfo, query: string, filters: Filters): boolean {
    const words = query.trim().toLowerCase().split(/\s+/);
    const text = [kit.title, kit.text, kit.kind, ...kit.stack, ...kit.extras].join(' ').toLowerCase();

    return words.every((word) => text.includes(word))
        && (filters.kind.length === 0 || filters.kind.includes(kit.kind))
        && filters.extras.every((extra) => kit.extras.includes(extra))
        && filters.stack.every((part) => kit.stack.includes(part));
}

/** The choices of one filter, each with how many kits it would leave. */
export function filterOptions(all: KitInfo[], key: Filter, query: string, filters: Filters): { value: string; count: number }[] {
    const values = [...new Set(all.flatMap((kit) => valuesOf(kit, key)))];

    return values.map((value) => {
        const others = key === 'kind' ? [] : filters[key].filter((item) => item !== value);

        return { value, count: all.filter((kit) => fits(kit, query, { ...filters, [key]: [...others, value] })).length };
    });
}
