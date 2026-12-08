<script setup lang="ts">
import { computed } from 'vue';
import { useHost, type XConfirmOptions } from './state';
import XConfirmDialog from './XConfirmDialog.vue';

const { shown, open, loading, confirm } = useHost();

/** Without `onConfirm`, which the dialog would take for a listener. */
const options = computed(() => {
    const { onConfirm: _, ...rest } = shown.value ?? {};

    return rest as XConfirmOptions;
});
</script>

<template>
    <XConfirmDialog v-if="shown" v-bind="options" v-model:open="open" :loading="loading" @confirm="confirm" />
</template>
