<script setup lang="ts">
import { XMediaLibrary } from '@/components/x/media-library';
import { sampleFiles } from './library';
</script>

<template>
    <XMediaLibrary :files="sampleFiles" :remember="false" class="w-full" />
</template>
