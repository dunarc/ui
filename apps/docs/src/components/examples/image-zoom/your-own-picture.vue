<script setup lang="ts">
import { XImageZoom } from '@/components/x/image-zoom';
import { placePhotos } from '../../media';

const photo = placePhotos.lekkiBridge;
</script>

<template>
    <XImageZoom class="aspect-square w-full max-w-xs rounded-lg">
        <img :src="photo" alt="The Lekki bridge at night" loading="lazy" class="size-full object-cover" />
    </XImageZoom>
</template>
