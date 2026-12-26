<script setup lang="ts">
import { XStepPlayer } from '@/components/x/step-player';
import { homePhotos } from '../media';

const rooms = [
    { title: 'The front', description: 'Two floors, with parking for three cars.', photo: homePhotos.front },
    { title: 'Living room', description: 'High windows on two sides, so it is bright all day.', photo: homePhotos.livingRoom },
    { title: 'Kitchen', description: 'A long island with room for four.', photo: homePhotos.kitchen },
    { title: 'Main bedroom', description: 'Its own bathroom and a view of the garden.', photo: homePhotos.bedroom },
    { title: 'Garden', description: 'A quiet corner under the trees.', photo: homePhotos.garden },
];
</script>

<template>
    <XStepPlayer :steps="rooms" :duration="3000" :labels="{ player: 'House tour' }" class="max-w-xl">
        <template #default="{ index }">
            <img :src="rooms[index]?.photo" :alt="rooms[index]?.title" class="aspect-16/10 w-full rounded-card object-cover" />
        </template>
        <template #caption="{ step }">
            <p class="font-semibold">{{ step?.title }}</p>
            <p class="text-sm text-muted-foreground">{{ step?.description }}</p>
        </template>
    </XStepPlayer>
</template>
