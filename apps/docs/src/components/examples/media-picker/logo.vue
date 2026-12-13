<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { logoFiles, sampleFiles, useBrowserLibrary } from './library';

const { library } = useBrowserLibrary([...logoFiles, ...sampleFiles]);
const logo = ref<XMediaItem[]>([{ id: 'kola-logo', name: 'Kola logo', url: '/images/kola-logo.svg' }]);
</script>

<template>
    <XMediaPicker v-model:items="logo" :library="library" label="Shop logo" variant="logo" pick-label="Choose a logo" />
</template>
