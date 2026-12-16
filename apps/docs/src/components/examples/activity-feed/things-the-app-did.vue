<script setup lang="ts">
import { CalendarClock, CircleCheck, UserPlus } from '@dunarc/icons';
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';

const hour = 60 * 60_000;

const items: XActivity[] = [
    { id: 3, icon: CircleCheck, tone: 'success', action: 'Payment of **₦240,000** received', at: new Date(Date.now() - 2 * hour) },
    { id: 2, icon: CalendarClock, tone: 'warning', action: 'Invoice **INV-1042** is due in 3 days', at: new Date(Date.now() - 26 * hour) },
    { id: 1, icon: UserPlus, tone: 'info', actor: { name: 'Tunde Bello' }, action: 'joined the team', at: new Date(Date.now() - 80 * hour) },
];
</script>

<template>
    <XActivityFeed :items="items" class="w-full max-w-md" />
</template>
