import meta from '@dunarc/icons/meta.json' with { type: 'json' };
import { reactive } from 'vue';

export type IconInfo = { name: string; file: string; group: string; tags: string[]; line: string; tone?: string };

export const icons: IconInfo[] = meta.icons;

/** A count written the way the site writes numbers, with a comma from 1,000. */
export const formatCount = (n: number) => n.toLocaleString('en-GB');

/** Shorter names for the menu, where the full one does not fit. */
const labels: Record<string, string> = { 'Arrows and chevrons': 'Arrows' };
/** The icon that stands for each group. */
const groupIcons: Record<string, string> = {
    'Arrows and chevrons': 'ArrowUpRight',
    Actions: 'Pencil',
    Status: 'CircleCheck',
    'Files and folders': 'Folder',
    Media: 'Play',
    'Devices and hardware': 'Laptop',
    'Development and cloud': 'Code',
    People: 'Users',
    Communication: 'Mail',
    'Home and buildings': 'Building',
    'Maps and travel': 'MapPin',
    Transport: 'Truck',
    'Time and calendar': 'Clock',
    'Money and shopping': 'Wallet',
    'Charts and data': 'ChartBar',
    Layout: 'LayoutDashboard',
    Security: 'Shield',
    Health: 'Heart',
    'Education and science': 'GraduationCap',
    'Shapes and maths': 'Square',
    Weather: 'Sun',
    'Farm and nature': 'Sprout',
    'Food and drink': 'Coffee',
    'Sports and games': 'Trophy',
    'Text and editor': 'Type',
    AI: 'Sparkles',
};

export const byName = new Map(icons.map((icon) => [icon.name, icon]));
export const byFile = new Map(icons.map((icon) => [icon.file, icon]));

/** Looks up an icon that is surely in the pack, such as one a page draws by name. */
export const icon = (name: string): IconInfo => byName.get(name)!;

export const groups = [...new Set(icons.map((item) => item.group))].map((title) => {
    const label = labels[title] ?? title;
    const slug = label.toLowerCase().replaceAll(' ', '-');

    return { title, label, slug, href: `/icons/all/${slug}`, icon: icon(groupIcons[title]!), icons: icons.filter((item) => item.group === title) };
});

export type IconGroup = (typeof groups)[number];

export const groupOf = (item: IconInfo): IconGroup => groups.find((group) => group.title === item.group)!;

export const iconHref = (item: IconInfo): string => `/icons/${item.file}`;

/** ArrowUpRight becomes "arrow up right". */
export const nameWords = (name: string): string => name.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase();

/** True when the icon's name, or a word people use for it, starts with what was typed. */
export function matches(item: IconInfo, query: string): boolean {
    const typed = query.trim().toLowerCase();

    if (!typed) {
        return true;
    }

    const words = [...nameWords(item.name).split(' '), ...item.tags];

    return item.name.toLowerCase().includes(typed.replaceAll(' ', '')) || typed.split(/\s+/).every((part) => words.some((word) => word.startsWith(part)));
}

/** Icons that share words with this one, nearest first, then its neighbours in the group. */
export function relatedTo(item: IconInfo, count: number): IconInfo[] {
    const own = new Set([...nameWords(item.name).split(' '), ...item.tags]);
    const score = (other: IconInfo) => [...nameWords(other.name).split(' '), ...other.tags].filter((word) => own.has(word)).length + (other.group === item.group ? 0.5 : 0);

    return icons
        .filter((other) => other !== item)
        .map((other, index) => ({ other, index, points: score(other) }))
        .sort((a, b) => b.points - a.points || a.index - b.index)
        .slice(0, count)
        .map(({ other }) => other);
}

export type Look = { duotone: boolean; size: number; stroke: number; color: string };

export const swatches = [
    { label: 'Text colour', value: '' },
    { label: 'Red', value: '#e5322d' },
    { label: 'Gold', value: '#c99a2e' },
    { label: 'Blue', value: '#3e7bfa' },
];

/** The style chosen on the icon pages. Kept while moving between them. */
export const look = reactive<Look>({ duotone: false, size: 24, stroke: 1.5, color: '' });

/** The props that differ from an icon's defaults. */
function propsOf(item: IconInfo, { duotone, size, stroke, color }: Look): string[] {
    return [duotone && item.tone ? 'duotone' : '', size === 24 ? '' : `:size="${size}"`, stroke === 1.5 ? '' : `:stroke-width="${stroke}"`, color ? `color="${color}"` : ''].filter(Boolean);
}

export const importLine = (item: IconInfo): string => `import { ${item.name} } from '@dunarc/icons';`;

/** The icon's tag with the chosen props, such as <Bell duotone />. */
export function tagCode(item: IconInfo, style: Look): string {
    const props = propsOf(item, style);

    return props.length > 2 ? `<${item.name}\n    ${props.join('\n    ')}\n/>` : `<${item.name}${props.map((prop) => ` ${prop}`).join('')} />`;
}

export const vueCode = (item: IconInfo, style: Look): string => `${importLine(item)}\n\n${tagCode(item, style)}`;

export function svgCode(item: IconInfo, { duotone, size, stroke, color }: Look): string {
    const paint = color || 'currentColor';
    const tone = duotone && item.tone ? `<g fill="${paint}" stroke="none" opacity="${color ? 0.35 : 0.2}">${item.tone}</g>` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${paint}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${tone}${item.line}</svg>`;
}

/** The file name a download gets, such as bell-duotone.svg. */
export const svgFileName = (item: IconInfo, style: Look): string => `${item.file}${style.duotone && item.tone ? '-duotone' : ''}.svg`;

export function downloadSvg(item: IconInfo, style: Look): void {
    const link = document.createElement('a');

    link.href = URL.createObjectURL(new Blob([svgCode(item, style)], { type: 'image/svg+xml' }));
    link.download = svgFileName(item, style);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
