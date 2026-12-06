<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { pending, type XConfirmAnswer, type XConfirmOptions } from './state';
import XConfirmDialog from './XConfirmDialog.vue';

const loading = ref(false);
/** Kept after closing, so the text does not vanish during the closing animation. */
const shown = shallowRef<XConfirmOptions>();

const open = computed({
    get: () => pending.value !== undefined,
    set: (isOpen) => {
        if (!isOpen) {
            close(false);
        }
    },
});

function close(confirmed: boolean): void {
    pending.value?.resolve(confirmed);
    pending.value = undefined;
}

async function confirm(answer: XConfirmAnswer): Promise<void> {
    const request = pending.value;

    loading.value = true;

    try {
        await request?.onConfirm?.(answer);

        if (pending.value === request) {
            close(true);
        }
    } catch (error) {
        // The dialog stays open to try again. The project's error tracking still sees the error.
        reportError(error);
    } finally {
        loading.value = false;
    }
}

watch(pending, (request) => {
    if (request) {
        const { resolve: _, onConfirm: __, ...options } = request;

        shown.value = options;
    }
}, { immediate: true, flush: 'sync' });
</script>

<template>
    <XConfirmDialog v-if="shown" v-bind="shown" v-model:open="open" :loading="loading" @confirm="confirm" />
</template>
