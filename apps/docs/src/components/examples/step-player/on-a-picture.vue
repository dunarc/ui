<script setup lang="ts">
import { XStepPlayer } from '@/components/x/step-player';
import { homePhotos } from '../../media';

const photos = [homePhotos.garden, homePhotos.balcony, homePhotos.front];
</script>

<template>
    <div class="w-full max-w-lg">
        <XStepPlayer v-slot="{ index }" overlay loop :steps="photos.length" :labels="{ player: 'Photos of the house' }">
            <img :src="photos[index]" alt="The house from outside" class="aspect-video w-full rounded-card object-cover" />
        </XStepPlayer>
    </div>
</template>
