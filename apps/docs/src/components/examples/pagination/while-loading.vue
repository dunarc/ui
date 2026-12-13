<script setup lang="ts">
import { ref, watch } from 'vue';
import { XPagination } from '@/components/x/pagination';

const page = ref(3);
const loading = ref(false);

// Stands in for a request to the server.
watch(page, () => {
    loading.value = true;
    setTimeout(() => (loading.value = false), 1200);
});
</script>

<template>
    <div class="w-full max-w-xl">
        <XPagination v-model:page="page" :total="196" :disabled="loading" />
    </div>
</template>
