<script setup lang="ts">
import { XImageZoom } from '@/components/x/image-zoom';
import { foodPhotos } from '../../media';

const photo = foodPhotos.jollof;
</script>

<template>
    <XImageZoom :src="photo" alt="Jollof rice with grilled fish and skewers" trigger="click" :zoom="2.5" class="aspect-video w-full max-w-lg rounded-card" />
</template>
