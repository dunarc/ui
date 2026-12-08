/** Each font is downloaded only when it is shown. */
const load: Record<string, () => Promise<unknown>> = {
    inter: () => import('@fontsource-variable/inter'),
    roboto: () => import('@fontsource-variable/roboto'),
    figtree: () => import('@fontsource-variable/figtree'),
    'dm-sans': () => import('@fontsource-variable/dm-sans'),
    manrope: () => import('@fontsource-variable/manrope'),
    outfit: () => import('@fontsource-variable/outfit'),
    'space-grotesk': () => import('@fontsource-variable/space-grotesk'),
    lora: () => import('@fontsource-variable/lora'),
    'playfair-display': () => import('@fontsource-variable/playfair-display'),
};

export function loadFont(name?: string): void {
    void load[name ?? '']?.();
}

export function loadAllFonts(): void {
    Object.keys(load).forEach(loadFont);
}
