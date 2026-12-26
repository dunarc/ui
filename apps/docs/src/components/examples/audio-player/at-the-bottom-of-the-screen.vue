<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XAudioPlayer } from '@/components/x/audio-player';

const shown = ref(true);
</script>

<template>
    <div class="relative flex h-96 w-full items-center justify-center">
        <XButton v-if="!shown" scheme="outline" @click="shown = true">Show the bar</XButton>
        <XAudioPlayer v-if="shown" variant="bar" src="/media/lagoon.mp3" title="Low tide" description="Kola Stores" cover="/images/places/lagoon.webp" class="absolute" @close="shown = false" />
    </div>
</template>
