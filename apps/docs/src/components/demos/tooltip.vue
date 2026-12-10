<script setup lang="ts">
import { Archive, Copy, Download, Printer, Star } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XKbd } from '@/components/x/kbd';
import { vTooltip, XTooltip } from '@/components/x/tooltip';

const actions = [
    { label: 'Copy link', icon: Copy },
    { label: 'Download PDF', icon: Download },
    { label: 'Print', icon: Printer },
    { label: 'Archive', icon: Archive },
];
</script>

<template>
    <div class="flex gap-2">
        <XButton v-for="action in actions" :key="action.label" v-tooltip="action.label" icon severity="secondary" :aria-label="action.label"><component :is="action.icon" class="size-4" :stroke-width="1.5" /></XButton>
        <XTooltip text="Add to favourites">
            <template #trailing><XKbd>S</XKbd></template>
            <XButton icon severity="secondary" aria-label="Add to favourites"><Star class="size-4" :stroke-width="1.5" /></XButton>
        </XTooltip>
    </div>
</template>
