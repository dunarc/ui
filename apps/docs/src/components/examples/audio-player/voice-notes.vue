<script setup lang="ts">
import { XAudioPlayer } from '@/components/x/audio-player';
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-2">
        <XAudioPlayer variant="note" src="/media/market.mp3" title="Voice note from Ada" />
        <XAudioPlayer variant="note" own src="/media/shop-jingle.mp3" title="Your voice note" class="self-end" />
    </div>
</template>
