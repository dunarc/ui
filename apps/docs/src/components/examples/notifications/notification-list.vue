<script setup lang="ts">
import { XNotificationList, type XNotification, type XNotificationAction } from '@/components/x/notifications';
import { useXToast } from '@/components/x/toast';

const toast = useXToast();

const open = (notification: XNotification) => toast.info('Opened', { description: notification.title.replaceAll('**', '') });
const answer = (action: XNotificationAction) => toast.success(`You chose ${action.label}`);
</script>

<template>
    <div class="w-full max-w-md overflow-hidden rounded-lg border border-border bg-card">
        <XNotificationList
            :categories="[{ value: 'mention', label: 'Mentions' }]"
            @select="open"
            @action="answer"
        />
    </div>
</template>
