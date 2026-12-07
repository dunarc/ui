<script setup lang="ts">
import { XDateTime } from '@/components/x/date-time';

const schemes = ['inline', 'split', 'stack', 'date', 'time'] as const;
</script>

<template>
    <dl class="grid grid-cols-[auto_auto] items-center gap-x-10 gap-y-4 text-sm">
        <template v-for="scheme in schemes" :key="scheme">
            <dt class="text-muted-foreground">{{ scheme }}</dt>
            <dd><XDateTime :scheme="scheme" value="2026-12-06T09:30" /></dd>
        </template>
    </dl>
</template>
