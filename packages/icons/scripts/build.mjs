// Builds dist/: one module per icon so a project's build keeps only the icons it imports,
// type definitions, meta.json for the icons page, and plain SVG files.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';
import { groups } from '../src/drawings.mjs';
import { tags } from '../src/tags.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const dist = path('../dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(`${dist}/icons`, { recursive: true });
mkdirSync(`${dist}/svg`, { recursive: true });

/** Reads the small SVG markup the drawings use into [tag, attrs, children] nodes. */
function parse(markup = '') {
    const root = [];
    const stack = [root];

    for (const [, closing, tag, rest, selfClosing] of markup.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
        if (closing) {
            stack.pop();
            continue;
        }

        const attrs = Object.fromEntries([...rest.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
        const node = [tag, attrs];

        stack.at(-1).push(node);

        if (!selfClosing) {
            node.push([]);
            stack.push(node[2]);
        }
    }

    return root;
}

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const svgFile = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>\n`;

const create = transformSync(readFileSync(path('../src/create.ts'), 'utf8'), { loader: 'ts', format: 'esm', target: 'es2022' });

writeFileSync(`${dist}/create.js`, create.code);
writeFileSync(`${dist}/create.d.ts`, `import type { DefineComponent } from 'vue';

/** One SVG element: its tag, its attributes and, for a group, what is inside. */
export type IconNode = [tag: string, attrs: Record<string, string>, children?: IconNode[]];

export type IconProps = {
    /** Width and height. A class such as size-5 also works. */
    size?: number | string;
    strokeWidth?: number | string;
    /** The line colour. Without it the icon takes the text colour. */
    color?: string;
    /** Adds a soft fill behind the main shape. */
    duotone?: boolean;
    /** The fill colour for duotone. Without it the fill is the line colour. */
    toneColor?: string;
    /** How strong the duotone fill is, from 0 to 1. */
    toneOpacity?: number | string;
};

export type DunarcIcon = DefineComponent<IconProps> & { readonly dunarcIcon: string; readonly hasTone: boolean };

/** Turns a drawing into a Vue component. Every icon in the pack is made this way. */
export declare function createIcon(name: string, line: IconNode[], tone?: IconNode[]): DunarcIcon;

/** True for an icon from this pack, which knows the duotone prop. */
export declare function isDunarcIcon(component: unknown): component is DunarcIcon;
`);

const index = [`export { createIcon, isDunarcIcon } from './create.js';`];
const types = [`export { createIcon, isDunarcIcon } from './create.js';`, `export type { DunarcIcon, IconNode, IconProps } from './create.js';`, `import type { DunarcIcon } from './create.js';`, ''];
const meta = [];

for (const [group, set] of Object.entries(groups)) {
    for (const [name, { line, tone }] of Object.entries(set)) {
        const args = [JSON.stringify(name), JSON.stringify(parse(line)), ...(tone ? [JSON.stringify(parse(tone))] : [])].join(', ');

        writeFileSync(`${dist}/icons/${name}.js`, `import { createIcon } from '../create.js';\n\nexport default /* #__PURE__ */ createIcon(${args});\n`);
        // Each icon also has a name ending in Icon, for files where File or Image would hide the browser's own.
        index.push(`export { default as ${name}, default as ${name}Icon } from './icons/${name}.js';`);
        types.push(`export declare const ${name}: DunarcIcon;`, `export declare const ${name}Icon: DunarcIcon;`);
        writeFileSync(`${dist}/svg/${kebab(name)}.svg`, svgFile(line));

        if (tone) {
            writeFileSync(`${dist}/svg/${kebab(name)}-duotone.svg`, svgFile(`<g fill="currentColor" stroke="none" opacity="0.2">${tone}</g>${line}`));
        }

        meta.push({ name, file: kebab(name), group, tags: tags[name]?.split(' ') ?? [], line, ...(tone ? { tone } : {}) });
    }
}

writeFileSync(`${dist}/index.js`, `${index.join('\n')}\n`);
writeFileSync(`${dist}/index.d.ts`, `${types.join('\n')}\n`);
writeFileSync(`${dist}/meta.json`, `${JSON.stringify({ icons: meta }, null, 4)}\n`);

// esbuild indents with 2 spaces; the project uses 4.
execFileSync(process.execPath, [path('../../../scripts/indent-built.mjs'), `${dist}/create.js`], { stdio: 'inherit' });

console.log(`@dunarc/icons: ${meta.length} icons built`);
