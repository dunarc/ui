import base from '../../../../registry/css/base.css?raw';
import { themeRules, type ThemeOptions } from '../../../../packages/cli/src/theme';

/** The library's own colours and sizes, without the Tailwind settings after them. */
const tokens = base.slice(base.indexOf(':root:root'), base.indexOf('@theme'));

/** Menus that the preview opens are outside it, at the end of the page. The panel's own menus keep the site's look. */
const menus = 'body > [data-reka-popper-content-wrapper]:not(:has(.site-menu, .x-color-panel))';
const scope = `:is(.theme-scope.theme-scope, ${menus})`;

/** What `init` would write, for the preview alone. */
export function scopedTheme(options: ThemeOptions): string {
    return `${`${tokens}${themeRules(options)}`.replaceAll(':root:root', scope).replaceAll(':root.dark', `.dark ${scope}`)}\n${menus} { font-family: var(--font-family); color: var(--foreground); }`;
}
