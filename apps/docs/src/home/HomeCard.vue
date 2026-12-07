<script setup lang="ts">
defineProps<{ title?: string }>();
</script>

<template>
    <div class="flex flex-col gap-3.5 rounded-card border border-border bg-card p-5">
        <p v-if="title" class="flex items-center justify-between gap-2 text-[0.9375rem] font-semibold">{{ title }}<slot name="aside" /></p>
        <slot />
    </div>
</template>
