<script setup lang="ts">
import type { Component } from 'vue';

/* The top of a card on the overview: an icon, a title with a line under it, and buttons at the end. */
defineProps<{ icon: Component; title: string; note?: string }>();
</script>

<template>
    <div class="flex items-center gap-x-3 gap-y-3.5 max-md:flex-wrap">
        <span
            class="grid size-9 shrink-0 place-items-center rounded-md bg-muted"
        >
            <component :is="icon" class="size-4.5" aria-hidden="true" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col">
            <h2 class="text-[0.96875rem] leading-snug font-semibold">
                {{ title }}
            </h2>
            <p v-if="note" class="text-[0.8125rem] text-muted-foreground">
                {{ note }}
            </p>
        </div>
        <slot />
    </div>
</template>
