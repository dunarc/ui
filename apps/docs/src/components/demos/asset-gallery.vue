<script setup lang="ts">
import { ref } from 'vue';
import { XAssetGallery, type XAsset } from '@/components/x/asset-gallery';
import { homePhotos } from '../media';

const files = ref<XAsset[]>([
    { id: 1, name: 'Front of the house.webp', url: homePhotos.front, size: '103 KB', badge: 'Main', removable: true },
    { id: 2, name: 'Contract.pdf', url: '/sample.pdf', size: '1.2 MB', downloadUrl: '/sample.pdf' },
    { id: 3, name: 'Accounts.xlsx', url: '/sample.pdf', size: '18 KB' },
]);
</script>

<template>
    <XAssetGallery class="w-full" :items="files" @remove="files = files.filter((file) => file.id !== $event.id)" />
</template>
