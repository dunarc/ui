<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <div class="grid w-full grid-cols-2 sm:grid-cols-3">
        <XEmptyState
            v-for="style in (['box', 'frame', 'soft', 'gradient', 'solid', 'ring'] as const)"
            :key="style"
            variant="compact"
            :icon="Search"
            :icon-variant="style"
            :title="style"
        />
    </div>
</template>
