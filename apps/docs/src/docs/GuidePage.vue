<script setup lang="ts">
import GuideBlocks from '../guide/GuideBlocks.vue';
import GuideText from '../guide/GuideText.vue';
import type { Guide } from '../guide/types';
import type { MenuGroup } from '../site/catalog';
import { usePageHead } from '../site/head';
import DocsPage from './DocsPage.vue';

type Kit = { title: string; href: string; groups: MenuGroup[] };

const props = defineProps<{ guide: Guide; path: string; /** The starter kit this page is about, when it is one of a kit's docs. */ kit?: Kit }>();

const trail = props.kit ? [{ title: 'Starter kits', href: '/starter-kits' }, { title: props.kit.title, href: props.kit.href }] : [{ title: 'Docs', href: '/docs' }];
const contents = props.guide.blocks.filter((block) => block.type === 'heading');

/** Several kits have a page called Teams, so the title of the browser tab says which kit it is. */
function headTitle(): string {
    if (!props.kit) {
        return props.guide.title;
    }

    return props.path === `${props.kit.href}/docs` ? `${props.kit.title} documentation` : `${props.guide.title} in the ${props.kit.title} kit`;
}

usePageHead({ title: headTitle(), description: props.guide.description, path: props.path, trail });
</script>

<!-- A docs page written in Markdown. -->
<template>
    <DocsPage :title="guide.title" :trail="kit ? undefined : trail" :contents="contents" :groups="kit?.groups">
        <template #intro><GuideText :parts="guide.intro" /></template>
        <GuideBlocks :blocks="guide.blocks" />
    </DocsPage>
</template>
