<script setup lang="ts">
import { XStepPlayer } from '@/components/x/step-player';
import { foodPhotos } from '../../media';

const photos = [foodPhotos.jollof, foodPhotos.egusi, foodPhotos.vegetableSoup];
</script>

<template>
    <div class="w-full max-w-72">
        <XStepPlayer v-slot="{ index }" overlay variant="bars" class="overflow-hidden rounded-card" :steps="photos.length" :labels="{ player: 'Today in the kitchen' }">
            <img :src="photos[index]" alt="A dish from today's menu" class="aspect-9/14 w-full object-cover" />
        </XStepPlayer>
    </div>
</template>
