/** Where the components use an icon: the meaning they ask for, and the components that ask, as the icon map's comment says. */
export type IconUse = { key: string; where: string };

/**
 * Reads the icon map in lib/icons.ts, where each line is `key: Icon, // Components`.
 * The build runs this, so visitors never download the map's source.
 */
export function readIconUses(source: string): Record<string, IconUse[]> {
    const uses: Record<string, IconUse[]> = {};

    for (const [, key, icon, where] of source.matchAll(/^\s+(\w+): (\w+), \/\/ (.+)$/gm)) {
        // FileIcon and ImageIcon are File and Image, renamed so they do not hide the browser's own.
        const name = icon!.replace(/Icon$/, '');

        (uses[name] ??= []).push({ key: key!, where: where!.trim() });
    }

    return uses;
}
