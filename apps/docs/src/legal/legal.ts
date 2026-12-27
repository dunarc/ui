/** The policies, in the order the footer lists them. Each one is a Markdown file in `pages`. */
export const legalPages = [
    { name: 'terms', title: 'Terms of service' },
    { name: 'privacy', title: 'Privacy policy' },
    { name: 'refunds', title: 'Refund policy' },
].map((page) => ({ ...page, href: `/${page.name}` }));
