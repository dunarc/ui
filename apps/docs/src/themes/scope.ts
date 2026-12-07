import base from '../../../../registry/css/base.css?raw';
import { themeRules, type ThemeOptions } from '../../../../packages/cli/src/theme';

/** The library's own colours and sizes, without the Tailwind settings after them. */
const tokens = base.slice(base.indexOf(':root:root'), base.indexOf('@theme'));

/** What `init` would write, applied only to elements with the class "theme-scope". */
export function scopedTheme(options: ThemeOptions): string {
    return `${tokens}${themeRules(options)}`.replaceAll(':root:root', '.theme-scope.theme-scope').replaceAll(':root.dark', '.dark .theme-scope');
}
