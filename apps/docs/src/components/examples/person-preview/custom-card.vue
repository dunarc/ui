<script setup lang="ts">
import { XPersonPreview } from '@/components/x/person-preview';
import StaffCard from './parts/StaffCard.vue';

const ada = { name: 'Ada Lovelace', role: 'Seller', presence: 'online' as const };
</script>

<template>
    <XPersonPreview :person="ada" card-class="overflow-hidden">
        <template #card="{ person }">
            <StaffCard :person="person" />
        </template>
    </XPersonPreview>
</template>
