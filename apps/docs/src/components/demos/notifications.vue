<script setup lang="ts">
import { BanknoteArrowDown, BellRing, FileSpreadsheet } from '@lucide/vue';
import { XButton } from '@/components/x/button';
import { useXNotifications, XNotificationAlerts, XNotificationBell } from '@/components/x/notifications';
import { useXToast } from '@/components/x/toast';

const notifications = useXNotifications();
const toast = useXToast();
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
const yesterday = new Date(Date.now() - 86_400_000);

yesterday.setHours(16, 20);

notifications.set([
    { id: 1, title: '**Tunde Bello** mentioned you on **Invoice 1042**', quote: 'Can we move the due date to Friday?', avatar: { name: 'Tunde Bello' }, category: 'mention', createdAt: ago(2) },
    { id: 2, title: '**Acme Ltd** paid $1,250.00', icon: BanknoteArrowDown, tone: 'success', createdAt: ago(14) },
    {
        id: 3,
        title: '**Sara Lindqvist** invited you to **Finance**',
        avatar: { name: 'Sara Lindqvist' },
        actions: [
            { label: 'Accept', name: 'accept', primary: true },
            { label: 'Decline', name: 'decline' },
        ],
        createdAt: ago(60),
    },
    { id: 4, title: 'Your export is ready', icon: FileSpreadsheet, read: true, file: { name: 'november-sales.xlsx', size: '240 KB', href: '#' }, createdAt: yesterday },
]);

function sendTest(): void {
    notifications.add({
        title: '**Noor Malik** commented on **Invoice 1042**',
        body: 'The new due date works for us.',
        avatar: { name: 'Noor Malik' },
        category: 'mention',
        actions: [{ label: 'Reply', name: 'reply', primary: true }],
    });
}
</script>

<template>
    <div class="flex w-full max-w-md items-center gap-3 rounded-lg border border-border bg-card py-2.5 ps-4 pe-2.5">
        <span class="min-w-0 flex-1 truncate font-semibold">Home</span>
        <XButton severity="secondary" size="sm" @click="sendTest"><BellRing class="size-4" :stroke-width="1.5" />Send a test</XButton>
        <XNotificationBell :categories="[{ value: 'mention', label: 'Mentions' }]" @action="(action) => toast.info(`You chose ${action.label}`)" />
    </div>
    <XNotificationAlerts />
</template>
