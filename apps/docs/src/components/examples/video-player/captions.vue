<script setup lang="ts">
import { XVideoPlayer } from '@/components/x/video-player';
</script>

<template>
    <div class="w-full max-w-xl">
        <XVideoPlayer
            src="/media/lesson-720.mp4"
            title="How to photograph a home"
            poster="/images/homes/living-room.webp"
            :tracks="[{ src: '/media/lesson.en.vtt', lang: 'en', label: 'English', default: true }]"
        />
    </div>
</template>
