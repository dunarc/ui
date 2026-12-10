<script setup lang="ts">
import { CircleCheck, CloudOff } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';
</script>

<template>
    <div class="grid w-full items-start sm:grid-cols-2">
        <XEmptyState
            variant="compact"
            :icon="CloudOff"
            icon-variant="ring"
            tone="danger"
            title="Could not load invoices"
            description="Check your connection and try again."
        >
            <template #action><XButton size="sm" severity="secondary">Try again</XButton></template>
        </XEmptyState>
        <XEmptyState
            variant="compact"
            :icon="CircleCheck"
            icon-variant="soft"
            tone="success"
            title="All caught up"
            description="There is nothing left to review today."
        />
    </div>
</template>
