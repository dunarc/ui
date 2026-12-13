export type GuidePart = { type: 'text' | 'code' | 'strong' | 'link'; text: string; href?: string };

export type GuideBlock =
    | { type: 'heading'; text: string; id: string; /** 3 for a sub-heading (###). */ level?: 3 }
    | { type: 'text'; parts: GuidePart[] }
    | { type: 'list'; items: GuidePart[][] }
    | { type: 'code'; code: string; lang: string }
    | { type: 'table'; head: GuidePart[][]; rows: GuidePart[][][] };

/** A Markdown file, ready for a page. */
export type Guide = { title: string; intro: GuidePart[]; /** The intro as plain text, for search engines. */ description: string; blocks: GuideBlock[] };
