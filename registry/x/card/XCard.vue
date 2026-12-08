<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        title?: string;
        description?: string;
        /** Heading level for the title. */
        titleAs?: 'h2' | 'h3' | 'h4';
        /** No padding around the content, for a table or an image. */
        flush?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { titleAs: 'h2' },
);

defineSlots<{ default?: () => unknown; /** Beside the title. */ actions?: () => unknown; footer?: () => unknown }>();
</script>

<template>
    <section :class="cn('x-card flex min-w-0 flex-col rounded-card border border-card-border bg-card text-card-foreground', props.class)">
        <div v-if="title || $slots.actions" class="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 p-5 sm:px-6">
            <div class="min-w-0">
                <component :is="titleAs" v-if="title" class="text-base leading-6 font-semibold">{{ title }}</component>
                <p v-if="description" class="mt-0.5 text-sm text-muted-foreground">{{ description }}</p>
            </div>
            <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2"><slot name="actions" /></div>
        </div>
        <div v-if="$slots.default" :class="cn('flex min-w-0 flex-1 flex-col', !flush && 'p-5 sm:px-6', !flush && (title || $slots.actions) && 'pt-0')"><slot /></div>
        <div v-if="$slots.footer" class="flex flex-wrap items-center gap-3 border-t border-border px-5 py-4 sm:px-6"><slot name="footer" /></div>
    </section>
</template>
