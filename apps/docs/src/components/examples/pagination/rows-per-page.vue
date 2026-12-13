<script setup lang="ts">
import { ref } from 'vue';
import { XPagination } from '@/components/x/pagination';

const page = ref(3);
const perPage = ref(10);
</script>

<template>
    <div class="w-full max-w-2xl">
        <XPagination v-model:page="page" v-model:per-page="perPage" :total="196" :per-page-options="[10, 25, 50]" />
    </div>
</template>
