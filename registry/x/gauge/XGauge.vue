<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import type { XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { XNumberTicker } from '@/components/x/number-ticker';
import type { XGaugeBand } from './types';

const props = withDefaults(
    defineProps<{
        value: number;
        min?: number;
        max?: number;
        /** What is measured, for screen readers. */
        label: string;
        /** The value in words, such as "72 percent". */
        valueText?: string;
        tone?: XTone;
        /** Picks the tone from the value, lowest band first. */
        bands?: XGaugeBand[];
        class?: HTMLAttributes['class'];
    }>(),
    { min: 0, max: 100, tone: 'primary' },
);

const ARC = 'M 20 100 A 80 80 0 0 1 180 100';
const strokeClass: Record<XTone, string> = {
    neutral: 'stroke-muted-foreground',
    primary: 'stroke-primary-ink',
    success: 'stroke-success-ink',
    warning: 'stroke-warning',
    danger: 'stroke-destructive-ink',
    info: 'stroke-info-ink',
};

const clamped = computed(() => Math.min(props.max, Math.max(props.min, props.value)));
const percent = computed(() => ((clamped.value - props.min) / (props.max - props.min || 1)) * 100);
const currentTone = computed(() => props.bands?.find((band) => clamped.value <= band.until)?.tone ?? props.tone);

// Starts empty, so the arc sweeps in.
const ready = ref(false);

onMounted(() => requestAnimationFrame(() => (ready.value = true)));
</script>

<template>
    <div
        role="meter"
        :aria-label="label"
        :aria-valuenow="clamped"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-valuetext="valueText"
        :class="cn('x-gauge relative w-full max-w-56', props.class)"
    >
        <svg viewBox="0 0 200 108" fill="none" stroke-width="14" stroke-linecap="round" aria-hidden="true" class="w-full">
            <path :d="ARC" class="stroke-muted" />
            <path
                v-if="percent > 0"
                :d="ARC"
                pathLength="100"
                stroke-dasharray="100 200"
                :stroke-dashoffset="ready ? 100 - percent : 100"
                :class="cn('transition-[stroke-dashoffset,stroke] duration-(--x-motion-duration-slow) ease-motion motion-reduce:transition-none', strokeClass[currentTone])"
            />
        </svg>
        <div class="absolute inset-x-0 bottom-0 flex flex-col items-center text-center">
            <slot :tone="currentTone"><XNumberTicker :value="`${Math.round(percent)}%`" class="text-2xl font-semibold" /></slot>
        </div>
    </div>
</template>
