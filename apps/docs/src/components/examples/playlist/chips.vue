<script setup lang="ts">
import { ref } from 'vue';
import { XPlaylist } from '@/components/x/playlist';
import { homePhotos } from '../../media';

const current = ref(1);
const rooms = [
    { title: 'Living room', description: 'Open the curtains first', image: homePhotos.livingRoom, time: 70 },
    { title: 'Kitchen', description: 'Clear the counters', image: homePhotos.kitchen, time: 68 },
    { title: 'Garden', description: 'In the last hour of sun', image: homePhotos.garden, time: 57 },
];
</script>

<template>
    <div class="w-full max-w-md">
        <XPlaylist v-model="current" variant="chips" :items="rooms" />
    </div>
</template>
