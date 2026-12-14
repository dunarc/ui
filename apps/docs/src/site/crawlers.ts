import { components, menu } from './catalog.ts';
import { SITE } from './links.ts';

/** Files for search engines and AI tools. The build writes them. */
export const robots = (): string => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

export const sitemap = (pages: string[]): string =>
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `    <url><loc>${SITE}${page}</loc></url>`).join('\n')}\n</urlset>\n`;

/** The llms.txt standard: what this is, then a link to the Markdown version of every page. `about` describes the pages that are not components. */
export function llms(about: (href: string) => string): string {
    const describe = (href: string) => components.find((component) => component.href === href)?.description ?? about(href);

    return `${[
        '# DunarcUI',
        `> ${components.length} free Vue 3 components, built on Reka UI and Tailwind CSS 4, for Laravel, Vite, Nuxt and Astro. A command copies the ones you choose into your project, and the code is yours to change.`,
        'Start a new project with `npx dunarc create my-app`, or set up an existing one with `npx dunarc init`. Add components with `npx dunarc add button table drawer`. Every component name starts with X, such as `XButton`, and is imported from its own folder: `import { XButton } from \'@/components/x/button\'`.',
        ...menu.map(({ title, pages }) => `## ${title}\n\n${pages.map((page) => `- [${page.title}](${SITE}${page.href}.md): ${describe(page.href)}`).join('\n')}`),
    ].join('\n\n')}\n`;
}
