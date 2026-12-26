<script setup lang="ts">
import { computed, ref } from 'vue';
import { XAudioPlayer } from '@/components/x/audio-player';
import { XPlaylist } from '@/components/x/playlist';
import { mediaFiles, placePhotos, shopPhotos } from '../../media';

const current = ref(0);
const playing = ref(false);

const tunes = [
    { title: 'Doors open', src: mediaFiles.shopJingle, cover: placePhotos.street, time: 16 },
    { title: 'Market day', src: mediaFiles.marketTune, cover: shopPhotos.ankara, time: 26 },
];
const tune = computed(() => tunes[current.value]!);
</script>

<template>
    <div class="w-full max-w-xl">
        <XAudioPlayer
            v-model:playing="playing"
            :src="tune.src"
            :title="tune.title"
            description="Kola Stores"
            :cover="tune.cover"
            @end="current = (current + 1) % tunes.length"
        >
            <XPlaylist v-model="current" v-model:playing="playing" :items="tunes" />
        </XAudioPlayer>
    </div>
</template>
