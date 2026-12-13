<script setup lang="ts">
import { XAssetGallery, type XAsset } from '@/components/x/asset-gallery';
import { homePhotos } from '../../media';

const photos: XAsset[] = [
    { id: 1, name: 'Living room.webp', url: homePhotos.livingRoom, size: '148 KB' },
    { id: 2, name: 'Kitchen.webp', url: homePhotos.kitchen, size: '106 KB' },
    { id: 3, name: 'Bedroom.webp', url: homePhotos.bedroom, size: '130 KB' },
];
</script>

<template>
    <XAssetGallery class="w-full" :items="photos" zoom />
</template>
