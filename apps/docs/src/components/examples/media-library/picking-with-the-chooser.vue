<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XMediaChooser, type XMediaFile } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const open = ref(false);
const chosen = ref<XMediaFile[]>([]);
</script>

<template>
    <div class="flex flex-col items-center gap-4">
        <XButton @click="open = true">Choose photos</XButton>
        <ul v-if="chosen.length" class="flex flex-wrap justify-center gap-2">
            <li v-for="file in chosen" :key="file.id"><img :src="file.thumbUrl ?? file.url" :alt="file.alt ?? file.name" class="size-16 rounded-lg object-cover" /></li>
        </ul>
        <XMediaChooser v-model:open="open" :library="library" accept="image/*" :max="4" :max-size="20" @pick="chosen = $event" />
    </div>
</template>
