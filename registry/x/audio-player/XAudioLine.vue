<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { formatTime, useScrub } from '@/components/x/playlist';
import { fitPeaks } from './peaks';

/** Where the sound is: its shape in bars, or a plain line without `peaks`. */
const props = defineProps<{
    time: number;
    length: number;
    playing: boolean;
    peaks?: number[];
    /** How many bars. */
    bars?: number;
    step: number;
    label: string;
    /** `{time}` and `{length}` are filled in. */
    position: string;
    class?: HTMLAttributes['class'];
}>();

const emit = defineEmits<{ seek: [seconds: number] }>();

const heights = computed(() => (props.peaks ? fitPeaks(props.peaks, props.bars ?? 60).map((peak) => `${Math.round(10 + peak * 90)}%`) : []));
const rest = computed(() => (props.length ? 100 - Math.min(100, (props.time / props.length) * 100) : 100));

const { dragging, on } = useScrub({
    value: () => props.time,
    max: () => props.length,
    step: () => props.step,
    change: (value) => emit('seek', value),
});

// The browser says where it is four times a second, so the edge glides between two of those.
const played = computed(() => ({
    clipPath: `inset(0 ${rest.value}% 0 0)`,
    transition: props.playing && !dragging.value ? 'clip-path 0.25s linear' : 'none',
}));
const said = computed(() => props.position.replace('{time}', formatTime(props.time)).replace('{length}', formatTime(props.length)));
</script>

<template>
    <div
        role="slider"
        tabindex="0"
        :aria-label="label"
        aria-valuemin="0"
        :aria-valuemax="Math.round(length)"
        :aria-valuenow="Math.round(time)"
        :aria-valuetext="said"
        :class="cn('relative w-full cursor-pointer touch-pan-y rounded-sm select-none before:absolute before:inset-x-0 before:-inset-y-2.5', focusClass, peaks ? 'h-14' : 'h-1', props.class)"
        v-on="on"
    >
        <template v-if="peaks">
            <span
                v-for="layer in 2"
                :key="layer"
                aria-hidden="true"
                :class="['pointer-events-none absolute inset-0 flex items-center gap-[3px] *:min-w-0 *:flex-1 *:rounded-pill *:bg-current', layer === 1 && 'opacity-30']"
                :style="layer === 2 ? played : undefined"
            >
                <i v-for="(height, index) in heights" :key="index" :style="{ height }" />
            </span>
        </template>
        <span v-else aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden rounded-pill">
            <span class="absolute inset-0 bg-current opacity-15" />
            <span class="absolute inset-0 bg-current" :style="played" />
        </span>
    </div>
</template>
