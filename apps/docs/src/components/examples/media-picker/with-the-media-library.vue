<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const photos = ref<XMediaItem[]>([]);
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker v-model:items="photos" :library="library" label="Photos" variant="featured" :max="5" :max-size="20" pick-label="Choose from the library" />
    </div>
</template>
