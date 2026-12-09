<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
import { useFakeUpload } from './fake-upload';

const { user, upload, remove } = useFakeUpload();
</script>

<template>
    <div class="w-fit max-w-xs">
        <XAvatarField variant="presets" label="Pick one, or add a photo" :name="user.name" :src="user.photo_url" @upload="upload" @remove="remove" />
    </div>
</template>
