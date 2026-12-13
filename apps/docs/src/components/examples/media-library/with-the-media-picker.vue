<script setup lang="ts">
import { ref } from 'vue';
import { type XMediaItem, XMediaPicker } from '@/components/x/media-picker';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const photos = ref<XMediaItem[]>([]);
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker v-model:items="photos" :library="library" label="Listing photos" variant="featured" :max="5" />
    </div>
</template>
