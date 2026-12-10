<script setup lang="ts">
import { BellRing, Inbox, Megaphone } from '@dunarc/icons';
import { XNotificationBell } from '@/components/x/notifications';
</script>

<template>
    <div class="grid grid-cols-4 justify-items-center gap-x-8 gap-y-2.5 text-center text-xs text-muted-foreground sm:gap-x-12">
        <XNotificationBell />
        <XNotificationBell :icon="BellRing" />
        <XNotificationBell :icon="Inbox" />
        <XNotificationBell :icon="Megaphone" />
        <span>Bell</span>
        <span>Bell ring</span>
        <span>Inbox</span>
        <span>Megaphone</span>
    </div>
</template>
