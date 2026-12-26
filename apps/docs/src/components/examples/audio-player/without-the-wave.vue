<script setup lang="ts">
import { XAudioPlayer } from '@/components/x/audio-player';
</script>

<template>
    <div class="w-full max-w-xl">
        <XAudioPlayer :wave="false" src="/media/lagoon.mp3" title="Low tide" description="Kola Stores" />
    </div>
</template>
