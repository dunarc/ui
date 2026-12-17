/**
 * What Settings › Shortcuts lists. `mod` is ⌘ on Apple devices and Ctrl elsewhere.
 * The keys themselves live in useAppShortcuts.ts, XCommandPalette (⌘K) and XSaveBar (⌘S).
 */
export type Shortcut = {
    label: string;
    keys: string[];
    /** Pressed one after the other, such as G then O. */
    sequence?: boolean;
};

export const shortcutGroups: { group: string; items: Shortcut[] }[] = [
    {
        group: 'General',
        items: [
            { label: 'Search and jump', keys: ['mod', 'K'] },
            { label: 'Open settings', keys: ['mod', ','] },
            { label: 'Show shortcuts', keys: ['?'] },
            { label: 'Switch theme', keys: ['mod', '⇧', 'L'] },
        ],
    },
    {
        group: 'Go to',
        items: [{ label: 'Overview', keys: ['G', 'O'], sequence: true }],
    },
    {
        group: 'Forms',
        items: [
            { label: 'Save', keys: ['mod', 'S'] },
            { label: 'Close a dialog', keys: ['Esc'] },
            { label: 'Next field', keys: ['Tab'] },
        ],
    },
];
