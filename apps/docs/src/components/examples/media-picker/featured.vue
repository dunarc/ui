<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';
import { library } from './library';

const photos = ref<XMediaItem[]>(library.slice(0, 5).map((photo, index) => ({ ...photo, isPrimary: index === 0 })));

/** Stands in for your media library: adds the next photo that is not chosen yet. */
function pick(): void {
    const next = library.find((photo) => !photos.value.some((chosen) => chosen.id === photo.id));

    if (next) {
        photos.value = [...photos.value, next];
    }
}

function setMain(id: XMediaItem['id']): void {
    photos.value = photos.value.map((photo) => ({ ...photo, isPrimary: photo.id === id }));
}

function remove(id: XMediaItem['id']): void {
    photos.value = photos.value.filter((photo) => photo.id !== id);
}
</script>

<template>
    <div class="w-full max-w-xl">
        <XMediaPicker label="Listing photos" variant="featured" :items="photos" hint="The main photo is the one people see first." @pick="pick" @primary="setMain" @remove="remove" />
    </div>
</template>
