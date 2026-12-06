<script setup lang="ts">
import { Download, File as FileIcon, Trash2 } from '@lucide/vue';
import { ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { assetKind, type XAsset } from './assets';
import XAssetViewer from './XAssetViewer.vue';
import XPdfThumb from './XPdfThumb.vue';

const props = withDefaults(defineProps<{ items: XAsset[]; size?: 'sm' | 'md' | 'lg'; class?: HTMLAttributes['class'] }>(), { size: 'md' });

defineEmits<{ remove: [item: XAsset] }>();

const open = ref(false);
const index = ref(0);

/** Two per row on phones, then as many as fit. */
const sizeClass = {
    sm: 'sm:grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))]',
    md: 'sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]',
    lg: 'sm:grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]',
};

function show(position: number): void {
    index.value = position;
    open.value = true;
}
</script>

<template>
    <ul :class="cn('x-asset-gallery grid grid-cols-2 gap-3', sizeClass[size], props.class)">
        <li v-for="(item, position) in items" :key="item.id" class="relative min-w-0 overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-border-strong">
            <!-- The button covers the tile, with download and remove above it. -->
            <button type="button" :aria-label="`Open ${item.name}`" :class="cn('absolute inset-0 z-1 rounded-[inherit]', focusClass, 'focus-visible:-outline-offset-2')" @click="show(position)" />
            <span class="relative flex aspect-square items-center justify-center overflow-hidden bg-muted">
                <img v-if="assetKind(item) === 'image'" :src="item.url" alt="" loading="lazy" class="absolute inset-0 size-full object-cover" />
                <XPdfThumb v-else-if="assetKind(item) === 'pdf'" :url="item.url" />
                <FileIcon v-else class="size-8 text-muted-foreground" :stroke-width="1.5" />
                <XBadge v-if="item.badge" class="absolute bottom-2 left-2 bg-card text-foreground">{{ item.badge }}</XBadge>
            </span>
            <span class="flex items-center gap-1 py-2 pr-1.5 pl-3">
                <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-medium" :title="item.name">{{ item.name }}</span>
                    <span v-if="item.size" class="block text-xs text-muted-foreground">{{ item.size }}</span>
                </span>
                <XButton v-if="item.downloadUrl" as-child icon severity="neutral" scheme="ghost" class="relative z-2 size-8" :aria-label="`Download ${item.name}`"><a :href="item.downloadUrl" download><Download class="size-4" :stroke-width="1.5" /></a></XButton>
                <XButton v-if="item.removable" icon severity="neutral" scheme="ghost" class="relative z-2 size-8" :aria-label="`Remove ${item.name}`" @click="$emit('remove', item)"><Trash2 class="size-4" :stroke-width="1.5" /></XButton>
            </span>
        </li>
    </ul>
    <XAssetViewer v-model:open="open" v-model:index="index" :items="items" />
</template>
