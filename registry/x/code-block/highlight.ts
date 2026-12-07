import { createHighlighterCore, type HighlighterCore, type ThemeRegistration } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

export interface XCodeToken {
    content: string;
    color?: string;
}

/** Each language downloads the first time it is shown. Add one here to support it: https://shiki.style/languages */
const languages = {
    bash: () => import('shiki/langs/bash.mjs'),
    blade: () => import('shiki/langs/blade.mjs'),
    css: () => import('shiki/langs/css.mjs'),
    html: () => import('shiki/langs/html.mjs'),
    js: () => import('shiki/langs/javascript.mjs'),
    json: () => import('shiki/langs/json.mjs'),
    md: () => import('shiki/langs/markdown.mjs'),
    php: () => import('shiki/langs/php.mjs'),
    sql: () => import('shiki/langs/sql.mjs'),
    ts: () => import('shiki/langs/typescript.mjs'),
    vue: () => import('shiki/langs/vue.mjs'),
    yaml: () => import('shiki/langs/yaml.mjs'),
};

const aliases: Record<string, string> = { javascript: 'js', markdown: 'md', sh: 'bash', shell: 'bash', typescript: 'ts', yml: 'yaml' };

const color = (scope: string[], foreground: string) => ({ scope, settings: { foreground } });

/** Uses the project's own theme colours, so it follows dark mode without a second theme. */
const theme: ThemeRegistration = {
    name: 'x-code',
    type: 'dark',
    fg: 'var(--foreground)',
    bg: 'transparent',
    settings: [
        color(['comment', 'punctuation.definition.comment'], 'var(--muted-foreground)'),
        color(['keyword', 'storage', 'constant.language', 'variable.language.this'], 'var(--destructive-ink)'),
        color(['keyword.operator', 'storage.type.function.arrow', 'punctuation'], 'var(--foreground)'),
        color(['keyword.operator.new', 'keyword.operator.expression'], 'var(--destructive-ink)'),
        color(['string', 'punctuation.definition.string'], 'var(--success-ink)'),
        color(['constant.numeric', 'entity.other.attribute-name', 'entity.name.type', 'entity.name.class', 'entity.other.inherited-class', 'support.class', 'punctuation.attribute-shorthand'], 'var(--warning-ink)'),
        color(['entity.name.tag', 'punctuation.definition.tag', 'entity.name.function', 'support.function', 'support.type.property-name', 'punctuation.support.type.property-name', 'punctuation.section.embedded', 'markup.heading'], 'var(--info-ink)'),
    ],
};

let highlighter: Promise<HighlighterCore> | undefined;

/** Coloured pieces for each line, or undefined for a language that is not in the list. */
export async function highlightCode(code: string, lang: string): Promise<XCodeToken[][] | undefined> {
    const name = aliases[lang] ?? lang;

    if (!Object.hasOwn(languages, name)) {
        return undefined;
    }

    highlighter ??= createHighlighterCore({ engine: createJavaScriptRegexEngine(), themes: [theme] });

    const shiki = await highlighter;

    await shiki.loadLanguage(languages[name as keyof typeof languages]);

    return shiki.codeToTokensBase(code, { lang: name, theme: 'x-code' });
}
