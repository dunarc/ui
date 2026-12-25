import { usePage } from '@inertiajs/vue3';
import { reactive, watch } from 'vue';
import { useTheme } from '@/components/x/theme-toggle';
import { json } from '@/lib/json';
import { update } from '@/routes/settings/appearance';
import type { Appearance } from '@/types';

const DEFAULTS: Appearance = {
    theme: 'system',
    accent: null,
    motion: 'subtle',
    density: 'comfortable',
};

/** Shared, so the settings dialog, the account menu and ⌘K agree. */
const current = reactive<Appearance>({ ...DEFAULTS });
let loaded = false;

/** Dark text on a light accent and white on a dark one. app/Support/Accent.php does the same for the first paint. */
export function accentForeground(hex: string): string {
    const [red, green, blue] = [1, 3, 5].map((start) => {
        const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;

        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.36
        ? '#121211'
        : '#ffffff';
}

/** Puts motion, density and the accent on the page, as app.blade.php does before it shows. */
function paint(appearance: Appearance): void {
    const root = document.documentElement;
    const body = document.body;

    root.dataset.motion = appearance.motion;
    root.dataset.density = appearance.density;

    if (appearance.accent) {
        body.dataset.accent = '';
        body.style.setProperty('--chosen-accent', appearance.accent);
        body.style.setProperty(
            '--chosen-accent-foreground',
            accentForeground(appearance.accent),
        );
    } else {
        delete body.dataset.accent;
        body.style.removeProperty('--chosen-accent');
        body.style.removeProperty('--chosen-accent-foreground');
    }
}

/**
 * Settings › Appearance, saved on the account. A change shows at once and saves without leaving the page.
 * Use `set({ theme: 'dark' })` anywhere the theme changes, so the account remembers it.
 */
export function useAppearance(): {
    appearance: Readonly<Appearance>;
    set: (changes: Partial<Appearance>) => Promise<boolean>;
    preview: (changes: Partial<Appearance>) => void;
    reset: () => Promise<boolean>;
    isDefault: () => boolean;
} {
    const page = usePage();
    const { setPreference } = useTheme();

    if (!loaded) {
        loaded = true;

        watch(
            () => page.props.auth.user?.appearance,
            (saved) => Object.assign(current, saved ?? DEFAULTS),
            { immediate: true },
        );
    }

    async function set(changes: Partial<Appearance>): Promise<boolean> {
        Object.assign(current, changes);

        if (changes.theme) {
            setPreference(changes.theme);
        }

        paint(current);

        if (!page.props.auth.user) {
            return true;
        }

        const response = await json('patch', update().url, changes);

        return response.ok;
    }

    /** Shows a choice without saving it, such as a colour while it is dragged. */
    const preview = (changes: Partial<Appearance>) =>
        paint({
            ...current,
            ...changes,
        });

    const reset = () => set({ ...DEFAULTS });

    const isDefault = () =>
        (Object.keys(DEFAULTS) as (keyof Appearance)[]).every(
            (key) => current[key] === DEFAULTS[key],
        );

    return {
        appearance: current,
        set,
        preview,
        reset,
        isDefault,
    };
}
