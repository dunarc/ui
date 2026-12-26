<script setup lang="ts">
import { XVideoPlayer } from '@/components/x/video-player';
</script>

<template>
    <div class="w-full max-w-xl">
        <XVideoPlayer
            title="How to photograph a home"
            poster="/images/homes/kitchen.webp"
            :src="[
                { src: '/media/lesson-720.mp4', height: 720 },
                { src: '/media/lesson-360.mp4', height: 360 },
            ]"
        />
    </div>
</template>
