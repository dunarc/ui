<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

defineProps<{
    name: string;
    src?: string | null;
    /** Shown in place of initials while there is no picture, such as a building for a logo. */
    icon?: Component;
    /** 0 to 100 while uploading. */
    progress?: number | null;
    saved?: boolean;
    invalid?: boolean;
    decorative?: boolean;
    class?: HTMLAttributes['class'];
}>();
</script>

<!-- The size and corners come from class, so the ring, tick and outline follow them. -->
<template>
    <span :class="cn('relative inline-flex shrink-0 rounded-full', invalid && 'outline-2 outline-offset-3 outline-destructive', $props.class)">
        <span v-if="icon && !src" class="flex size-full items-center justify-center rounded-[inherit] bg-muted text-muted-foreground" aria-hidden="true">
            <XIcon tone :icon="icon" class="size-[38%]" />
        </span>
        <XAvatar v-else :name="name" :src="src" :decorative="decorative" :class="cn('size-full rounded-[inherit] text-[length:inherit]', progress != null && 'opacity-40')" />
        <svg v-if="progress != null" class="pointer-events-none absolute -inset-1 size-[calc(100%+0.5rem)] -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="48.5" fill="none" stroke="var(--border)" stroke-width="3" vector-effect="non-scaling-stroke" />
            <circle
                cx="50"
                cy="50"
                r="48.5"
                fill="none"
                stroke="var(--foreground)"
                stroke-width="3"
                stroke-linecap="round"
                pathLength="100"
                :stroke-dasharray="`${Math.max(0, Math.min(100, progress))} 100`"
                vector-effect="non-scaling-stroke"
                class="transition-[stroke-dasharray] duration-300 motion-reduce:transition-none"
            />
        </svg>
        <span v-if="saved" class="absolute -end-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full bg-success text-success-foreground ring-3 ring-[color:var(--x-avatar-surface,var(--background))]" aria-hidden="true">
            <XIcon name="check" class="size-3.5" :stroke-extra="0.5" />
        </span>
        <slot />
    </span>
</template>
