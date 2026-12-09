<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { XAiSummary } from '@/components/x/ai-summary';
import { XButton } from '@/components/x/button';

const full = 'Payments are up, and most came from Acme Ltd. Blue Harbour is now nine days late.';
const text = ref('');
const loading = ref(false);
const error = ref('');
let timer: ReturnType<typeof setTimeout> | undefined;

function load() {
    error.value = '';
    text.value = '';
    loading.value = true;

    const type = () => {
        text.value = full.slice(0, text.value.length + 3);
        timer = text.value.length < full.length ? setTimeout(type, 30) : undefined;
        loading.value = Boolean(timer);
    };

    timer = setTimeout(type, 1200);
}

function fail() {
    clearTimeout(timer);
    loading.value = false;
    error.value = 'The summary could not be written. Try again in a minute.';
}

load();
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3">
        <XAiSummary title="This week in short" :text="text" :loading="loading" :error="error" refreshable @refresh="load" />
        <XButton size="sm" severity="secondary" scheme="ghost" class="self-start" @click="fail">Show an error</XButton>
    </div>
</template>
