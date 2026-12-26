<script setup lang="ts">
import { ref } from 'vue';
import { XVideoPlayer, XVideoTranscript } from '@/components/x/video-player';
import { homePhotos, lesson } from '../../media';

const time = ref(0);
const playing = ref(false);
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-4">
        <XVideoPlayer v-model:time="time" v-model:playing="playing" :src="lesson.sources" title="How to photograph a home" :poster="homePhotos.kitchen" />
        <XVideoTranscript v-model:time="time" v-model:playing="playing" src="/media/lesson.en.vtt" />
    </div>
</template>
