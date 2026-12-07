<script setup lang="ts">
import { ref } from 'vue';
import { XPagination } from '@/components/x/pagination';

const page = ref(3);
</script>

<template>
    <XPagination v-model:page="page" class="w-full" :total="196" />
</template>
