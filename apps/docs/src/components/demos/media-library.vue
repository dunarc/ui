<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from '../examples/media-library/library';

// Uploads stay in this page, so drop your own files to try it.
const { library } = useBrowserLibrary();
</script>

<template>
    <XMediaLibrary :library="library" :max-size="100" :per-page="12" class="w-full" />
</template>
