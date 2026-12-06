import { shallowRef } from 'vue';

const flags = shallowRef<Record<string, string>>({});
let request: Promise<void> | undefined;

/** Flags are a separate download, fetched the first time one is shown. */
export function loadFlags(): void {
    request ??= import('country-flag-icons/string/3x2').then((module) => {
        flags.value = { ...module };
    });
}

export function flagSource(code: string): string | undefined {
    const svg = flags.value[code.toUpperCase()];

    return svg && `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
