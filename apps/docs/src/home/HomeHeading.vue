<script setup lang="ts">
defineProps<{ title: string; text: string }>();
</script>

<template>
    <div class="container-page mb-11 flex flex-col items-center gap-3.5 text-center">
        <h2 class="max-w-180 text-[clamp(1.875rem,4vw,2.75rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-balance">{{ title }}</h2>
        <p class="max-w-140 text-[1.0625rem] leading-[1.55] text-pretty text-muted-foreground">{{ text }}</p>
    </div>
</template>
