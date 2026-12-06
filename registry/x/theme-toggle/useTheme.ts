import { onMounted, readonly, ref, type Ref } from 'vue';

export type XThemePreference = 'light' | 'dark' | 'system';

/** The same storage and cookie names as Laravel's starter kits, so the server can set the mode before the page shows. */
const KEY = 'appearance';

/** Shared, so every toggle on the page agrees. Null until the saved choice is read. */
const preference = ref<XThemePreference | null>(null);

function apply(): void {
    const dark = preference.value === 'dark' || (preference.value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    document.documentElement.classList.toggle('dark', dark);
}

function load(): void {
    if (preference.value) {
        return;
    }

    const saved = localStorage.getItem(KEY);

    preference.value = saved === 'light' || saved === 'dark' ? saved : 'system';
    apply();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', apply);
}

function setPreference(next: XThemePreference): void {
    preference.value = next;
    localStorage.setItem(KEY, next);
    document.cookie = `${KEY}=${next};path=/;max-age=31536000;SameSite=Lax`;
    apply();
}

export function useTheme(): { preference: Readonly<Ref<XThemePreference | null>>; setPreference: (next: XThemePreference) => void } {
    onMounted(load);

    return { preference: readonly(preference), setPreference };
}
