<script setup lang="ts">
import { XAvatarField } from '@/components/x/avatar-field';
import { useFakeUpload } from './fake-upload';

const { user, form, upload, remove } = useFakeUpload();
</script>

<template>
    <div class="w-full max-w-xl">
        <XAvatarField
            variant="setting"
            label="Profile photo"
            hint="PNG or JPG, at least 256 px square. Shown next to your name everywhere."
            :name="user.name"
            :src="user.photo_url"
            :progress="form.progress?.percentage"
            :saved="form.recentlySuccessful"
            @upload="upload"
            @remove="remove"
        />
    </div>
</template>
