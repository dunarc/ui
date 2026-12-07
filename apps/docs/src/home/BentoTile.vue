<script setup lang="ts">
defineProps<{ title: string; text: string }>();
</script>

<template>
    <div class="relative isolate flex min-w-0 flex-col gap-5 overflow-hidden rounded-[1.75rem] border border-border bg-card bg-linear-to-br from-foreground/5 to-transparent to-70% p-7 max-sm:p-5 md:col-span-2">
        <div class="flex flex-col gap-2">
            <h3 class="text-[1.375rem] leading-tight font-semibold tracking-tight">{{ title }}</h3>
            <p class="text-[0.9375rem] leading-normal text-pretty text-muted-foreground">{{ text }}</p>
        </div>
        <slot />
    </div>
</template>
