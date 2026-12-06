export type XExistingFile = { id: string | number; name: string };
export type XFileRejection = { file: File; reason: 'type' | 'size' };

/** Identifies a picked file. Use it as the key for upload progress. */
export function filePickerKey(file: File): string {
    return `${file.name}:${file.size}:${file.lastModified}`;
}

export function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`;
}

/** The browser ignores `accept` for dropped files, so it is checked here too. */
export function matchesAccept(file: File, accept: string | undefined): boolean {
    const rules = (accept ?? '').toLowerCase().split(',').map((rule) => rule.trim()).filter(Boolean);
    const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()];

    return (
        rules.length === 0 ||
        rules.some((rule) => {
            if (rule.startsWith('.')) {
                return name.endsWith(rule);
            }

            return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule;
        })
    );
}

export function addFiles(current: File[], incoming: File[], multiple: boolean): File[] {
    if (!multiple) {
        return incoming.slice(0, 1);
    }

    return [...new Map([...current, ...incoming].map((file) => [filePickerKey(file), file])).values()];
}
