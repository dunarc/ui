<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** From 0 to `max`. Anything outside is clamped. */
        value: number;
        max?: number;
        tone?: 'primary' | 'success' | 'danger';
        size?: 'sm' | 'md';
        /** What is progressing, for screen readers. */
        label: string;
        class?: HTMLAttributes['class'];
    }>(),
    { max: 100, tone: 'primary', size: 'md' },
);

const clamped = computed(() => Math.min(props.max, Math.max(0, props.value)));
const toneClass = { primary: 'bg-primary-ink', success: 'bg-success', danger: 'bg-destructive' };
</script>

<template>
    <ProgressRoot
        :model-value="clamped"
        :max="max"
        :aria-label="label"
        :class="cn('x-progress w-full overflow-hidden rounded-full bg-muted', size === 'sm' ? 'h-1.5' : 'h-2', props.class)"
    >
        <ProgressIndicator
            :class="cn('block h-full rounded-full transition-[width] motion-reduce:transition-none', toneClass[tone])"
            :style="{ width: `${(clamped / max) * 100}%` }"
        />
    </ProgressRoot>
</template>
