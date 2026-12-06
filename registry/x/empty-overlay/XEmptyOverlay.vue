<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue';
import { XEmptyState } from '@/components/x/empty-state';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{ title: string; description?: string; icon?: Component; class?: HTMLAttributes['class'] }>();

defineSlots<{ /** A faint sketch of the missing content. */ default?: () => unknown; action?: () => unknown }>();
</script>

<template>
    <div :class="cn('x-empty-overlay relative flex min-h-64 flex-1 flex-col', props.class)">
        <div class="x-empty-overlay__ghost pointer-events-none flex min-h-0 flex-1 flex-col select-none" aria-hidden="true" inert><slot /></div>
        <div class="absolute inset-0 z-1 flex items-center justify-center px-4">
            <XEmptyState variant="compact" :icon="icon" :title="title" :description="description" class="x-empty-overlay__copy relative p-6">
                <template v-if="$slots.action" #action><slot name="action" /></template>
            </XEmptyState>
        </div>
    </div>
</template>

<style scoped>
/* A still preview, faded out behind the message. The shimmer is kept for loading, so an empty card never looks stuck. */
.x-empty-overlay__ghost {
    opacity: 0.7;
    mask-image: linear-gradient(to bottom, black 35%, rgb(0 0 0 / 0.25));
}

.x-empty-overlay__ghost :deep(.x-skeleton)::after {
    display: none;
}

/* Clears the area behind the message so it stays readable. */
.x-empty-overlay__copy::before {
    content: '';
    position: absolute;
    inset: -1.5rem -2.5rem;
    z-index: -1;
    background: radial-gradient(closest-side, var(--card) 55%, color-mix(in oklab, var(--card) 0%, transparent));
}
</style>
