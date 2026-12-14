import type { Template } from '../../../../packages/cli/src/create';
import { defaultTheme, themeFile } from '../../../../packages/cli/src/theme.ts';
import { SITE } from '../site/links.ts';
import { installNames, installPath, installTitle, type Install } from './installs.ts';

/** The text of "Get started", for the page and its Markdown version. */
export const intro = 'From a new or existing project to your first page.';

type Code = { filename: string; lang: string; code: string };

type Framework = {
    about: string;
    /** What a new project needs on your computer. */
    newProject: string;
    existing: string;
    /** A setting the existing project must have. */
    setting?: Code;
    /** How a page uses a component. */
    use: string;
    page: Code;
    /** Where `init` puts the styles and the code. */
    folders: [css: string, code: string];
};

const button = `<script setup lang="ts">
import { XButton } from '@/components/x/button';
</script>

<template>
    <XButton>Save</XButton>
</template>`;

export const frameworks: Record<Template, Framework> = {
    laravel: {
        about: 'Laravel with Inertia, Vue 3 and Tailwind 4.',
        newProject: 'You need PHP and Composer on your computer.',
        existing: 'Run this in a Laravel project with Inertia, Vue 3 and Tailwind 4. Laravel’s own Vue starter kit has all of them.',
        use: 'Import it in any Vue page.',
        page: { filename: 'resources/js/pages/Welcome.vue', lang: 'vue', code: button },
        folders: ['resources/css', 'resources/js'],
    },
    vite: {
        about: 'A regular Vue 3 application with Vite and Tailwind 4.',
        newProject: 'You need Node on your computer.',
        existing: 'Run this in a Vue 3 project with Tailwind 4. “@” must point at your src folder, here and under “paths” in tsconfig.json:',
        setting: { filename: 'vite.config.ts', lang: 'ts', code: "resolve: {\n    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },\n}," },
        use: 'Import it in any Vue file.',
        page: { filename: 'src/App.vue', lang: 'vue', code: button },
        folders: ['src', 'src'],
    },
    nuxt: {
        about: 'Nuxt 4 with Vue 3 and Tailwind 4.',
        newProject: 'You need a recent version of Node on your computer.',
        existing: 'Run this in a Nuxt project with Tailwind 4. It also needs this setting, so Nuxt finds each component once:',
        setting: { filename: 'nuxt.config.ts', lang: 'ts', code: "components: [\n    { path: '~/components/x', pathPrefix: false, extensions: ['.vue'] },\n    '~/components',\n]," },
        use: 'Nuxt imports the components for you. Functions such as useXToast still need an import.',
        page: { filename: 'app/pages/index.vue', lang: 'vue', code: '<template>\n    <XButton>Save</XButton>\n</template>' },
        folders: ['app/assets/css', 'app'],
    },
    astro: {
        about: 'Astro pages with Vue 3 components and Tailwind 4.',
        newProject: 'You need a recent version of Node on your computer.',
        existing: 'Run this in an Astro project with the Vue integration and Tailwind 4. “@” must point at your src folder:',
        setting: { filename: 'tsconfig.json', lang: 'json', code: '"compilerOptions": {\n    "paths": { "@/*": ["./src/*"] }\n}' },
        use: 'Build the page in a Vue file, then show it with client:load. Without client:load, Astro only draws the component and nothing happens on a click. Toasts and confirm dialogs need XToaster and XConfirmHost once in your layout, with client:load too.',
        page: {
            filename: 'src/pages/customers.astro',
            lang: 'html',
            code: "---\nimport Customers from '@/components/Customers.vue';\nimport { XToaster } from '@/components/x/toast';\nimport Layout from '@/layouts/Layout.astro';\n---\n\n<Layout title=\"Customers\">\n    <Customers client:load />\n    <XToaster client:load />\n</Layout>",
        },
        folders: ['src/styles', 'src'],
    },
};

export const templates = Object.keys(frameworks) as Template[];

/** For the page that comes before choosing one. */
export const anyFramework = {
    about: 'Choose what you build with, or follow these steps in any of them.',
    newProject: 'It asks what you want to build with.',
    existing: 'Run this in the main folder of a project with Vue 3 and Tailwind 4. Vite, Nuxt and Astro each need one setting, which their page shows.',
};

export const manualAbout = 'Any Vue 3 project, set up by hand without the init command.';

type ManualStep = { id: string; title: string; text: string; link?: { text: string; href: string }; codes?: Code[]; command?: string };

/** What `init` does, one step at a time. A test follows these steps. */
export const manualSteps: ManualStep[] = [
    {
        id: 'add-tailwind',
        title: 'Add Tailwind CSS',
        text: 'The components are styled with Tailwind 4, so your project needs it first.',
        link: { text: 'Follow Tailwind’s guide', href: 'https://tailwindcss.com/docs/installation/using-vite' },
    },
    {
        id: 'set-the-alias',
        title: 'Point “@” at your src folder',
        text: 'The components import each other from “@/components/x”. Add this to both files:',
        codes: [
            { filename: 'vite.config.ts', lang: 'ts', code: "import { fileURLToPath } from 'node:url';\n\nexport default defineConfig({\n    resolve: {\n        alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },\n    },\n});" },
            { filename: 'tsconfig.json', lang: 'json', code: '{\n    "compilerOptions": {\n        "paths": { "@/*": ["./src/*"] }\n    }\n}' },
        ],
    },
    {
        id: 'add-your-theme',
        title: 'Add your theme',
        text: 'This file holds your brand. Change the colors, corners and sizes here.',
        codes: [{ filename: 'src/x/theme.css', lang: 'css', code: themeFile(defaultTheme).trim() }],
    },
    {
        id: 'import-the-styles',
        title: 'Import the styles',
        text: 'Add these lines to your main stylesheet. The last step adds base.css for you.',
        codes: [{ filename: 'src/style.css', lang: 'css', code: "@import 'tailwindcss';\n@import './x/base.css';\n@import './x/theme.css';" }],
    },
    {
        id: 'add-your-settings',
        title: 'Add your settings',
        text: 'Your app name, country and currency, and how much the components move. If you use Vue Router, import RouterLink and use it in place of “a”.',
        codes: [
            {
                filename: 'src/components/x/config.ts',
                lang: 'ts',
                code: "import { defineXConfig } from '@/components/x/lib/define-config';\n\nexport const xConfig = defineXConfig({\n    app: { name: 'Your app', linkComponent: 'a' },\n    region: { country: 'US', currency: 'USD' },\n    motion: 'subtle',\n});",
            },
        ],
    },
    {
        id: 'create-the-config-file',
        title: 'Create dunarc.config.json',
        text: 'Put this in the main folder of your project. It tells the add and update commands where your files are, so change the paths if yours are different.',
        codes: [
            {
                filename: 'dunarc.config.json',
                lang: 'json',
                code: '{\n    "laravel": false,\n    "css": "src/style.css",\n    "components": "src/components/x",\n    "importPath": "@/components/x",\n    "installed": {}\n}',
            },
        ],
    },
    {
        id: 'add-a-component',
        title: 'Add a component',
        text: 'The first one also brings base.css, the shared files, the AI skill and the packages they need.',
        command: 'npx dunarc add button',
    },
];

export const createCommand = (template?: Template): string => `npx dunarc create my-app${template ? ` --${template}` : ''}`;

export const setUp = { title: 'Set up your project', newText: 'This makes a my-app folder with your theme, the project settings and the AI skill in it.', initCommand: 'npx dunarc init' };

export const steps = [
    { id: 'add-components', title: 'Add what you need', contents: 'Add components', text: 'Each component brings only what it depends on.', command: 'npx dunarc add sidebar table form drawer' },
    { id: 'ask-your-ai-tool', title: 'Ask your AI tool for a page', contents: 'Ask your AI tool', text: 'It reads the skill first, so it uses the right components.', command: 'Add a customers page with search, filters and an edit drawer', prompt: true },
];

export function projectFiles(template: Template): string {
    const [css, code] = frameworks[template].folders;
    const rows = [
        [`${css}/x/theme.css`, 'your brand'],
        [`${code}/components/x/`, 'your components'],
        [`${code}/components/x/config.ts`, 'your settings'],
    ];

    return rows.map(([file, purpose]) => `${file!.padEnd(38)}# ${purpose}`).join('\n');
}

const fence = (lang: string, code: string): string => `\`\`\`${lang}\n${code}\n\`\`\``;
const manualMarkdown = manualSteps.flatMap(({ title, text, link, codes = [], command }, index) => [
    `## ${index + 1}. ${title}`,
    link ? `${text} [${link.text}](${link.href}).` : text,
    ...codes.flatMap(({ filename, lang, code }) => [`${filename}:`, fence(lang, code)]),
    ...(command ? [fence('bash', command)] : []),
]);

/** Get started, or the page of one installation. */
export function startMarkdown(name?: Install): string {
    const template = name === 'manual' ? 'vite' : name;
    const framework = template ? frameworks[template] : undefined;
    const { about, newProject, existing } = framework ?? anyFramework;

    const parts = [
        `# ${name ? installTitle(name) : 'Get started'}`,
        name === 'manual' ? manualAbout : name ? about : intro,
        ...(name ? [] : [installNames.map((install) => `- [${installTitle(install)}](${SITE}${installPath(install)}.md)`).join('\n')]),
        ...(name === 'manual'
            ? manualMarkdown
            : [
                `## 1. ${setUp.title}`,
                '### New project',
                `${setUp.newText} ${newProject} To design it first, use the [Create page](${SITE}/create).`,
                fence('bash', createCommand(template)),
                '### Existing project',
                existing,
                ...(framework?.setting ? [`${framework.setting.filename}:`, fence(framework.setting.lang, framework.setting.code)] : []),
                fence('bash', setUp.initCommand),
                ...steps.flatMap((step, index) => [`## ${index + 2}. ${step.title}`, step.text, fence(step.prompt ? 'md' : 'bash', step.command)]),
            ]),
        ...(framework && template ? ['## Use a component', framework.use, `${framework.page.filename}:`, fence(framework.page.lang, framework.page.code), '## What you now have', fence('bash', projectFiles(template))] : []),
    ];

    return `${parts.join('\n\n')}\n`;
}
