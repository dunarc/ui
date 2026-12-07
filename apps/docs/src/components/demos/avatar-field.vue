<script setup lang="ts">
import { ref } from 'vue';
import { XAvatarField } from '@/components/x/avatar-field';

const photo = ref<string | null>(null);

function upload(file: File): void {
    photo.value = URL.createObjectURL(file);
}
</script>

<template>
    <div class="w-fit">
        <XAvatarField name="Ada Lovelace" label="Profile photo" :src="photo" @upload="upload" @remove="photo = null" />
    </div>
</template>
