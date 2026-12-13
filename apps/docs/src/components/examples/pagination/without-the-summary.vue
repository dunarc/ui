<script setup lang="ts">
import { ref } from 'vue';
import { XPagination } from '@/components/x/pagination';

const page = ref(3);
</script>

<template>
    <div class="w-full max-w-xl">
        <XPagination v-model:page="page" :total="196" hide-summary />
    </div>
</template>
