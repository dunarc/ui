<script setup lang="ts">
import { XCode } from '@/components/x/code-block';
import { XLink } from '@/components/x/link';
import CommandLine from '../site/CommandLine.vue';
import { frameworkIcons, tileClass } from '../site/frameworkTile';
import { usePageHead } from '../site/head';
import DocsPage from './DocsPage.vue';
import { installNames, installPath, installs, installTitle, type Install } from './installs';
import { anyFramework, createCommand, frameworks, intro, manualAbout, manualSteps, projectFiles, setUp, steps } from './start';

/** Get started, or with a name the page of one installation. */
const { name } = defineProps<{ name?: Install }>();

const isManual = name === 'manual';
/** A project set up by hand ends up the same as one with Vite. */
const template = name === 'manual' ? 'vite' : name;
const framework = template && frameworks[template];
const text = framework ?? anyFramework;

const title = name ? installTitle(name) : 'Get started';
const about = isManual ? manualAbout : text.about;

const contents = [
    ...(isManual
        ? manualSteps.map((step) => ({ id: step.id, text: step.title }))
        : [{ id: 'new-project', text: 'New project' }, { id: 'existing-project', text: 'Existing project' }, ...steps.map((step) => ({ id: step.id, text: step.contents }))]),
    ...(name ? [{ id: 'use-a-component', text: 'Use a component' }, { id: 'what-you-now-have', text: 'What you now have' }] : []),
];

const numberClass = 'flex size-8 shrink-0 items-center justify-center rounded-pill bg-muted text-sm font-semibold';
const stepTitle = 'scroll-mt-6 text-[1.1875rem] leading-8 font-semibold';
const stepText = 'text-sm leading-relaxed text-muted-foreground';
const sectionTitle = 'mt-6 scroll-mt-6 text-2xl font-semibold tracking-tight';

usePageHead({
    title,
    description: name ? `Add DunarcUI’s Vue components to a new or existing ${isManual ? 'Vue' : installs[name]} project. ${about}` : `${intro} Set up DunarcUI in Laravel, Vite, Nuxt or Astro.`,
    path: name ? installPath(name) : '/docs',
    trail: name ? [{ title: 'Docs', href: '/docs' }] : [],
});
</script>

<template>
    <DocsPage :title="title" :trail="[{ title: 'Docs', href: '/docs' }]" :contents="contents">
        <template #intro>{{ name ? about : intro }}</template>

        <nav aria-label="Installation" class="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <RouterLink v-for="install in installNames" :key="install" :to="installPath(install)" :class="[tileClass, 'h-30 max-sm:last:col-span-2 max-sm:last:h-24']"><component :is="frameworkIcons[install]" class="size-8" aria-hidden="true" />{{ installs[install] }}</RouterLink>
        </nav>
        <p v-if="!name" class="text-sm leading-relaxed text-muted-foreground">{{ about }}</p>

        <ol v-if="isManual" class="mt-2 flex flex-col gap-7">
            <li v-for="(step, index) in manualSteps" :key="step.id" class="flex gap-4.5">
                <span :class="numberClass" aria-hidden="true">{{ index + 1 }}</span>
                <div class="flex min-w-0 flex-1 flex-col items-start gap-3">
                    <h2 :id="step.id" :class="stepTitle">{{ step.title }}</h2>
                    <p :class="stepText">{{ step.text }}<template v-if="step.link">{{ ' ' }}<XLink external underline :href="step.link.href" class="text-foreground">{{ step.link.text }}</XLink>.</template></p>
                    <XCode v-for="code in step.codes" :key="code.filename" v-bind="code" :line-numbers="false" class="w-full" />
                    <CommandLine v-if="step.command" :command="step.command" />
                </div>
            </li>
        </ol>
        <ol v-else class="mt-2 flex flex-col gap-7">
            <li class="flex gap-4.5">
                <span :class="numberClass" aria-hidden="true">1</span>
                <div class="flex min-w-0 flex-1 flex-col items-start gap-3">
                    <h2 :class="stepTitle">{{ setUp.title }}</h2>
                    <h3 id="new-project" class="scroll-mt-6 text-sm font-semibold">New project</h3>
                    <p :class="stepText">{{ setUp.newText }} {{ text.newProject }}</p>
                    <CommandLine :command="createCommand(template)" />
                    <p :class="stepText">Want to design it first? Choose its colors and fonts on the <XLink underline href="/create" class="text-foreground">Create page</XLink>, then copy the command from there.</p>
                    <h3 id="existing-project" class="mt-4 scroll-mt-6 text-sm font-semibold">Existing project</h3>
                    <p :class="stepText">{{ text.existing }}</p>
                    <XCode v-if="framework?.setting" v-bind="framework.setting" :line-numbers="false" class="w-full" />
                    <CommandLine :command="setUp.initCommand" />
                </div>
            </li>
            <li v-for="(step, index) in steps" :key="step.id" class="flex gap-4.5">
                <span :class="numberClass" aria-hidden="true">{{ index + 2 }}</span>
                <div class="flex min-w-0 flex-1 flex-col items-start gap-3">
                    <h2 :id="step.id" :class="stepTitle">{{ step.title }}</h2>
                    <p :class="stepText">{{ step.text }}</p>
                    <CommandLine :command="step.command" :prompt="step.prompt" />
                </div>
            </li>
        </ol>

        <template v-if="template && framework">
            <h2 id="use-a-component" :class="sectionTitle">Use a component</h2>
            <p class="leading-relaxed text-muted-foreground">{{ framework.use }}</p>
            <XCode v-bind="framework.page" :line-numbers="false" />

            <h2 id="what-you-now-have" :class="sectionTitle">What you now have</h2>
            <XCode filename="Your project" lang="bash" :line-numbers="false" :code="projectFiles(template)" />
        </template>
        <p class="leading-relaxed text-muted-foreground">Every file it adds is yours to edit. See <XLink underline href="/components" class="text-foreground">every component</XLink>, or read about <XLink underline href="/docs/themes" class="text-foreground">themes</XLink>. If you work with a coding agent, set up the <XLink underline href="/docs/mcp" class="text-foreground">MCP server</XLink> too.</p>
    </DocsPage>
</template>
