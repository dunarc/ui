<script setup lang="ts">
import { computed, ref } from 'vue';
import { XCode } from '@/components/x/code-block';
import { XLink } from '@/components/x/link';
import type { Template } from '../../../../packages/cli/src/create';
import CommandLine from '../site/CommandLine.vue';
import FrameworkTiles from '../site/FrameworkTiles.vue';
import { usePageHead } from '../site/head';
import DocsPage from './DocsPage.vue';
import { createCommand, frameworks, intro, manual, manualSteps, projectFiles, setUp, steps, templates } from './start';

const chosen = ref<Template | 'manual'>('laravel');
const isManual = computed(() => chosen.value === 'manual');
/** A project set up by hand ends up the same as one with Vite. */
const template = computed(() => (chosen.value === 'manual' ? 'vite' : chosen.value));
const framework = computed(() => frameworks[template.value]);

const contents = computed(() => [
    ...(isManual.value
        ? manualSteps.map(({ id, title }) => ({ id, text: title }))
        : [{ id: 'new-project', text: 'New project' }, { id: 'existing-project', text: 'Existing project' }, ...steps.map((step) => ({ id: step.id, text: step.contents }))]),
    { id: 'use-a-component', text: 'Use a component' },
    { id: 'what-you-now-have', text: 'What you now have' },
]);

const numberClass = 'flex size-8 shrink-0 items-center justify-center rounded-pill bg-muted text-sm font-semibold';
const stepTitle = 'scroll-mt-6 text-[1.1875rem] leading-8 font-semibold';
const stepText = 'text-sm leading-relaxed text-muted-foreground';
const sectionTitle = 'mt-6 scroll-mt-6 text-2xl font-semibold tracking-tight';

usePageHead({ title: 'Get started', description: `${intro} Set up Dunarc UI in Laravel, Vite, Nuxt or Astro.`, path: '/docs', trail: [] });
</script>

<template>
    <DocsPage title="Get started" :trail="[{ title: 'Docs', href: '/docs' }]" :contents="contents">
        <template #intro>{{ intro }}</template>

        <FrameworkTiles v-model="chosen" :options="[...templates, 'manual']" class="*:h-30 max-sm:*:last:h-24" />
        <p class="text-sm leading-relaxed text-muted-foreground">{{ isManual ? manual.about : framework.about }}</p>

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
                    <p :class="stepText">{{ setUp.newText }} {{ framework.newProject }}</p>
                    <CommandLine :command="createCommand(template)" />
                    <p :class="stepText">Want to design it first? Choose its colors and fonts on the <XLink underline href="/create" class="text-foreground">Create page</XLink>, then copy the command from there.</p>
                    <h3 id="existing-project" class="mt-4 scroll-mt-6 text-sm font-semibold">Existing project</h3>
                    <p :class="stepText">{{ framework.existing }}</p>
                    <XCode v-if="framework.setting" :key="template" v-bind="framework.setting" :line-numbers="false" class="w-full" />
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

        <h2 id="use-a-component" :class="sectionTitle">Use a component</h2>
        <p class="leading-relaxed text-muted-foreground">{{ framework.use }}</p>
        <XCode :key="template" v-bind="framework.page" :line-numbers="false" />

        <h2 id="what-you-now-have" :class="sectionTitle">What you now have</h2>
        <XCode filename="Your project" lang="bash" :line-numbers="false" :code="projectFiles(template)" />
        <p class="leading-relaxed text-muted-foreground">All of it is yours to edit. See <XLink underline href="/components" class="text-foreground">every component</XLink>, or read about <XLink underline href="/docs/themes" class="text-foreground">themes</XLink>.</p>
    </DocsPage>
</template>
