<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XPlaylist } from '@/components/x/playlist';
import type { XVideoChapter } from './types';

/** The chapters beside or under a video. Give it the same `v-model:time` and `v-model:playing` as the player. */
const props = withDefaults(
    defineProps<{
        chapters: XVideoChapter[];
        /** Rows with pictures, or `chips` that wrap. */
        variant?: 'list' | 'chips';
        /** Names the list for screen readers. */
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'list', label: 'Chapters' },
);

const time = defineModel<number>('time', { default: 0 });
const playing = defineModel<boolean>('playing', { default: false });

const items = computed(() => props.chapters.map(({ title, image, start }) => ({ title, image, time: start })));
/** None is marked until the video has moved. */
const current = computed(() => (time.value > 0 || playing.value ? props.chapters.filter((chapter) => time.value >= chapter.start).length - 1 : -1));
</script>

<template>
    <XPlaylist v-model:playing="playing" :model-value="current" :items="items" :variant="variant" :labels="{ list: label }" :class="props.class" @pick="time = chapters[$event]!.start" />
</template>
