import { Blocks, Globe, Rocket } from '@dunarc/icons';
import type { MenuGroup } from '../site/catalog.ts';

/** The address of a page in a kit's docs. The first page has no name of its own. */
const docsPath = (kit: string, page = ''): string => `/starter-kits/${kit}/docs${page && `/${page}`}`;

/** The docs of each kit, by its name. A page's Markdown is docs/<kit>/<page>.md, and index.md is the first one. */
export const kitDocs: Record<string, MenuGroup[]> = {
    saas: [
        {
            title: 'Start',
            icon: Rocket,
            pages: [
                { title: 'Create an app', href: docsPath('saas') },
                { title: 'Projects', href: docsPath('saas', 'projects') },
                { title: 'Sign-in', href: docsPath('saas', 'sign-in') },
            ],
        },
        {
            title: 'Features you choose',
            icon: Blocks,
            pages: [
                { title: 'Teams', href: docsPath('saas', 'teams') },
                { title: 'Payments', href: docsPath('saas', 'payments') },
                { title: 'Webhooks', href: docsPath('saas', 'webhooks') },
                { title: 'Owner admin', href: docsPath('saas', 'admin') },
            ],
        },
        { title: 'Launch', icon: Globe, pages: [{ title: 'Go live', href: docsPath('saas', 'deploy') }] },
    ],
};

/** Every page of every kit's docs, with the Markdown file it comes from, seen from this folder. */
export const kitDocPages = Object.entries(kitDocs).flatMap(([kit, groups]) =>
    groups.flatMap(({ pages }) => pages.map(({ title, href }) => ({ kit, title, href, file: `docs/${kit}/${href.slice(docsPath(kit).length + 1) || 'index'}.md` }))),
);
