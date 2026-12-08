<script setup lang="ts">
import { ref } from 'vue';
import { XFilePicker } from '@/components/x/file-picker';

const files = ref<File[]>([]);
</script>

<template>
    <XFilePicker
        v-model="files"
        label="Price list"
        title="Drop your price list here"
        accept=".csv,.xlsx"
        description="CSV or Excel"
        :multiple="false"
        class="w-full max-w-md"
    />
</template>
