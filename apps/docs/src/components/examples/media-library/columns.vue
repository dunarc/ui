<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { useBrowserLibrary } from './library';

const { library } = useBrowserLibrary();
</script>

<template>
    <XMediaLibrary :library="library" :columns="{ base: 1, sm: 3, lg: 6 }" :remember="false" class="w-full" />
</template>
