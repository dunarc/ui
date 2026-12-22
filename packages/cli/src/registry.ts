import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type RegistryItem = {
    name: string;
    description: string;
    category: string;
    files: string[];
    dependencies: Record<string, string>;
    requires: string[];
    /** Added only to Laravel projects. Files are relative to the project root. */
    laravel?: { files: string[]; composer: Record<string, string> };
};

const bundled = fileURLToPath(new URL('./registry', import.meta.url));

/** Bundled beside the built CLI, or at the repo root when running from source. */
export const registryDir = existsSync(bundled)
    ? bundled
    : fileURLToPath(new URL('../../../registry', import.meta.url));

export function readRegistryFile(...path: string[]): string {
    return readFileSync(join(registryDir, ...path), 'utf8');
}

export function hasRegistryFile(path: string): boolean {
    return existsSync(join(registryDir, path));
}

/** Every file in a registry folder and its subfolders, as paths inside that folder. */
export function registryFiles(...path: string[]): string[] {
    const folder = join(registryDir, ...path);
    const entries = readdirSync(folder, { recursive: true, encoding: 'utf8' });

    return entries.filter((entry) => statSync(join(folder, entry)).isFile()).sort();
}

export const items: RegistryItem[] = (JSON.parse(readRegistryFile('registry.json')) as { items: RegistryItem[] }).items;

/** The requested items plus everything they need, dependencies first. */
export function resolveItems(names: string[]): RegistryItem[] {
    const resolved = new Map<string, RegistryItem>();

    function visit(name: string): void {
        if (resolved.has(name)) {
            return;
        }

        const item = items.find((candidate) => candidate.name === name);

        if (!item) {
            throw new Error(`There is no component called "${name}". Run the list command to see them all.`);
        }

        item.requires.forEach(visit);
        resolved.set(name, item);
    }

    names.forEach(visit);

    return [...resolved.values()];
}
