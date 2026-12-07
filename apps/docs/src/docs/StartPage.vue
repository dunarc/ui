<script setup lang="ts">
import { computed, ref } from 'vue';
import { XCode } from '@/components/x/code-block';
import { XLink } from '@/components/x/link';
import { XSelectButton } from '@/components/x/select-button';
import CommandLine from '../site/CommandLine.vue';
import { usePageHead } from '../site/head';
import DocsPage from './DocsPage.vue';

const intro = 'From a new project to your first page in three steps.';

const projects = [
    { value: 'laravel', label: 'Laravel and Inertia' },
    { value: 'vue', label: 'Plain Vue' },
];
const project = ref('laravel');

const steps = [
    { id: 'set-the-brand', title: 'Set the brand', contents: 'Set the brand', text: 'This adds your theme, the project settings and the AI guides.', command: 'npx dunarc init' },
    { id: 'add-components', title: 'Add what you need', contents: 'Add components', text: 'Each component brings only what it depends on.', command: 'npx dunarc add sidebar table form drawer' },
    { id: 'ask-your-ai-tool', title: 'Ask your AI tool for a page', contents: 'Ask your AI tool', text: 'It reads the guides first, so it uses the right components.', command: 'Add a customers page with search, filters and an edit drawer', prompt: true },
];
const contents = [...steps.map((step) => ({ id: step.id, text: step.contents })), { id: 'what-you-now-have', text: 'What you now have' }];

const files = computed(() => {
    const [css, js] = project.value === 'laravel' ? ['resources/css', 'resources/js'] : ['src/assets', 'src'];
    const rows = [
        [`${css}/x/theme.css`, 'your brand'],
        [`${js}/components/x/`, 'your components'],
        [`${js}/components/x/config.ts`, 'your settings'],
    ];

    return rows.map(([file, purpose]) => `${file!.padEnd(38)}# ${purpose}`).join('\n');
});

usePageHead({ title: 'Get started', description: `${intro} Set up Dunarc UI in Laravel with Inertia, or in plain Vue.`, path: '/docs', trail: [] });
</script>

<template>
    <DocsPage title="Get started" :trail="[{ title: 'Docs', href: '/docs' }]" :contents="contents">
        <template #intro>{{ intro }}</template>

        <XSelectButton v-model="project" block aria-label="Your project" :options="projects" />
        <p class="text-sm leading-relaxed text-muted-foreground">
            <template v-if="project === 'laravel'">You need a Laravel project with Inertia, Vue 3 and Tailwind 4. Laravel’s own Vue starter kit has all of them.</template>
            <template v-else>You need a Vue 3 project with Tailwind 4, and “@” pointing at your src folder in the Vite and TypeScript settings.</template>
        </p>

        <ol class="flex flex-col gap-5">
            <li v-for="(step, index) in steps" :key="step.id" class="flex gap-4.5">
                <span class="flex size-8 shrink-0 items-center justify-center rounded-pill bg-muted text-sm font-semibold" aria-hidden="true">{{ index + 1 }}</span>
                <div class="flex min-w-0 flex-1 flex-col gap-3">
                    <h2 :id="step.id" class="scroll-mt-6 text-[1.1875rem] leading-8 font-semibold">{{ step.title }}</h2>
                    <p class="text-[0.8125rem] text-muted-foreground">{{ step.text }}</p>
                    <CommandLine :command="step.command" :prompt="step.prompt" />
                </div>
            </li>
        </ol>

        <h2 id="what-you-now-have" class="mt-6 scroll-mt-6 text-2xl font-semibold tracking-tight">What you now have</h2>
        <XCode filename="Your project" lang="bash" :line-numbers="false" :code="files" />
        <p class="leading-relaxed text-muted-foreground">All of it is yours to edit. Choose your colours in the <XLink underline href="/themes" class="text-foreground">theme editor</XLink>, or see <XLink underline href="/components" class="text-foreground">every component</XLink>.</p>
    </DocsPage>
</template>
