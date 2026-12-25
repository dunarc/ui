<script setup lang="ts">
import BrandLogo from '../site/BrandLogo.vue';
import type { Brand } from '../site/brandLogos';

defineProps<{ title: string; text: string; logos?: Brand[] }>();
</script>

<!-- A picture of a feature, with its name and what it does below. The picture goes in the slot. -->
<template>
    <article class="flex flex-col overflow-hidden rounded-card border border-border bg-card">
        <div class="relative aspect-16/10 overflow-hidden border-b border-border bg-muted"><slot /></div>
        <div class="flex flex-col gap-1.25 px-5.5 pt-4.5 pb-5.5">
            <div class="flex min-h-7 items-center gap-1.5">
                <h3 class="flex-1 text-[1.0625rem] font-semibold tracking-tight">{{ title }}</h3>
                <BrandLogo v-for="logo in logos" :key="logo" :name="logo" tile class="size-7" />
            </div>
            <p class="text-sm leading-relaxed text-muted-foreground">{{ text }}</p>
        </div>
    </article>
</template>
