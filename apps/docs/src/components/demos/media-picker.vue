<script setup lang="ts">
import { ref } from 'vue';
import { XMediaPicker, type XMediaItem } from '@/components/x/media-picker';

// Plain squares, in place of photos from your media library.
const square = (colour: string) =>
    `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="${colour}" d="M0 0h10v10H0z"/></svg>`)}`;

const photos = ref<XMediaItem[]>([
    { id: 1, name: 'Front', url: square('#7c8a99'), isPrimary: true },
    { id: 2, name: 'Garden', url: square('#8fa389') },
    { id: 3, name: 'Kitchen', url: square('#b59f84') },
]);

function add(): void {
    photos.value = [...photos.value, { id: Date.now(), name: 'New photo', url: square('#9a8c98') }];
}

function setMain(id: XMediaItem['id']): void {
    photos.value = photos.value.map((photo) => ({ ...photo, isPrimary: photo.id === id }));
}

function remove(id: XMediaItem['id']): void {
    photos.value = photos.value.filter((photo) => photo.id !== id);
}
</script>

<template>
    <div class="w-full max-w-md">
        <XMediaPicker label="Photos" variant="featured" :items="photos" @pick="add" @primary="setMain" @remove="remove" />
    </div>
</template>
