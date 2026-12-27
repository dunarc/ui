<script setup lang="ts">
import SiteGlow from './SiteGlow.vue';

defineProps<{ label: string; title: string; text: string }>();
</script>

<!-- The last section of a page. The `pieces` slot holds four SiteEndingPiece, one for each corner. -->
<template>
    <section class="relative isolate flex flex-col items-center gap-6.5 overflow-hidden rounded-[2rem] border border-border bg-card/50 px-6 py-24 text-center">
        <SiteGlow class="inset-0" :blur="70" :bands="[{ left: -8, width: 34, opacity: 0.26 }, { left: 78, width: 34, opacity: 0.28 }, { left: 40, width: 26, opacity: 0.18 }]" />
        <div class="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(var(--grid)_1px,transparent_1px),linear-gradient(90deg,var(--grid)_1px,transparent_1px)] bg-size-[44px_44px] bg-center mask-[radial-gradient(ellipse_60%_70%_at_50%_50%,#000,transparent)] [--grid:color-mix(in_srgb,var(--foreground)_6%,transparent)]" aria-hidden="true" />
        <div class="pointer-events-none absolute inset-0 hidden text-start [content-visibility:auto] xl:block" aria-hidden="true"><slot name="pieces" /></div>

        <p class="inline-flex min-h-8 items-center rounded-pill border border-border bg-card/70 px-3 text-[0.8125rem] text-foreground/80">{{ label }}</p>
        <h2 class="text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance">{{ title }}</h2>
        <p class="max-w-115 text-lg leading-[1.55] text-pretty text-foreground/80">{{ text }}</p>
        <slot />
    </section>
</template>
