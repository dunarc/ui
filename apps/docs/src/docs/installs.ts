/** The installation pages, in reading order. Apart from their text, so the menu stays small. */
export const installs = { laravel: 'Laravel', vite: 'Vite', nuxt: 'Nuxt', astro: 'Astro', manual: 'Manual' } as const;

export type Install = keyof typeof installs;

export const installNames = Object.keys(installs) as Install[];

export const installPath = (name: Install): string => `/docs/installation/${name}`;

export const installTitle = (name: Install): string => (name === 'manual' ? 'Manual installation' : `Install in ${installs[name]}`);
