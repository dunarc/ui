<script setup lang="ts">
import { ref } from 'vue';
import { filePickerKey, XFilePicker } from '@/components/x/file-picker';

const photo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#7dd3fc" d="M0 0h80v80H0z"/><circle cx="58" cy="22" r="9" fill="#fef08a"/><path fill="#0f766e" d="m0 62 26-30 22 26 12-12 20 20v14H0z"/></svg>`;
const files = ref([
    new File([photo], 'shop-front.svg', { type: 'image/svg+xml' }),
    new File([new Uint8Array(2_400_000)], 'contract.pdf'),
    new File([new Uint8Array(860_000)], 'price-list.xlsx'),
    new File([new Uint8Array(3_100_000)], 'id-card.pdf'),
    new File([new Uint8Array(48_000)], 'notes.txt'),
]);
const [first, second, third, fourth] = files.value.map(filePickerKey) as [string, string, string, string];
const progress = ref({ [first]: 64, [second]: 'processing' as const, [third]: 100 });
const failed = ref<Record<string, string>>({ [fourth]: 'The connection was lost' });

function retry(file: File): void {
    const { [filePickerKey(file)]: _, ...others } = failed.value;

    failed.value = others;
}
</script>

<template>
    <XFilePicker
        v-model="files"
        label="Documents"
        :progress="progress"
        :failed="failed"
        class="w-full max-w-md"
        @retry="retry"
    />
</template>
