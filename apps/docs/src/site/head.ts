import { useHead } from '@unhead/vue';
import { SITE, sharePath } from './links';

type Page = {
    title: string;
    description: string;
    path: string;
    /** Parent pages, for the trail that search results show. */
    trail?: { title: string; href: string }[];
    /** More schema.org entries. */
    schema?: object[];
};

/** The title, description and structured data of a page. */
export function usePageHead({ title, description, path, trail, schema = [] }: Page): void {
    const url = `${SITE}${path}`;
    const crumbs = trail && {
        '@type': 'BreadcrumbList',
        itemListElement: [...trail, { title, href: path }].map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.title, item: `${SITE}${item.href}` })),
    };
    const fullTitle = title.includes('DunarcUI') ? title : `${title} · DunarcUI`;
    const graph = [...(crumbs ? [crumbs] : []), ...schema];

    useHead({
        title: fullTitle,
        link: [{ rel: 'canonical', href: url }],
        meta: [
            { name: 'description', content: description },
            { property: 'og:title', content: fullTitle },
            { property: 'og:description', content: description },
            { property: 'og:type', content: 'website' },
            { property: 'og:url', content: url },
            { property: 'og:site_name', content: 'DunarcUI' },
            { property: 'og:image', content: `${SITE}${sharePath(path)}` },
            { property: 'og:image:width', content: '1200' },
            { property: 'og:image:height', content: '630' },
            { property: 'og:image:alt', content: fullTitle },
            { name: 'twitter:card', content: 'summary_large_image' },
        ],
        // The key lets a page that opens over another one, such as a kit's docs, take the place of its data.
        script: graph.length > 0 ? [{ key: 'schema', type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }] : [],
    });
}
