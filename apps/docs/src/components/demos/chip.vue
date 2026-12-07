<script setup lang="ts">
import { ref } from 'vue';
import { XChip } from '@/components/x/chip';

const tags = ref(['Design', 'Laravel', 'Lagos']);
</script>

<template>
    <div class="flex flex-wrap justify-center gap-2">
        <XChip v-for="tag in tags" :key="tag" :label="tag" removable @remove="tags = tags.filter((item) => item !== tag)" />
        <XChip label="Approved" tone="success" />
        <XChip label="Urgent" tone="danger" outline />
    </div>
</template>
