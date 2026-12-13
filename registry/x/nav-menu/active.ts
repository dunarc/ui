import type { XNavGroup, XNavItem } from './types';

function path(address: string): string {
    return address.replace(/^[a-z]+:\/\/[^/]+/i, '').replace(/[?#].*$/, '').replace(/\/+$/, '') || '/';
}

/** The link for the current page. The closest match wins, so /settings is not active on /settings/team when both are listed. */
export function activeHref(groups: XNavGroup[], current: string): string | undefined {
    const page = path(current);
    const links = (items: XNavItem[]): string[] => items.flatMap((item) => [...(item.href && !item.external ? [item.href] : []), ...links(item.children ?? [])]);

    return links(groups.flatMap((group) => group.items))
        .filter((href) => path(href) === page || (path(href) !== '/' && page.startsWith(`${path(href)}/`)))
        .sort((left, right) => path(right).length - path(left).length)[0];
}
