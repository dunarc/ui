import { defineComponent, h, type Component } from 'vue';
import { useRoute, type RouteRecordRaw } from 'vue-router';
import DocsLayout from './docs/DocsLayout.vue';
import { installNames, installPath } from './docs/installs';
import type { Guide } from './guide/types';
import HomePage from './home/HomePage.vue';
import { kitDocPages, kitDocs } from './kits/docs';
import { kits } from './kits/kits';
import { legalPages } from './legal/legal';
import { components } from './site/catalog';

const guides = import.meta.glob<Guide>('../../../registry/x/*/*.md', { query: '?guide', import: 'default' });
/** The guide pages, and the patterns page, which the MCP server also reads, so it lives with the AI files. */
const pages = {
    ...import.meta.glob<Guide>('./docs/pages/*.md', { query: '?guide', import: 'default' }),
    ...import.meta.glob<Guide>('../../../registry/ai/patterns.md', { query: '?guide', import: 'default' }),
};
const kitPages = import.meta.glob<Guide>('./kits/docs/*/*.md', { query: '?guide', import: 'default' });
const policies = import.meta.glob<Guide>('./legal/pages/*.md', { query: '?guide', import: 'default' });
const demos = import.meta.glob<Component>('./components/demos/*.vue', { import: 'default' });
const sources = import.meta.glob<string>('./components/demos/*.vue', { query: '?raw', import: 'default' });

const examples = import.meta.glob<Component>('./components/examples/*/*.vue', { import: 'default' });

/** A component's live examples. Each file is named after a heading in the guide. */
async function examplesOf(name: string): Promise<Record<string, Component>> {
    const folder = `./components/examples/${name}/`;
    const files = Object.entries(examples).filter(([file]) => file.startsWith(folder));

    return Object.fromEntries(await Promise.all(files.map(async ([file, load]) => [file.slice(folder.length, -'.vue'.length), await load()] as const)));
}

/** Each page downloads only its own guide, demo and examples, and has them before it is drawn. */
const componentRoutes = components.map(({ name, href }) => ({
    path: href,
    component: async () => {
        const demo = `./components/demos/${name}.vue`;
        const [{ default: page }, guide, content, source, live] = await Promise.all([
            import('./components/ComponentPage.vue'),
            guides[`../../../registry/x/${name}/${name}.md`]!(),
            demos[demo]!(),
            sources[demo]!(),
            examplesOf(name),
        ]);

        return defineComponent(() => () => h(page, { name, guide, demo: content, source, examples: live }));
    },
}));

const guideRoutes = Object.entries(pages).map(([file, load]) => {
    const path = file.replace(/^.*\/([^/]+)\.md$/, '/docs/$1');

    return {
        path,
        component: async () => {
            const [{ default: page }, guide] = await Promise.all([import('./docs/GuidePage.vue'), load()]);

            return defineComponent(() => () => h(page, { guide, path }));
        },
    };
});

/** The docs of a kit, which open in a sheet over the kit's own page. */
const kitDocRoutes = (name: string): RouteRecordRaw[] =>
    kitDocPages.filter(({ kit }) => kit === name).map(({ href, file }) => ({
        path: href,
        meta: { sheet: true },
        component: async () => {
            const [{ default: page }, guide] = await Promise.all([import('./docs/GuidePage.vue'), kitPages[`./kits/${file}`]!()]);
            const { title, href: home } = kits.find((kit) => kit.name === name)!;

            return defineComponent(() => () => h(page, { guide, path: href, kit: { title, href: home!, groups: kitDocs[name]! } }));
        },
    }));

const installRoutes = installNames.map((name) => ({
    path: installPath(name),
    component: async () => {
        const { default: page } = await import('./docs/StartPage.vue');

        return defineComponent(() => () => h(page, { name }));
    },
}));

const legalRoutes = legalPages.map(({ name, href }) => ({
    path: href,
    component: async () => {
        const [{ default: page }, guide] = await Promise.all([import('./legal/LegalPage.vue'), policies[`./legal/pages/${name}.md`]!()]);

        return defineComponent(() => () => h(page, { guide, path: href }));
    },
}));

/** A page that starts afresh, with its own title, when this part of the address changes, such as from one icon to the next. */
function freshFor(param: string, load: () => Promise<{ default: Component }>) {
    return async () => {
        const { default: page } = await load();

        return defineComponent(() => {
            const route = useRoute();

            return () => h(page, { key: String(route.params[param] ?? '') });
        });
    };
}

export const routes: RouteRecordRaw[] = [
    { path: '/', component: HomePage },
    { path: '/components', component: () => import('./components/ComponentsPage.vue') },
    // Fills the window below the header, without a footer.
    { path: '/icons', component: () => import('./icons/IconsPage.vue') },
    { path: '/icons/all/:group?', component: freshFor('group', () => import('./icons/IconsBrowse.vue')) },
    { path: '/icons/:name', component: freshFor('name', () => import('./icons/IconPage.vue')) },
    { path: '/create', component: () => import('./create/CreatePage.vue'), meta: { fullScreen: true } },
    { path: '/starter-kits', component: () => import('./kits/KitsPage.vue') },
    { path: '/starter-kits/saas', component: () => import('./kits/SaasPage.vue'), children: kitDocRoutes('saas') },
    { path: '/pricing', component: () => import('./pricing/PricingPage.vue') },
    ...legalRoutes,
    { path: '/docs', component: DocsLayout, children: [{ path: '', component: () => import('./docs/StartPage.vue') }, ...installRoutes, ...guideRoutes, ...componentRoutes] },
    { path: '/:path(.*)*', component: () => import('./site/NotFoundPage.vue') },
];
