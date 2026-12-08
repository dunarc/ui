<script setup lang="ts">
import { ref } from 'vue';
import { XFilePicker } from '@/components/x/file-picker';

const files = ref<File[]>([]);
</script>

<template>
    <XFilePicker
        v-model="files"
        label="Documents"
        :existing="[
            { id: 1, name: 'contract.pdf', size: 2400000 },
            { id: 2, name: 'logo.svg', thumbnail: '/favicon.svg' },
        ]"
        class="w-full max-w-md"
    />
</template>
