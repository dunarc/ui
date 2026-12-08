/** The text of "Get started", for the page and its Markdown version. */
export const intro = 'From a new project to your first page in three steps.';

export const needs = {
    laravel: 'You need a Laravel project with Inertia, Vue 3 and Tailwind 4. Laravel’s own Vue starter kit has all of them.',
    vue: 'You need a Vue 3 project with Tailwind 4, and “@” pointing at your src folder in the Vite and TypeScript settings.',
};

export const steps = [
    { id: 'set-the-brand', title: 'Set the brand', contents: 'Set the brand', text: 'This adds your theme, the project settings and the AI skill.', command: 'npx dunarc init' },
    { id: 'add-components', title: 'Add what you need', contents: 'Add components', text: 'Each component brings only what it depends on.', command: 'npx dunarc add sidebar table form drawer' },
    { id: 'ask-your-ai-tool', title: 'Ask your AI tool for a page', contents: 'Ask your AI tool', text: 'It reads the skill first, so it uses the right components.', command: 'Add a customers page with search, filters and an edit drawer', prompt: true },
];

export function projectFiles(project: keyof typeof needs): string {
    const [css, js] = project === 'laravel' ? ['resources/css', 'resources/js'] : ['src/assets', 'src'];
    const rows = [
        [`${css}/x/theme.css`, 'your brand'],
        [`${js}/components/x/`, 'your components'],
        [`${js}/components/x/config.ts`, 'your settings'],
    ];

    return rows.map(([file, purpose]) => `${file!.padEnd(38)}# ${purpose}`).join('\n');
}

export const startMarkdown = [
    '# Get started',
    intro,
    `- With Laravel: ${needs.laravel}\n- In plain Vue: ${needs.vue}`,
    ...steps.map((step, index) => `## ${index + 1}. ${step.title}\n\n${step.text}\n\n\`\`\`${step.prompt ? 'md' : 'bash'}\n${step.command}\n\`\`\``),
    `## What you now have\n\nIn Laravel:\n\n\`\`\`bash\n${projectFiles('laravel')}\n\`\`\`\n\nIn plain Vue:\n\n\`\`\`bash\n${projectFiles('vue')}\n\`\`\``,
].join('\n\n');
