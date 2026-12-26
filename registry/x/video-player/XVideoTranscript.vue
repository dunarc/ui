<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import { formatTime } from '@/components/x/playlist';
import { parseCaptions } from './captions';
import type { XVideoLine } from './types';

/** What is said, line by line. Give it the same `v-model:time` and `v-model:playing` as the player. */
const props = withDefaults(
    defineProps<{
        /** Address of a WebVTT file, such as the captions. */
        src?: string;
        /** The lines themselves, in place of a file. */
        lines?: XVideoLine[];
        /** Names the list for screen readers. */
        label?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { label: 'Transcript' },
);

const time = defineModel<number>('time', { default: 0 });
const playing = defineModel<boolean>('playing', { default: false });

const list = useTemplateRef<HTMLElement>('list');
const read = ref<XVideoLine[]>([]);
const all = computed(() => props.lines ?? read.value);
const current = computed(() => (time.value > 0 || playing.value ? all.value.filter((line) => time.value >= line.start).length - 1 : -1));

watch(
    () => props.src,
    async (address, _, onCleanup) => {
        const request = new AbortController();

        onCleanup(() => request.abort());
        read.value = [];

        if (!address || typeof window === 'undefined') {
            return;
        }

        try {
            const response = await fetch(address, { signal: request.signal });

            read.value = response.ok ? parseCaptions(await response.text()) : [];
        } catch {
            // Without the file there are no lines, and the video still plays.
        }
    },
    { immediate: true },
);

/** Keeps the line being said in view, inside the list only, so the page never moves. */
watch(
    current,
    (index) => {
        const row = list.value?.children[index] as HTMLElement | undefined;

        if (row && list.value && playing.value && !list.value.contains(document.activeElement)) {
            const top = row.offsetTop - list.value.clientHeight / 2 + row.offsetHeight / 2;

            list.value.scrollTo?.({ top, behavior: motionOf(list.value) === 'none' ? 'auto' : 'smooth' });
        }
    },
    { flush: 'post' },
);

function goTo(line: XVideoLine): void {
    time.value = line.start;
    playing.value = true;
}
</script>

<template>
    <ol ref="list" :aria-label="label" :class="cn('x-video-transcript relative flex max-h-80 w-full min-w-0 flex-col overflow-y-auto rounded-card border border-border bg-card p-2.5', props.class)">
        <li v-for="(line, index) in all" :key="line.start">
            <button
                type="button"
                :aria-current="index === current ? 'true' : undefined"
                :class="['flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-start transition-colors', focusClass, 'focus-visible:-outline-offset-2', index === current ? 'bg-muted font-medium' : 'text-muted-foreground hover:bg-muted']"
                @click="goTo(line)"
            >
                <span class="w-9 shrink-0 pt-0.5 text-xs font-normal text-muted-foreground tabular-nums">{{ formatTime(line.start) }}</span>
                <span class="min-w-0 flex-1">{{ line.text }}</span>
            </button>
        </li>
    </ol>
</template>
