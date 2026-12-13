<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XMediaChooser } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
const open = ref(false);
</script>

<template>
    <XButton @click="open = true">Add a photo</XButton>
    <XMediaChooser v-model:open="open" :library="library" accept="image/*" :sources="['url', 'stock']" />
</template>
