<script setup lang="ts">
import { ref } from 'vue';
import { XPlaylist } from '@/components/x/playlist';

const current = ref(2);
const playing = ref(false);

const lessons = [
    { title: 'Why photos matter', time: 250, done: true },
    { title: 'What you need', time: 205, done: true },
    { title: 'How to photograph a home', time: 300 },
    { title: 'Editing on your phone', time: 400 },
    { title: 'Your first paid job', time: 495, locked: true },
];
</script>

<template>
    <XPlaylist v-model="current" v-model:playing="playing" :items="lessons" :labels="{ list: 'Lessons' }" class="max-w-md rounded-card border border-border bg-card p-2" />
</template>
