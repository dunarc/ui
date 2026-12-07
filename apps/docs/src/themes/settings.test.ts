import { expect, it } from 'vitest';
import { defaultTheme } from '../../../../packages/cli/src/theme';
import { initCommand, startTheme, themeFromQuery, themeQuery } from './settings';

it('writes a command that works when pasted', () => {
    expect(initCommand(startTheme)).toBe('npx dunarc init --primary "#4f8cff" --radius 16 --height 48 --font inter --yes');
    expect(initCommand({ ...defaultTheme, preset: 'gold', density: 'compact', radius: 0 })).toBe('npx dunarc init --preset gold --radius 0 --height 48 --density compact --yes');
});

it('opens a shared link with the same theme', () => {
    const theme = { ...startTheme, preset: 'red' as const, radius: 0, height: 40, density: 'compact' as const };

    expect(themeFromQuery(themeQuery(theme))).toEqual(theme);
    expect(themeFromQuery('')).toBeUndefined();
});

it('ignores wrong values in a link', () => {
    expect(themeFromQuery('preset=x&primary=red;}body{display:none&font=evil&radius=999&height=&density=1')).toEqual({ ...defaultTheme, primary: undefined });
});
