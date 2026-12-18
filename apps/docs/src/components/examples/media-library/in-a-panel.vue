<script setup lang="ts">
import { computed } from 'vue';
import { XMediaLibrary } from '@/components/x/media-library';
import { sampleFiles, useBrowserLibrary } from './library';

// Files shared in a comment carry a badge, so they stand out from plain uploads.
const { library } = useBrowserLibrary(sampleFiles.map((file) => (file.id === 102 ? { ...file, badge: 'In a comment' } : file)));
const totalSize = computed(() => sampleFiles.reduce((sum, file) => sum + (file.size ?? 0), 0));
</script>

<template>
    <XMediaLibrary :library="library" variant="panel" :total-size="totalSize" :labels="{ add: 'Upload files', search: 'Search files' }" :remember="false" class="w-full" />
</template>
