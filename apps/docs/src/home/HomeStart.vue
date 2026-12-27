<script setup lang="ts">
import { XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { people as cast } from '../components/media';
import { components } from '../site/catalog';
import CommandLine from '../site/CommandLine.vue';
import SiteEnding from '../site/SiteEnding.vue';
import SiteEndingPiece from '../site/SiteEndingPiece.vue';
</script>

<template>
    <div class="container-page py-32">
        <SiteEnding :label="`${components.length} components for Vue and Laravel`" title="Start your next project" text="Add only what a project needs. Set the brand in one file.">
            <template #pieces>
                <SiteEndingPiece corner="top-left" class="flex gap-2 p-3">
                    <span v-for="(digit, index) in ['4', '8', '2', '']" :key="index" :class="['flex h-11 w-9 items-center justify-center rounded-md border bg-card font-mono text-lg font-semibold', digit ? 'border-border-strong/60' : 'border-foreground']">{{ digit }}</span>
                </SiteEndingPiece>
                <SiteEndingPiece corner="bottom-left" class="flex min-w-47.5 flex-col gap-1.5 px-4 py-3.5">
                    <span class="flex items-center justify-between gap-4 text-xs text-muted-foreground">Invoice #1042<XBadge tone="success">Paid</XBadge></span><span class="text-[1.375rem] leading-tight font-semibold tracking-tight">$2,480.00</span>
                </SiteEndingPiece>
                <SiteEndingPiece corner="top-right" class="flex items-center gap-3 px-3.5 py-3"><span class="flex h-6 w-10 justify-end rounded-pill bg-(--glow) p-0.75"><span class="size-4.5 rounded-pill bg-white" /></span>Dark mode</SiteEndingPiece>
                <SiteEndingPiece corner="bottom-right" class="flex items-center gap-2.5 py-2.5 ps-2.5 pe-3.5"><XAvatarGroup size="xs" :people="[cast.ada, cast.tunde, cast.zainab]" />3 editing</SiteEndingPiece>
            </template>
            <div class="flex flex-wrap justify-center gap-3">
                <XButton as-child><RouterLink to="/docs">Get started</RouterLink></XButton>
                <XButton as-child severity="secondary"><RouterLink to="/components">Browse components</RouterLink></XButton>
            </div>
            <CommandLine command="npx dunarc init" />
        </SiteEnding>
    </div>
</template>
