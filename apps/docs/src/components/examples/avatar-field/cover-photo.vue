<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
import { useFakeUpload } from './fake-upload';

const { user, upload, uploadCover, remove } = useFakeUpload();
</script>

<template>
    <div class="w-full max-w-sm">
        <XAvatarField variant="cover" :name="user.name" :src="user.photo_url" :cover="user.cover_url" @upload="upload" @cover="uploadCover" @remove="remove" />
    </div>
</template>
