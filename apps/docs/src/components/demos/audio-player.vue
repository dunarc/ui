<script setup lang="ts">
import { ref } from 'vue';
import { XAudioPlayer } from '@/components/x/audio-player';
import { XPlaylist } from '@/components/x/playlist';
import { mediaFiles, placePhotos, shopPhotos } from '../media';

const current = ref(0);
const playing = ref(false);

const tunes = [
    { title: 'Market day', src: mediaFiles.marketTune, cover: shopPhotos.ankara, time: 26 },
    { title: 'Low tide', src: mediaFiles.lagoonTune, cover: placePhotos.lagoon, time: 32 },
    { title: 'Doors open', src: mediaFiles.shopJingle, cover: placePhotos.street, time: 16 },
];
</script>

<template>
    <XAudioPlayer
        v-model:playing="playing"
        :src="tunes[current]!.src"
        :title="tunes[current]!.title"
        :cover="tunes[current]!.cover"
        :eyebrow="`Tune ${current + 1} of 3`"
        description="Played in the shop at Kola Stores"
        class="max-w-xl"
        @end="current = (current + 1) % tunes.length"
    >
        <XPlaylist v-model="current" v-model:playing="playing" :items="tunes" :labels="{ list: 'Tunes' }" />
    </XAudioPlayer>
</template>
