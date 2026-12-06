/** True for pages of this app, including the full addresses Laravel's route() returns. */
export function isInternal(href: string): boolean {
    if (/^[a-z][a-z\d+.-]*:|^\/\//i.test(href)) {
        return typeof window !== 'undefined' && `${href}/`.startsWith(`${window.location.origin}/`);
    }

    return !href.startsWith('#');
}
