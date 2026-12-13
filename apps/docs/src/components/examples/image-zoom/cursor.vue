<script setup lang="ts">
import { XImageZoom } from '@/components/x/image-zoom';
import { shopPhotos } from '../../media';

const photo = shopPhotos.watch;
const cursors = ['zoom', 'crosshair', 'none', 'default'] as const;
</script>

<template>
    <div class="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
        <figure v-for="cursor in cursors" :key="cursor" class="flex flex-col gap-2">
            <XImageZoom :src="photo" alt="" :cursor="cursor" :zoom="3" class="aspect-square rounded-card" />
            <figcaption class="text-center font-mono text-xs text-muted-foreground">{{ cursor }}</figcaption>
        </figure>
    </div>
</template>
