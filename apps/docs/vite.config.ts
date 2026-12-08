import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';
import type { ViteSSGOptions } from 'vite-ssg';
import { installNames, installPath, installTitle } from './src/docs/installs';
import { createCommand, frameworks, intro, manualAbout, startMarkdown } from './src/docs/start';
import { toMarkdown } from './src/guide/markdown';
import { parseGuide } from './src/guide/parse';
import { components } from './src/site/catalog';
import { llms, robots, sitemap } from './src/site/crawlers';
import { sharePath } from './src/site/links';
import { shareImage, type Share } from './src/site/shareImage';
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

const guideOf = (page: string) => parseGuide(readFileSync(path(`./src${page.replace('/docs/', '/docs/pages/')}.md`), 'utf8'), { links });

/** Every docs and component page as Markdown, by its address. */
const markdown: Record<string, () => string> = {
    '/docs.md': () => startMarkdown(),
    ...Object.fromEntries(installNames.map((name) => [`${installPath(name)}.md`, () => startMarkdown(name)])),
    ...Object.fromEntries(
        docs.map((page) => [
            `${page}.md`,
            () => {
                const guide = guideOf(page);

                return toMarkdown({ title: guide.title, guide });
            },
        ]),
    ),
    ...Object.fromEntries(folders.map((name) => [`/components/${name}.md`, () => toMarkdown({ title: titleOf(name), name, guide: parseGuide(readFileSync(`${library}/${name}/${name}.md`, 'utf8'), { component: true, links }) })])),
};

const pages = ['/', '/components', ...folders.map((folder) => `/components/${folder}`), '/docs', ...installNames.map(installPath), ...docs, '/create'];

const commands: Record<string, string> = { '/docs/forms': 'npx dunarc add form', '/docs/updating': 'npx dunarc update' };

/** What the share image of each page says. */
const shares: Record<string, () => Share> = {
    '/': () => ({ title: 'Vue components you own.', text: `${components.length} free components for Vue and Laravel.`, command: 'npx dunarc init' }),
    '/components': () => ({ title: 'All components', text: `${components.length} free components. Add only what a project needs.`, command: 'npx dunarc add button' }),
    '/create': () => ({ title: 'Create', text: 'Design your own component library, then start a project with one command.', command: createCommand() }),
    '/docs': () => ({ title: 'Get started', text: intro, command: 'npx dunarc init' }),
    ...Object.fromEntries(
        installNames.map((name) => [installPath(name), () => ({ title: installTitle(name), text: name === 'manual' ? manualAbout : frameworks[name].about, command: name === 'manual' ? 'npx dunarc add button' : createCommand(name) })]),
    ),
    ...Object.fromEntries(
        docs.map((page) => [
            page,
            () => {
                const { title, description } = guideOf(page);

                return { title, text: description.split(/(?<=\.) /)[0]!, command: commands[page] ?? 'npx dunarc init' };
            },
        ]),
    ),
    ...Object.fromEntries(components.map(({ name, title, description, href }) => [href, () => ({ title, text: description, command: `npx dunarc add ${name}` })])),
};

const files: Record<string, () => string | Promise<Buffer>> = {
    ...markdown,
    '/robots.txt': robots,
    '/sitemap.xml': () => sitemap(pages),
    // The first paragraph of a page says what it is about.
    '/llms.txt': () => llms((href) => markdown[`${href}.md`]!().split('\n\n')[1]!),
    ...Object.fromEntries(pages.map((page) => [sharePath(page), () => shareImage(shares[page]!())])),
};
const types: Record<string, string> = { md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8', jpg: 'image/jpeg' };

let server = false;

/** Adds these files: made on request while developing, and written by the build. */
const extraFiles: Plugin = {
    name: 'extra-files',
    configResolved(config) {
        server = Boolean(config.build.ssr);
    },
    configureServer({ middlewares }) {
        middlewares.use(async (request, response, next) => {
            const file = request.url?.split('?')[0] ?? '';
            const write = files[file];

            if (!write) {
                return next();
            }

            response.setHeader('Content-Type', types[file.split('.').pop()!]!);
            response.end(await write());
        });
    },
    async generateBundle() {
        if (!server) {
            await Promise.all(Object.entries(files).map(async ([file, write]) => this.emitFile({ type: 'asset', fileName: file.slice(1), source: await write() })));
        }
    },
};

/** One flat file per page, so the host serves /components and not /components.html. */
const ssgOptions: ViteSSGOptions = {
    dirStyle: 'flat',
    includedRoutes: () => [...pages, '/404'],
    // These parts of a page wait until they are on screen, so their scripts must not be fetched early.
    onPageRendered: (_, html) => html.replace(/<link rel="modulepreload"[^>]*\/(?:Bento|Home|Tiles)\w+-[^>]*>/g, ''),
};

export default defineConfig({
    plugins: [guides, extraFiles, vue(), tailwindcss()],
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
