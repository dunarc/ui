<script setup lang="ts">
import { XAudioPlayer } from '@/components/x/audio-player';
</script>

<template>
    <div class="grid min-h-72 w-full max-w-3xl items-start justify-items-center gap-5 md:grid-cols-2">
        <XAudioPlayer variant="compact" src="/media/market.mp3" title="Market day" description="Kola Stores" cover="/images/shop/ankara.webp" />
        <XAudioPlayer variant="compact" :wave="false" src="/media/lagoon.mp3" title="Low tide" description="Kola Stores" cover="/images/places/lagoon.webp" />
    </div>
</template>
