<script setup lang="ts">
import { XAudioPlayer } from '@/components/x/audio-player';
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-5">
        <XAudioPlayer variant="inline" src="/media/market.mp3" title="Market day" :length="26" />
        <XAudioPlayer variant="inline" src="/media/lagoon.mp3" title="Low tide" :length="32" />
    </div>
</template>
