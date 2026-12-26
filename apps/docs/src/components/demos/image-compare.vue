<script setup lang="ts">
import { XImageCompare } from '@/components/x/image-compare';
import { homePhotos } from '../media';
</script>

<template>
    <XImageCompare :before="homePhotos.livingRoomBefore" :after="homePhotos.livingRoom" after-alt="A bright living room with a grey sofa and tall plants" :ratio="1.6" class="max-w-2xl" />
</template>
