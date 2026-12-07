<script setup lang="ts">
import { ref } from 'vue';
import { XFilePicker } from '@/components/x/file-picker';

const files = ref<File[]>([]);
</script>

<template>
    <div class="w-full max-w-md">
        <XFilePicker
            v-model="files"
            label="Documents"
            accept=".pdf,image/*"
            :max-size="5"
            description="PDF or photo, up to 5 MB"
            :existing="[{ id: 1, name: 'contract.pdf' }]"
        />
    </div>
</template>
