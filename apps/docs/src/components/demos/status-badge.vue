<script setup lang="ts">
import { XStatusBadge } from '@/components/x/status-badge';

const statuses = [
    { label: 'Paid', colour: 'success' as const },
    { label: 'Sent', colour: 'info' as const },
    { label: 'Due soon', colour: 'warning' as const },
    { label: 'Overdue', colour: 'danger' as const },
    { label: 'Draft', colour: 'neutral' as const },
];
</script>

<template>
    <div class="flex flex-col items-center gap-5">
        <div v-for="scheme in ['light', 'solid', 'outline', 'dot'] as const" :key="scheme" class="flex flex-wrap justify-center gap-2">
            <XStatusBadge v-for="status in statuses" :key="status.label" :scheme="scheme" :status="status" />
        </div>
        <XStatusBadge scheme="pulse" :status="{ label: 'Live', colour: 'success' }" />
    </div>
</template>
