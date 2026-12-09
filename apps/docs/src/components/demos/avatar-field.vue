<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
import { useFakeUpload } from '../examples/avatar-field/fake-upload';

const { user, form, upload, remove } = useFakeUpload();
</script>

<template>
    <div class="w-fit">
        <XAvatarField label="Profile photo" :name="user.name" :src="user.photo_url" :progress="form.progress?.percentage" :saved="form.recentlySuccessful" @upload="upload" @remove="remove" />
    </div>
</template>
