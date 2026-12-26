<script setup lang="ts">
import { computed, ref } from 'vue';
import { XVideoPlayer } from '@/components/x/video-player';
import { homePhotos, lesson as files, mediaFiles } from '../../media';

const current = ref(0);
const lessons = [
    { title: 'A walk through the house', src: mediaFiles.houseTour, image: homePhotos.livingRoom },
    { title: 'How to photograph a home', src: files.sources, image: homePhotos.kitchen },
];
const lesson = computed(() => lessons[current.value]!);
</script>

<template>
    <div class="w-full max-w-xl">
        <XVideoPlayer
            :src="lesson.src"
            :title="lesson.title"
            :poster="lesson.image"
            :next="lessons[current + 1]"
            @next="current++"
        />
    </div>
</template>
