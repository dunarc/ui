import { dirname, join } from 'node:path';
import { read } from './project';

export type Icon = { name: string; group: string; tags: string[] };

/** The icon list of the version this project has installed. Undefined when the pack is not installed. */
export function installedIcons(cwd: string): Icon[] | undefined {
    // Monorepos often keep packages a few folders up.
    for (let folder = cwd; ; folder = dirname(folder)) {
        const content = read(folder, join('node_modules', '@dunarc', 'icons', 'dist', 'meta.json'));

        if (content !== undefined) {
            return (JSON.parse(content) as { icons: Icon[] }).icons;
        }

        if (dirname(folder) === folder) {
            return undefined;
        }
    }
}

/** "ArrowUpRight" is found by "arrow", "up" and "right". */
const words = (text: string): string[] => text.replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase().match(/[a-z\d]+/g) ?? [];

/** Best matches first. A whole name or tag counts for more than the start of one. */
export function searchIcons(icons: Icon[], query: string, limit: number): Icon[] {
    const wanted = words(query).filter((word) => !['a', 'an', 'the', 'icon', 'for', 'of'].includes(word));
    const whole = wanted.join('');

    return icons
        .map((icon) => {
            const name = words(icon.name);
            const tags = icon.tags.flatMap(words);
            const group = words(icon.group);
            let score = icon.name.toLowerCase() === whole ? 100 : 0;

            for (const word of wanted) {
                // The start of a word counts too, such as "notif" or "mails", but not one or two letters.
                const starts = (each: string) => word.length > 2 && each.length > 2 && (each.startsWith(word) || word.startsWith(each));

                score += name.includes(word) ? 10 : tags.includes(word) ? 8 : name.some(starts) ? 4 : tags.some(starts) ? 3 : group.includes(word) ? 1 : 0;
            }

            return { icon, score, length: name.length };
        })
        .filter(({ score }) => score > 0)
        // Among equals, the plainer name is the usual choice: Bell before BellOff.
        .sort((a, b) => b.score - a.score || a.length - b.length)
        .slice(0, limit)
        .map(({ icon }) => icon);
}
