<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { library } from './library';

const photos = ref<XMediaItem[]>(library.slice(0, 3));
</script>

<template>
    <div class="w-full max-w-md">
        <XMediaPicker label="Room photos" :items="photos" :max="3" hint="Three photos at most. Remove one to choose another." @remove="(id) => (photos = photos.filter((photo) => photo.id !== id))" />
    </div>
</template>
