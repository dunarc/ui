import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';
import registry from '../../registry/registry.json' with { type: 'json' };
import type { ViteSSGOptions } from 'vite-ssg';
import { installNames, installPath, installTitle } from './src/docs/installs.ts';
import { kitDocPages } from './src/kits/docs.ts';
import { kits } from './src/kits/kits.ts';
import { createCommand, frameworks, intro, manualAbout, startMarkdown } from './src/docs/start.ts';
import { toMarkdown } from './src/guide/markdown.ts';
import { groups as iconGroups, iconHref, icons, nameWords } from './src/icons/data.ts';
import { readIconUses } from './src/icons/uses.ts';
import { parseGuide } from './src/guide/parse.ts';
import { legalPages } from './src/legal/legal.ts';
import { components } from './src/site/catalog.ts';
import { kitLlms, kitLlmsPath, kitsWithDocs, llms, robots, sitemap } from './src/site/crawlers.ts';
import { sharePath } from './src/site/links.ts';
import { shareImage, type Share } from './src/site/shareImage.ts';
import { titleOf } from './src/site/title.ts';

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));
const library = path('../../registry/x');
// Core items, such as the Lucide icon map, have no component page.
const coreFolders = new Set(registry.items.filter((item) => item.category === 'Core').flatMap((item) => item.files.map((file) => file.split('/')[0])));
const folders = readdirSync(library, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !coreFolders.has(entry.name)).map((entry) => entry.name);
/** The file of each guide page. The patterns page lives with the AI files, as the MCP server reads it too. */
const guideFiles = new Map([
    ...readdirSync(path('./src/docs/pages')).map((file): [string, string] => [`/docs/${file.replace('.md', '')}`, path(`./src/docs/pages/${file}`)]),
    ['/docs/patterns', path('../../registry/ai/patterns.md')],
    ...kitDocPages.map(({ href, file }): [string, string] => [href, path(`./src/kits/${file}`)]),
]);
const docs = [...guideFiles.keys()];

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

/** `virtual:icon-uses`: which components use each icon, read from the icon map while building. */
const iconUses: Plugin = {
    name: 'icon-uses',
    resolveId: (id) => (id === 'virtual:icon-uses' ? '\0virtual:icon-uses' : undefined),
    load(id) {
        if (id !== '\0virtual:icon-uses') {
            return undefined;
        }

        const file = `${library}/lib/icons.ts`;
        this.addWatchFile(file);

        return `export default ${JSON.stringify(readIconUses(readFileSync(file, 'utf8')))}`;
    },
};

const guideOf = (page: string) => parseGuide(readFileSync(guideFiles.get(page)!, 'utf8'), { links });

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

const iconPages = ['/icons', '/icons/all', ...iconGroups.map((group) => group.href), ...icons.map(iconHref)];
const pages = ['/', '/components', ...folders.map((folder) => `/components/${folder}`), '/docs', ...installNames.map(installPath), ...docs, '/create', '/starter-kits', ...kits.flatMap(({ href }) => href ?? []), '/pricing', ...legalPages.map(({ href }) => href), ...iconPages];

const kitCommand = (kit: string) => `npx dunarc create my-app --kit ${kit}`;
const commands: Record<string, string> = {
    '/docs/forms': 'npx dunarc add form',
    '/docs/icons': 'npm install @dunarc/icons',
    '/docs/updating': 'npx dunarc update',
    ...Object.fromEntries(kitDocPages.map(({ kit, href }) => [href, kitCommand(kit)])),
};

/** What the share image of each page says. */
const shares: Record<string, () => Share> = {
    '/': () => ({ title: 'Vue components you own.', text: 'Free components for Vue and Laravel.', command: 'npx dunarc init' }),
    '/components': () => ({ title: 'All components', text: 'Free components. Add only what a project needs.', command: 'npx dunarc add button' }),
    '/create': () => ({ title: 'Create', text: 'Design your own component library, then start a project with one command.', command: createCommand() }),
    '/starter-kits': () => ({ title: 'Starter kits', text: 'Whole apps in Laravel and Vue. Pick one, choose what it needs, and run one command.', command: kitCommand('saas') }),
    ...Object.fromEntries(kits.flatMap(({ name, title, text, href }) => (href ? [[href, () => ({ title, text, command: kitCommand(name) })]] : []))),
    '/pricing': () => ({ title: 'Pricing', text: 'The library is free. DunarcUI Pro is in development.', command: 'npx dunarc init' }),
    ...Object.fromEntries(legalPages.map(({ title, href }) => [href, () => ({ title, text: 'For the website, the free library and DunarcUI Pro.', command: 'npx dunarc init' })])),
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
    '/icons': () => ({ title: 'Icons that fit right in.', text: `${icons.length} free icons for Vue, in line and duotone.`, command: 'npm install @dunarc/icons' }),
    '/icons/all': () => ({ title: 'All icons', text: `Search ${icons.length} free icons, then copy the import or the SVG.`, command: 'npm install @dunarc/icons' }),
    ...Object.fromEntries(iconGroups.map((group) => [group.href, () => ({ title: `${group.title} icons`, text: `${group.icons.length} free icons for Vue, in line and duotone.`, command: 'npm install @dunarc/icons' })])),
    ...Object.fromEntries(icons.map((icon) => [iconHref(icon), () => ({ title: `${icon.name} icon`, text: `The ${nameWords(icon.name)} icon, free in line and duotone.`, command: `import { ${icon.name} } from '@dunarc/icons'` })])),
};

/** The first paragraph of a page says what it is about. */
const about = (href: string) => markdown[`${href}.md`]!().split('\n\n')[1]!;

const files: Record<string, () => string | Promise<Buffer>> = {
    ...markdown,
    '/robots.txt': robots,
    '/sitemap.xml': () => sitemap(pages),
    '/llms.txt': () => llms(about),
    ...Object.fromEntries(kitsWithDocs.map(({ name }) => [kitLlmsPath(name), () => kitLlms(name, about)])),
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

/**
 * Cloudflare Web Analytics, before the end of the body. It only takes visits to ui.dunarc.com, and gives errors in the
 * console anywhere else, so only the build that Cloudflare Pages makes of the main branch has it.
 */
const analytics: Plugin = {
    name: 'analytics',
    transformIndexHtml: () =>
        process.env.CF_PAGES_BRANCH === 'main'
            ? [
                {
                    tag: 'script',
                    attrs: { type: 'module', src: 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': '{"token": "27c1c75bffff46ac85be77f7c289ee5f"}' },
                    injectTo: 'body',
                },
            ]
            : [],
};

/** One flat file per page, so the host serves /components and not /components.html. */
const ssgOptions: ViteSSGOptions = {
    dirStyle: 'flat',
    includedRoutes: () => [...pages, '/404'],
    // These parts of a page wait until they are on screen, so their scripts must not be fetched early.
    onPageRendered: (_, html) => html.replace(/<link rel="modulepreload"[^>]*\/(?:Bento|Home|Tiles)\w+-[^>]*>/g, ''),
};

export default defineConfig({
    plugins: [guides, iconUses, extraFiles, analytics, vue(), tailwindcss()],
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
