<script setup lang="ts">
import { ref } from 'vue';
import { XVideoChapters, XVideoPlayer } from '@/components/x/video-player';
import { homePhotos, lesson } from '../media';

const time = ref(0);
const playing = ref(false);
</script>

<template>
    <div class="flex w-full max-w-2xl flex-col gap-5">
        <XVideoPlayer
            v-model:time="time"
            v-model:playing="playing"
            title="How to photograph a home"
            :src="lesson.sources"
            :poster="homePhotos.front"
            :length="60"
            :tracks="lesson.captions"
            :chapters="lesson.chapters"
        />
        <div class="flex flex-col gap-1">
            <p class="text-sm text-muted-foreground">Lesson 3 of 8</p>
            <p class="text-2xl font-semibold">How to photograph a home</p>
        </div>
        <XVideoChapters v-model:time="time" v-model:playing="playing" :chapters="lesson.chapters" />
    </div>
</template>
