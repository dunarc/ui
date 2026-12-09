<script setup lang="ts">
import { ref, watch } from 'vue';
import { XAutocomplete } from '@/components/x/autocomplete';

const catalogue = ['Standing desk', 'Desk lamp', 'Desk organiser', 'Office chair', 'Monitor arm', 'Laptop stand', 'Keyboard tray'];
const product = ref('');
const results = ref<string[]>([]);
const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

// Stands in for a request to your server.
watch(product, (text) => {
    clearTimeout(timer);
    loading.value = text.length > 0;
    timer = setTimeout(() => {
        results.value = text ? catalogue.filter((name) => name.toLowerCase().includes(text.toLowerCase())) : [];
        loading.value = false;
    }, 700);
});
</script>

<template>
    <div class="w-full max-w-sm">
        <XAutocomplete v-model="product" label="Product" :options="results" :filter="false" :loading="loading" />
    </div>
</template>
