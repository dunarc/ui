<script setup lang="ts">
import { ref } from 'vue';
import { XAssetGallery, type XAsset } from '@/components/x/asset-gallery';

// A plain picture, in place of a real photo.
const photo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><path fill="#7c8a99" d="M0 0h800v500H0z"/><circle cx="400" cy="250" r="140" fill="white" opacity=".4"/></svg>')}`;

const files = ref<XAsset[]>([
    { id: 1, name: 'Front of the building.svg', url: photo, size: '240 KB', badge: 'Main', removable: true },
    { id: 2, name: 'Contract.pdf', url: '/sample.pdf', size: '1.2 MB', downloadUrl: '/sample.pdf' },
    { id: 3, name: 'Accounts.xlsx', url: '/sample.pdf', size: '18 KB' },
]);
</script>

<template>
    <XAssetGallery class="w-full" :items="files" @remove="files = files.filter((file) => file.id !== $event.id)" />
</template>
