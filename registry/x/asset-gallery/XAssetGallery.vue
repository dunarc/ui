<script setup lang="ts">
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { XImageZoom } from '@/components/x/image-zoom';
import { cn } from '@/components/x/lib/utils';
import { assetKind, type XAsset } from './assets';
import XAssetViewer from './XAssetViewer.vue';
import XPdfThumb from './XPdfThumb.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        items: XAsset[];
        size?: 'sm' | 'md' | 'lg';
        /** Pictures zoom in a little where the pointer is. A number sets how far, such as 1.5. Off unless you ask for it. */
        zoom?: boolean | number;
        class?: HTMLAttributes['class'];
    }>(),
    { size: 'md', zoom: false },
);

const zoomLevel = computed(() => (typeof props.zoom === 'number' ? props.zoom : 1.3));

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
                <XImageZoom v-if="assetKind(item) === 'image'" area="li" :zoom="zoomLevel" :disabled="zoom === false" class="absolute inset-0 size-full">
                    <img :src="item.url" alt="" loading="lazy" class="size-full object-cover" />
                </XImageZoom>
                <XPdfThumb v-else-if="assetKind(item) === 'pdf'" :url="item.url" />
                <XIcon tone name="file" v-else class="size-8 text-muted-foreground" />
                <XBadge v-if="item.badge" class="absolute bottom-2 left-2 bg-card text-foreground">{{ item.badge }}</XBadge>
            </span>
            <span class="flex items-center gap-1 py-2 pr-1.5 pl-3">
                <span class="min-w-0 flex-1">
                    <span class="block truncate text-sm font-medium" :title="item.name">{{ item.name }}</span>
                    <span v-if="item.size" class="block text-xs text-muted-foreground">{{ item.size }}</span>
                </span>
                <XButton v-if="item.downloadUrl" as-child icon severity="neutral" scheme="ghost" class="relative z-2 size-8" :aria-label="`Download ${item.name}`"><a :href="item.downloadUrl" download><XIcon name="download" class="size-4" /></a></XButton>
                <XButton v-if="item.removable" icon severity="neutral" scheme="ghost" class="relative z-2 size-8" :aria-label="`Remove ${item.name}`" @click="$emit('remove', item)"><XIcon name="delete" class="size-4" /></XButton>
            </span>
        </li>
    </ul>
    <XAssetViewer v-model:open="open" v-model:index="index" :items="items" />
</template>
