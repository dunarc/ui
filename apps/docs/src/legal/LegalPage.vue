<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import { XLink } from '@/components/x/link';
import GuideBlocks from '../guide/GuideBlocks.vue';
import GuideText from '../guide/GuideText.vue';
import type { Guide } from '../guide/types';
import { usePageHead } from '../site/head';
import { legalPages } from './legal';

const props = defineProps<{ guide: Guide; path: string }>();

usePageHead({ title: props.guide.title, description: props.guide.description, path: props.path });
</script>

<!-- A policy, with links to the others beside it. -->
<template>
    <div class="container-page grid gap-x-16 gap-y-8 pt-19 pb-32 max-md:pt-10 lg:grid-cols-[12rem_minmax(0,44rem)]">
        <nav aria-label="Policies" class="flex flex-wrap gap-x-6 gap-y-1 self-start text-sm lg:sticky lg:top-8 lg:flex-col lg:pt-3">
            <XLink
                v-for="page in legalPages"
                :key="page.href"
                :href="page.href"
                :aria-current="page.href === path ? 'page' : undefined"
                :class="['flex min-h-9 items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground aria-[current]:font-medium aria-[current]:text-foreground', focusClass]"
            >
                {{ page.title }}
            </XLink>
        </nav>
        <article class="flex min-w-0 flex-col gap-5">
            <h1 class="text-[2.75rem] leading-[1.15] font-semibold tracking-[-0.04em] max-md:text-[2.25rem]">{{ guide.title }}</h1>
            <p class="text-lg leading-[1.55] text-pretty text-muted-foreground"><GuideText :parts="guide.intro" /></p>
            <GuideBlocks :blocks="guide.blocks" />
        </article>
    </div>
</template>
