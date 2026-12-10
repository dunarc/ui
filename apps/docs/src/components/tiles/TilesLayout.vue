<script setup lang="ts">
import { Monitor, Smartphone } from '@dunarc/icons';

defineProps<{ name: string }>();

const box = 'rounded-md border border-border bg-muted';
</script>

<template>
    <span v-if="name === 'app-logo'" class="flex items-center gap-2.5 text-lg font-semibold"><span class="size-7 rounded-[0.5rem] bg-primary" />Acme</span>
    <span v-else-if="name === 'code-block'" class="rounded-lg border border-border bg-card px-4.5 py-3.5 text-start font-mono text-xs leading-relaxed"><span class="text-info-ink">&lt;XButton&gt;</span><br />&nbsp;&nbsp;Save<br /><span class="text-info-ink">&lt;/XButton&gt;</span></span>
    <span v-else-if="name === 'grid-container'" class="grid w-3/5 grid-cols-3 gap-2"><span v-for="cell in 6" :key="cell" :class="[box, 'h-10']" /></span>
    <span v-else-if="name === 'max-width-container'" class="flex h-20 w-3/4 justify-center border-x border-dashed border-border-strong"><span :class="[box, 'w-1/2']" /></span>
    <span v-else-if="name === 'media-query'" class="flex items-end gap-4"><Monitor class="size-10" :stroke-width="1.25" /><Smartphone class="size-6 text-muted-foreground" :stroke-width="1.5" /></span>
    <span v-else-if="name === 'scroll-area'" class="flex h-24 w-1/2 gap-3 overflow-hidden rounded-lg border border-border bg-card p-3"><span class="flex flex-1 flex-col gap-2.5"><span v-for="line in 6" :key="line" class="h-2 shrink-0 rounded-pill bg-border" /></span><span class="h-1/2 w-1.5 rounded-pill bg-border-strong" /></span>
    <span v-else-if="name === 'separator'" class="flex w-3/5 items-center gap-3 text-muted-foreground"><span class="h-px flex-1 bg-border-strong" />or<span class="h-px flex-1 bg-border-strong" /></span>
    <span v-else-if="name === 'spacer'" class="flex w-1/2 flex-col items-center"><span :class="[box, 'h-7 w-full']" /><span class="h-9 border-s border-dashed border-border-strong" /><span :class="[box, 'h-7 w-full']" /></span>
    <span v-else-if="name === 'typography'" class="text-[2.75rem] font-semibold tracking-tighter">Aa</span>
</template>
