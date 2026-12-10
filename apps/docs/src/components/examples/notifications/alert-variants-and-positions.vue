<script setup lang="ts">
import { BanknoteArrowDown } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { useXNotifications, type XNotificationAlertVariant, type XNotificationPosition } from '@/components/x/notifications';
import { XSelectButton } from '@/components/x/select-button';

const notifications = useXNotifications();
const payment = {
    title: '**Acme Ltd** paid $1,250.00',
    body: 'For Invoice 1039.',
    icon: BanknoteArrowDown,
    tone: 'success' as const,
    actions: [
        { label: 'View invoice', href: '#', primary: true },
        { label: 'Later', name: 'later' },
    ],
};
const places = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'].map((value) => ({ value, label: value[0]!.toUpperCase() + value.slice(1).replace('-', ' ') }));

const position = ref<XNotificationPosition>('bottom-right');

function send(variant: XNotificationAlertVariant): void {
    notifications.add(payment, { variant, position: position.value });
}
</script>

<template>
    <div class="flex w-full max-w-2xl flex-col items-start gap-5">
        <XSelectButton v-model="position" :options="places" label="Position" size="sm" class="max-w-full" />
        <div class="flex flex-wrap gap-3">
            <XButton severity="secondary" @click="send('card')">Card</XButton>
            <XButton severity="secondary" @click="send('compact')">Compact</XButton>
            <XButton severity="secondary" @click="send('accent')">Accent</XButton>
        </div>
    </div>
</template>
