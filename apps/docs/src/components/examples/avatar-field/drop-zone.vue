<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
import { useFakeUpload } from './fake-upload';

const { user, form, upload, remove } = useFakeUpload();
</script>

<template>
    <div class="w-full max-w-sm">
        <XAvatarField variant="drop-zone" :name="user.name" :src="user.photo_url" :progress="form.progress?.percentage" @upload="upload" @remove="remove" />
    </div>
</template>
