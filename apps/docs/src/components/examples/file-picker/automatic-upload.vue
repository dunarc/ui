<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { filePickerKey, XFilePicker } from '@/components/x/file-picker';

const files = ref<File[]>([]);
const progress = ref<Record<string, number>>({});
const timers = new Map<string, number>();

function upload(picked: File[]): void {
    for (const key of picked.map(filePickerKey).filter((key) => !(key in progress.value))) {
        progress.value[key] = 0;
        timers.set(key, window.setInterval(() => {
            progress.value[key] = Math.min(100, progress.value[key]! + 4);

            if (progress.value[key] === 100) {
                clearInterval(timers.get(key));
            }
        }, 120));
    }
}

function cancel(file: File): void {
    const key = filePickerKey(file);

    clearInterval(timers.get(key));
    delete progress.value[key];
}

onBeforeUnmount(() => timers.forEach((timer) => clearInterval(timer)));
</script>

<template>
    <XFilePicker
        v-model="files"
        label="Photos"
        :progress="progress"
        class="w-full max-w-md"
        @update:model-value="upload"
        @remove="cancel"
    />
</template>
