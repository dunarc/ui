<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** From 0 to `max`. Anything outside is clamped. */
        value: number;
        max?: number;
        tone?: 'primary' | 'success' | 'danger';
        size?: 'sm' | 'md';
        /** A moving shine, while work is still running. */
        active?: boolean;
        /** What is progressing, for screen readers. */
        label: string;
        class?: HTMLAttributes['class'];
    }>(),
    { max: 100, tone: 'primary', size: 'md', ...xConfig.components.progress },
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
            :class="cn('relative block h-full overflow-hidden rounded-full transition-[width] duration-(--x-motion-duration-slow) ease-motion motion-reduce:transition-none', toneClass[tone], active && 'x-progress--active')"
            :style="{ width: `${(clamped / max) * 100}%` }"
        />
    </ProgressRoot>
</template>

<style scoped>
.x-progress--active::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--card) 45%, transparent), transparent);
    translate: -100%;
    animation: x-progress-shine 1.4s ease-in-out infinite;
}

@keyframes x-progress-shine {
    to {
        translate: 100%;
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-progress--active::after {
        animation: none;
    }
}
</style>
