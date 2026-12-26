<script setup lang="ts">
import { XVideoPlayer } from '@/components/x/video-player';
import { homePhotos, lesson as files } from '../../media';

const lesson = files.sources;
const poster = homePhotos.bedroom;
</script>

<template>
    <div class="w-full max-w-xl">
        <XVideoPlayer :src="lesson" title="How to photograph a home" :poster="poster" :resume="36" />
    </div>
</template>
