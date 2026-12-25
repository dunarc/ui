<script setup lang="ts">
import type { Component } from 'vue';

/* A thing an admin can do for someone, as a button that says what it does. */
defineProps<{ icon: Component; title: string; text: string }>();
</script>

<template>
    <button
        type="button"
        class="flex flex-col items-start gap-1.5 rounded-xl border border-border px-3.5 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
    >
        <component
            :is="icon"
            class="size-4 text-primary-ink"
            aria-hidden="true"
        />
        <span class="text-[0.84375rem] font-medium">{{ title }}</span>
        <span class="text-xs text-muted-foreground">{{ text }}</span>
    </button>
</template>
