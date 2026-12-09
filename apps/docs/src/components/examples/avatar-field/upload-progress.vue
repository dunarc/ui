<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
import { useFakeUpload } from './fake-upload';

const { user, form, upload, remove } = useFakeUpload();
</script>

<template>
    <div class="w-fit">
        <XAvatarField :name="user.name" :src="user.photo_url" :progress="form.progress?.percentage" :saved="form.recentlySuccessful" :error="form.errors.photo" @upload="upload" @remove="remove" />
    </div>
</template>
