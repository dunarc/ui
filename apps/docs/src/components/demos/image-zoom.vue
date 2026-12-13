<script setup lang="ts">
import { XImageZoom } from '@/components/x/image-zoom';
import { foodPhotos, placePhotos } from '../media';
</script>

<template>
    <div class="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <figure class="flex flex-col gap-2">
            <XImageZoom :src="placePhotos.lagosIsland" alt="Lagos Island from the air, by the lagoon" class="aspect-4/3 rounded-card" />
            <figcaption class="text-sm text-muted-foreground">Hover to zoom</figcaption>
        </figure>
        <figure class="flex flex-col gap-2">
            <XImageZoom :src="foodPhotos.fruitMarket" alt="Fruit and vegetables piled high at a market stall" trigger="click" :zoom="2.5" class="aspect-4/3 rounded-card" />
            <figcaption class="text-sm text-muted-foreground">Click to zoom, and again to zoom out</figcaption>
        </figure>
    </div>
</template>
