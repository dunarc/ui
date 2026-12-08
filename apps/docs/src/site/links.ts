export const SITE = 'https://ui.dunarc.com';

/** The address of a page's share image. */
export const sharePath = (page: string): string => `/share${page === '/' ? '/home' : page}.jpg`;

export const GITHUB = 'https://github.com/dunarc/ui';
export const NPM = 'https://www.npmjs.com/package/dunarc';
