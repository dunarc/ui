import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';
import type { ViteSSGOptions } from 'vite-ssg';
import { installNames, installPath } from './src/docs/installs';
import { startMarkdown } from './src/docs/start';
import { toMarkdown } from './src/guide/markdown';
import { parseGuide } from './src/guide/parse';
import { titleOf } from './src/site/title';

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));
const library = path('../../registry/x');
const folders = readdirSync(library, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== 'lib').map((entry) => entry.name);
const docs = readdirSync(path('./src/docs/pages')).map((file) => `/docs/${file.replace('.md', '')}`);

/** The page of each component, by the names its folder exports. */
const links = Object.fromEntries(
    folders.flatMap((folder) => [...readFileSync(`${library}/${folder}/index.ts`, 'utf8').matchAll(/default as (X\w+)|\b(useX\w+)(?=[ ,])/g)].map((match) => [match[1] ?? match[2]!, `/components/${folder}`])),
);

/** Turns `file.md?guide` into data while building, so visitors never download a Markdown parser. */
const guides: Plugin = {
    name: 'guides',
    load(id) {
        if (!id.endsWith('.md?guide')) {
            return undefined;
        }

        const file = id.replace('?guide', '');
        this.addWatchFile(file);

        return `export default ${JSON.stringify(parseGuide(readFileSync(file, 'utf8'), { component: file.startsWith(library), links }))}`;
    },
};

/** Every docs and component page as Markdown, by its address. */
const markdown: Record<string, () => string> = {
    '/docs.md': () => startMarkdown(),
    ...Object.fromEntries(installNames.map((name) => [`${installPath(name)}.md`, () => startMarkdown(name)])),
    ...Object.fromEntries(
        docs.map((page) => [
            `${page}.md`,
            () => {
                const guide = parseGuide(readFileSync(path(`./src${page.replace('/docs/', '/docs/pages/')}.md`), 'utf8'), { links });

                return toMarkdown({ title: guide.title, guide });
            },
        ]),
    ),
    ...Object.fromEntries(folders.map((name) => [`/components/${name}.md`, () => toMarkdown({ title: titleOf(name), name, guide: parseGuide(readFileSync(`${library}/${name}/${name}.md`, 'utf8'), { component: true, links }) })])),
};

let server = false;

/** Adds the Markdown pages: made on request while developing, and written as files by the build. */
const markdownPages: Plugin = {
    name: 'markdown-pages',
    configResolved(config) {
        server = Boolean(config.build.ssr);
    },
    configureServer({ middlewares }) {
        middlewares.use((request, response, next) => {
            const write = markdown[request.url?.split('?')[0] ?? ''];

            if (!write) {
                return next();
            }

            response.setHeader('Content-Type', 'text/markdown; charset=utf-8');
            response.end(write());
        });
    },
    generateBundle() {
        if (!server) {
            Object.entries(markdown).forEach(([file, write]) => this.emitFile({ type: 'asset', fileName: file.slice(1), source: write() }));
        }
    },
};

/** One flat file per page, so the host serves /components and not /components.html. */
const ssgOptions: ViteSSGOptions = {
    dirStyle: 'flat',
    includedRoutes: () => ['/', '/components', ...folders.map((folder) => `/components/${folder}`), '/docs', ...installNames.map(installPath), ...docs, '/create', '/404'],
    // These parts of a page wait until they are on screen, so their scripts must not be fetched early.
    onPageRendered: (_, html) => html.replace(/<link rel="modulepreload"[^>]*\/(?:Bento|Home|Tiles)\w+-[^>]*>/g, ''),
};

export default defineConfig({
    plugins: [guides, markdownPages, vue(), tailwindcss()],
    resolve: {
        alias: [
            // The site is a project that uses the library, so it has its own settings file.
            { find: '@/components/x/config', replacement: path('./src/config.ts') },
            { find: '@/components/x', replacement: library },
        ],
    },
    ssr: { noExternal: ['reka-ui', 'vaul-vue'] },
    ...{ ssgOptions },
});
