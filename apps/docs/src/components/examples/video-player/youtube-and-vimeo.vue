<script setup lang="ts">
import { ref } from 'vue';
import { XVideoChapters, XVideoPlayer } from '@/components/x/video-player';

const time = ref(0);
const playing = ref(false);
const chapters = [
    { start: 0, title: 'Opening' },
    { start: 317, title: 'Halfway' },
    { start: 515, title: 'Last two minutes' },
];
</script>

<template>
    <div class="flex w-full max-w-xl flex-col gap-4">
        <XVideoPlayer
            v-model:time="time"
            v-model:playing="playing"
            src="https://www.youtube.com/watch?v=aqz-KE-bpKQ"
            title="Big Buck Bunny"
            poster="/media/big-buck-bunny.webp"
            :length="635"
        />
        <XVideoChapters v-model:time="time" v-model:playing="playing" variant="chips" :chapters="chapters" />
    </div>
</template>
