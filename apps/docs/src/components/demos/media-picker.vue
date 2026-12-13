<script setup lang="ts">
import { ref } from 'vue';
import { type XMediaItem, XMediaPicker } from '@/components/x/media-picker';
import { useBrowserLibrary } from '../examples/media-library/library';
import { library as photos } from '../examples/media-picker/library';

// The add tile opens the media library chooser. Uploads stay in this page.
const { library } = useBrowserLibrary();
const items = ref<XMediaItem[]>(photos.slice(0, 3).map((photo, index) => ({ ...photo, isPrimary: index === 0 })));
</script>

<template>
    <div class="w-full max-w-md">
        <XMediaPicker v-model:items="items" :library="library" label="Photos" variant="featured" :max="6" />
    </div>
</template>
