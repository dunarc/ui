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
        /** Any CSS colour in place of the tone, such as a project's own colour. */
        color?: string;
        size?: 'sm' | 'md';
        /** A bar, a ring such as beside a figure, or one block for each of `max`, such as seats. */
        variant?: 'bar' | 'ring' | 'blocks';
        /** A moving shine, while work is still running. */
        active?: boolean;
        /** What is progressing, for screen readers. */
        label: string;
        class?: HTMLAttributes['class'];
    }>(),
    { max: 100, tone: 'primary', size: 'md', variant: 'bar', ...xConfig.components.progress },
);

const clamped = computed(() => Math.min(props.max, Math.max(0, props.value)));
const toneClass = { primary: 'bg-primary-ink', success: 'bg-success', danger: 'bg-destructive' };
const ringToneClass = { primary: 'text-primary-ink', success: 'text-success', danger: 'text-destructive' };

/** The ring's circle, 20 units round in a 48 unit box. */
const circumference = 2 * Math.PI * 20;
</script>

<template>
    <ProgressRoot
        v-if="variant === 'ring'"
        :model-value="clamped"
        :max="max"
        :aria-label="label"
        :class="cn('x-progress relative inline-grid shrink-0 place-items-center', size === 'sm' ? 'size-8' : 'size-12', props.class)"
    >
        <svg viewBox="0 0 48 48" class="size-full -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r="20" fill="none" stroke-width="5" class="stroke-muted" />
            <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="currentColor"
                stroke-width="5"
                stroke-linecap="round"
                :stroke-dasharray="`${(clamped / max) * circumference} ${circumference}`"
                :class="cn('transition-[stroke-dasharray] duration-(--x-motion-duration-slow) ease-motion motion-reduce:transition-none', !color && ringToneClass[tone])"
                :style="color ? { color } : undefined"
            />
        </svg>
        <span v-if="$slots.default" class="absolute inset-0 grid place-items-center text-xs font-medium tabular-nums"><slot /></span>
    </ProgressRoot>
    <ProgressRoot
        v-else-if="variant === 'blocks'"
        :model-value="clamped"
        :max="max"
        :aria-label="label"
        :class="cn('x-progress grid w-full gap-0.75', props.class)"
        :style="{ gridTemplateColumns: `repeat(${Math.max(1, Math.round(max))}, minmax(0, 1fr))` }"
    >
        <span
            v-for="block in Math.max(1, Math.round(max))"
            :key="block"
            aria-hidden="true"
            :class="cn('rounded-xs transition-colors duration-(--x-motion-duration-slow) motion-reduce:transition-none', size === 'sm' ? 'h-1.5' : 'h-2', block > clamped ? 'bg-border-strong' : !color && toneClass[tone])"
            :style="block <= clamped && color ? { background: color } : undefined"
        />
    </ProgressRoot>
    <ProgressRoot
        v-else
        :model-value="clamped"
        :max="max"
        :aria-label="label"
        :class="cn('x-progress w-full overflow-hidden rounded-full bg-muted', size === 'sm' ? 'h-1.5' : 'h-2', props.class)"
    >
        <ProgressIndicator
            :class="cn('relative block h-full overflow-hidden rounded-full transition-[width] duration-(--x-motion-duration-slow) ease-motion motion-reduce:transition-none', !color && toneClass[tone], active && 'x-progress--active')"
            :style="{ width: `${(clamped / max) * 100}%`, background: color }"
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
