<script setup lang="ts">
import { ref } from 'vue';
import { XVideoChapters, XVideoPlayer } from '@/components/x/video-player';
import { homePhotos, lesson as files } from '../../media';

const time = ref(0);
const playing = ref(false);
const lesson = files.sources;
const chapters = files.chapters;
const poster = homePhotos.front;
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-4">
        <XVideoPlayer v-model:time="time" v-model:playing="playing" :src="lesson" title="How to photograph a home" :poster="poster" :chapters="chapters" />
        <XVideoChapters v-model:time="time" v-model:playing="playing" :chapters="chapters" />
    </div>
</template>
