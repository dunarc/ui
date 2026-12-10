<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <div class="grid w-full sm:grid-cols-2">
        <XEmptyState
            v-for="pattern in (['circle', 'square', 'grid', 'grid-check'] as const)"
            :key="pattern"
            :icon="Search"
            :pattern="pattern"
            :title="pattern"
            size="md"
        />
    </div>
</template>
