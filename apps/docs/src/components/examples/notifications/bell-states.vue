<script setup lang="ts">
import { XNotificationBell, type XNotification } from '@/components/x/notifications';

const unread = (count: number): XNotification[] => Array.from({ length: count }, (_, index) => ({ id: index, title: `Notification ${index + 1}` }));
const three = unread(3);
const twelve = unread(12);
</script>

<template>
    <div class="grid grid-cols-4 justify-items-center gap-x-8 gap-y-2.5 text-center text-xs text-muted-foreground sm:gap-x-12">
        <XNotificationBell :notifications="[]" />
        <XNotificationBell :notifications="three" dot />
        <XNotificationBell :notifications="three" />
        <XNotificationBell :notifications="twelve" :max="9" />
        <span>Nothing new</span>
        <span>Dot</span>
        <span>Count</span>
        <span>Over the maximum</span>
    </div>
</template>
