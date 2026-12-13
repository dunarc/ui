<script setup lang="ts">
import { XPersonPreview } from '@/components/x/person-preview';
import StaffCard from './parts/StaffCard.vue';
import { people } from '../../media';

const ada = { ...people.ada, role: 'Seller', presence: 'online' as const };
</script>

<template>
    <XPersonPreview :person="ada" card-class="overflow-hidden">
        <template #card="{ person }">
            <StaffCard :person="person" />
        </template>
    </XPersonPreview>
</template>
