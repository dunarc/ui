import { onMounted, readonly, ref, type Ref } from 'vue';

export const packageManagers = ['npm', 'pnpm', 'yarn', 'bun'] as const;
export type XPackageManager = (typeof packageManagers)[number];

const KEY = 'package-manager';

/** Shared, so choosing pnpm once changes every command on the page. */
const manager = ref<XPackageManager>('npm');

function setManager(next: XPackageManager): void {
    manager.value = next;
    localStorage.setItem(KEY, next);
}

export function usePackageManager(): { manager: Readonly<Ref<XPackageManager>>; setManager: (next: XPackageManager) => void } {
    onMounted(() => {
        manager.value = packageManagers.find((name) => name === localStorage.getItem(KEY)) ?? manager.value;
    });

    return { manager: readonly(manager), setManager };
}

const runners = { pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx' };

function convertLine(line: string, to: Exclude<XPackageManager, 'npm'>): string | undefined {
    const [, prompt = '', command = ''] = /^(\$ )?(.*)$/.exec(line)!;

    if (!/^(npm|npx)\b/.test(command)) {
        return line;
    }

    // Chained commands, global installs and passed-on flags differ too much between package managers.
    if (/[&|;\\]| -- |\s(-g|--global)\b/.test(command)) {
        return undefined;
    }

    const [, run] = /^npx ([^-].*)$/.exec(command) ?? [];
    const [, script] = /^npm run (.+)$/.exec(command) ?? [];
    const [, packages] = /^npm (?:install|i|add)\b ?(.*)$/.exec(command) ?? [];

    if (run) {
        return `${prompt}${runners[to]} ${run}`;
    }

    if (script) {
        return `${prompt}${to} run ${script}`;
    }

    if (packages === undefined) {
        return undefined;
    }

    return `${prompt}${to} ${packages ? `add ${packages.replace(/(^|\s)(--save-dev|-D)\b/, to === 'bun' ? '$1-d' : '$1-D')}` : 'install'}`;
}

/** The same npm commands for another package manager, or undefined when they cannot be translated safely. */
export function convertCommand(code: string, to: XPackageManager): string | undefined {
    if (!/^(\$ )?(npm|npx)\b/m.test(code)) {
        return undefined;
    }

    const lines = code.split('\n').map((line) => (to === 'npm' ? line : convertLine(line, to)));

    return lines.includes(undefined) ? undefined : lines.join('\n');
}
