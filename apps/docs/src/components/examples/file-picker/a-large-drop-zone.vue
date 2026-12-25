<script setup lang="ts">
import { computed, ref } from 'vue';
import { XFilePicker, formatFileSize } from '@/components/x/file-picker';

const files = ref<File[]>([]);
const read = ref<{ id: number; name: string; size: number } | null>(null);

// Here the file is "read" at once. In your app, send it and show what the server found.
function pick(picked: File[]): void {
    const file = picked[0];
    read.value = file ? { id: 1, name: file.name, size: file.size } : null;
    files.value = [];
}

const existing = computed(() =>
    read.value ? [{ ...read.value, meta: `${formatFileSize(read.value.size)} · 48 rows · 7 columns`, status: 'Read', removable: true }] : [],
);
</script>

<template>
    <XFilePicker
        :model-value="files"
        variant="large"
        label="CSV file"
        title="Drop your CSV file here"
        description="Up to 5 MB and 1,000 rows. The first row names the columns."
        accept=".csv"
        :multiple="false"
        :existing="existing"
        class="w-full max-w-xl"
        @update:model-value="pick"
        @remove-existing="read = null"
    />
</template>
