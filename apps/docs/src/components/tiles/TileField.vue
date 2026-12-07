<script setup lang="ts">
defineProps<{ label: string; value?: string }>();
</script>

<!-- A drawn form field, so the page does not need the real ones. -->
<template>
    <span class="flex w-4/5 flex-col gap-2 text-start">
        <span class="text-[0.8125rem] font-medium">{{ label }}</span>
        <span class="flex h-11.5 items-center gap-2.5 rounded-lg border border-border bg-card px-3.5"><slot />{{ value }}</span>
    </span>
</template>
