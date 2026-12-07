import { bundledFonts, defaultTheme, densities, isHex, presets, type ThemeOptions } from '../../../../packages/cli/src/theme';

/** Where the sliders end. */
export const limits = { radius: [0, 28], height: [36, 60] } as const;
export const fonts = ['system', ...Object.keys(bundledFonts)];

/** How the editor opens. */
export const startTheme: ThemeOptions = { ...defaultTheme, primary: '#4f8cff', font: 'inter' };

/** Quotes keep the terminal from reading # as a comment, and --yes skips the questions about the rest. */
export function initCommand(theme: ThemeOptions): string {
    return [
        'npx dunarc init',
        theme.preset !== defaultTheme.preset && `--preset ${theme.preset}`,
        theme.primary && `--primary "${theme.primary}"`,
        `--radius ${theme.radius}`,
        `--height ${theme.height}`,
        theme.font !== defaultTheme.font && `--font ${theme.font}`,
        theme.density !== defaultTheme.density && `--density ${theme.density}`,
        '--yes',
    ]
        .filter(Boolean)
        .join(' ');
}

export function themeQuery({ primary, ...theme }: ThemeOptions): string {
    return new URLSearchParams({ ...theme, radius: String(theme.radius), height: String(theme.height), ...(primary ? { primary } : {}) }).toString();
}

/** Reads a shared link. Anything missing or wrong gets the library's own value. */
export function themeFromQuery(search: string): ThemeOptions | undefined {
    const query = new URLSearchParams(search);
    const one = <T extends string>(name: string, values: readonly T[], fallback: T) => values.find((value) => value === query.get(name)) ?? fallback;
    const pixels = (name: keyof typeof limits) => {
        const value = Number(query.get(name) || NaN);

        return Number.isInteger(value) && value >= limits[name][0] && value <= limits[name][1] ? value : defaultTheme[name];
    };
    const primary = query.get('primary') ?? '';

    return query.has('preset')
        ? {
              preset: one('preset', presets, defaultTheme.preset),
              primary: isHex(primary) ? primary : undefined,
              font: one('font', fonts, defaultTheme.font),
              radius: pixels('radius'),
              height: pixels('height'),
              density: one('density', Object.keys(densities) as (keyof typeof densities)[], defaultTheme.density),
          }
        : undefined;
}
