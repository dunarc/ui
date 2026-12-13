<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library, folders } = useBrowserLibrary();
</script>

<template>
    <XMediaLibrary :library="library" :folders="folders()" :remember="false" class="w-full" />
</template>
