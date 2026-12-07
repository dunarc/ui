<script setup lang="ts">
import GuideBlocks from '../guide/GuideBlocks.vue';
import GuideText from '../guide/GuideText.vue';
import type { Guide } from '../guide/types';
import { usePageHead } from '../site/head';
import DocsPage from './DocsPage.vue';

const props = defineProps<{ guide: Guide; path: string }>();

const trail = [{ title: 'Docs', href: '/docs' }];
const contents = props.guide.blocks.filter((block) => block.type === 'heading');

usePageHead({ title: props.guide.title, description: props.guide.description, path: props.path, trail });
</script>

<!-- A docs page written in Markdown. -->
<template>
    <DocsPage :title="guide.title" :trail="trail" :contents="contents">
        <template #intro><GuideText :parts="guide.intro" /></template>
        <GuideBlocks :blocks="guide.blocks" />
    </DocsPage>
</template>
