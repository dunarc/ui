<script setup lang="ts">
import type { Component } from 'vue';
import { XCode } from '@/components/x/code-block';
import { XTabs } from '@/components/x/tabs';
import DocsPage from '../docs/DocsPage.vue';
import GuideBlocks from '../guide/GuideBlocks.vue';
import GuideText from '../guide/GuideText.vue';
import type { Guide } from '../guide/types';
import { categories, components } from '../site/catalog';
import CommandLine from '../site/CommandLine.vue';
import { usePageHead } from '../site/head';
import { SITE } from '../site/links';
import DemoStage from './DemoStage.vue';
import TourStart from './TourStart.vue';

const props = defineProps<{ name: string; guide: Guide; demo: Component; /** The demo's own code. */ source: string; /** More live examples, by the id of their heading. */ examples: Record<string, Component> }>();

const component = components.find((item) => item.name === props.name)!;
const category = categories.find((item) => item.title === component.category)!;
const trail = [{ title: 'Components', href: '/components' }, { title: category.title, href: category.href }];
/** These end in a finished state, so their examples get a button to start again. */
const replay = ['chat-question', 'slide-confirm'].includes(props.name);
const views = [{ value: 'preview', label: 'Preview' }, { value: 'code', label: 'Code' }];
const contents = [{ id: 'preview', text: 'Preview' }, { id: 'install', text: 'Install' }, ...props.guide.blocks.filter((block) => block.type === 'heading')];

usePageHead({
    title: `${component.title} for Vue`,
    description: `${props.guide.description} Free Vue component: npx dunarc add ${props.name}`,
    path: component.href,
    trail,
    schema: [{ '@type': 'TechArticle', headline: `${component.title} component for Vue`, description: props.guide.description, url: `${SITE}${component.href}`, publisher: { '@type': 'Organization', name: 'Dunarc Global Limited' } }],
});
</script>

<template>
    <DocsPage :title="component.title" :trail="trail" :contents="contents">
        <template #intro><GuideText :parts="guide.intro" /></template>
        <template v-if="name === 'tour'" #below-intro><TourStart /></template>

        <XTabs id="preview" class="scroll-mt-6" variant="ghost" :label="component.title" :items="views">
            <template #preview><DemoStage :name="name" :replay="replay"><component :is="demo" /></DemoStage></template>
            <template #code><XCode lang="vue" :filename="`${component.title.replaceAll(' ', '')}Demo.vue`" :code="source.trim()" /></template>
        </XTabs>

        <h2 id="install" class="mt-6 scroll-mt-6 text-2xl font-semibold tracking-tight">Install</h2>
        <CommandLine :command="`npx dunarc add ${name}`" />

        <GuideBlocks :blocks="guide.blocks" :examples="examples" :replay="replay" />
    </DocsPage>
</template>
