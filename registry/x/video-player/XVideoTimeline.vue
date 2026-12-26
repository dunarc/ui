<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatTime, useScrub } from '@/components/x/playlist';
import { fill } from './labels';
import type { XVideoChapter, XVideoLabels } from './types';

/** The line, split by chapter. */
const props = defineProps<{
    time: number;
    length: number;
    loaded: number;
    playing: boolean;
    chapters: XVideoChapter[];
    step: number;
    labels: XVideoLabels;
}>();

const emit = defineEmits<{ seek: [seconds: number]; /** Showing a small picture. */ peek: [on: boolean] }>();

/** The moment under the pointer. */
const over = ref<number>();

const parts = computed(() => {
    const list = props.chapters.length && props.length ? props.chapters : [{ start: 0, title: '' }];

    return list.map((chapter, index) => ({ ...chapter, end: list[index + 1]?.start ?? (props.length || 1) }));
});

/** How much of a part has passed, from 0 to 1. */
const passed = (at: number, part: { start: number; end: number }) => Math.min(1, Math.max(0, (at - part.start) / (part.end - part.start || 1)));
const chapterAt = (at: number) => (props.chapters.length ? parts.value.findLast((part) => at >= part.start) : undefined);

const share = computed(() => (props.length ? Math.min(100, (props.time / props.length) * 100) : 0));
const preview = computed(() => {
    if (over.value === undefined || !props.length) {
        return undefined;
    }

    const chapter = chapterAt(over.value);

    return {
        image: chapter?.image,
        text: [chapter?.title, formatTime(over.value)].filter(Boolean).join(' · '),
        place: `${(over.value / props.length) * 100}%`,
    };
});
const said = computed(() => {
    const position = fill(props.labels.position, { time: formatTime(props.time), length: formatTime(props.length) });

    return [position, chapterAt(props.time)?.title].filter(Boolean).join(', ');
});

const { dragging, valueAt, on } = useScrub({
    value: () => props.time,
    max: () => props.length,
    step: () => props.step,
    change: (value) => emit('seek', value),
});

function hover(event: PointerEvent): void {
    if (over.value === undefined) {
        emit('peek', true);
    }

    over.value = valueAt(event);
}

function leave(): void {
    if (over.value !== undefined) {
        over.value = undefined;
        emit('peek', false);
    }
}
</script>

<template>
    <div
        role="slider"
        tabindex="0"
        :aria-label="labels.seek"
        aria-valuemin="0"
        :aria-valuemax="Math.round(length)"
        :aria-valuenow="Math.round(time)"
        :aria-valuetext="said"
        class="group/line relative mx-1 flex h-5 cursor-pointer touch-none items-center gap-[3px] rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        v-on="on"
        @pointermove="hover"
        @pointerleave="leave"
        @pointerup="$event.pointerType !== 'mouse' && leave()"
        @pointercancel="leave"
    >
        <span
            v-for="part in parts"
            :key="part.start"
            :class="['relative h-1 min-w-0 overflow-hidden rounded-pill bg-white/30 transition-[height] group-hover/line:h-1.5', dragging && 'h-1.5']"
            :style="{ flex: `${Math.max(0, part.end - part.start)} 1 0` }"
        >
            <span class="absolute inset-0 origin-left bg-white/35" :style="{ transform: `scaleX(${passed(loaded, part)})` }" />
            <span class="absolute inset-0 origin-left bg-white" :style="{ transform: `scaleX(${passed(time, part)})` }" />
        </span>
        <span
            :class="['pointer-events-none absolute top-1/2 size-3.5 -translate-1/2 rounded-full bg-white transition-[scale] group-hover/line:scale-100 group-focus-visible/line:scale-100', dragging ? 'scale-100' : 'scale-0']"
            :style="{ left: `${share}%` }"
        />
        <span
            v-if="preview"
            aria-hidden="true"
            class="pointer-events-none absolute bottom-6.5 flex w-38 -translate-x-1/2 flex-col gap-1.5 text-center text-xs font-medium @max-md:w-26 @max-md:rounded-md @max-md:bg-black/80 @max-md:pb-1"
            :style="{ left: `clamp(${preview.image ? '4.25rem' : '2rem'}, ${preview.place}, calc(100% - ${preview.image ? '4.25rem' : '2rem'}))` }"
        >
            <img v-if="preview.image" :src="preview.image" alt="" class="aspect-video w-full rounded-md border-2 border-white object-cover" />
            <span class="truncate text-shadow-sm">{{ preview.text }}</span>
        </span>
    </div>
</template>
