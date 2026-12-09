<script setup lang="ts">
import { computed, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XInput } from '@/components/x/input';
import { cn } from '@/components/x/lib/utils';
import { XSelectButton } from '@/components/x/select-button';
import { XSwitch } from '@/components/x/switch';
import { useXNotifications } from './state';
import type { XNotificationSound } from './types';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

const notifications = useXNotifications();
const { settings } = notifications;

const sounds = [
    { value: 'chime', label: 'Chime' },
    { value: 'pop', label: 'Pop' },
    { value: 'bell', label: 'Bell' },
    { value: 'knock', label: 'Knock' },
    { value: 'off', label: 'Off' },
];

/** Picking a sound plays it, so people hear what they chose. */
const sound = computed({
    get: () => settings.sound,
    set: (value) => {
        settings.sound = value as XNotificationSound;
        notifications.play(settings.sound);
    },
});

const blocked = ref(false);

const desktop = computed({
    get: () => settings.desktop,
    set: async (on) => {
        if (!on) {
            settings.desktop = false;

            return;
        }

        blocked.value = !(await notifications.enableDesktop());
    },
});
</script>

<template>
    <div :class="cn('x-notification-settings flex flex-col gap-6', props.class)">
        <XSelectButton v-model="sound" :options="sounds" label="Sound" size="sm" class="w-full" block />
        <XSwitch
            v-model="desktop"
            reverse
            label="Desktop alerts"
            :hint="blocked ? 'Your browser blocks notifications from this site. Allow them in its site settings.' : 'Also when this tab is in the background.'"
        />
        <div class="flex flex-col gap-3">
            <XSwitch v-model="settings.quietHours.on" reverse label="Quiet hours" :hint="`No sound from ${settings.quietHours.from} to ${settings.quietHours.to}.`" />
            <div v-if="settings.quietHours.on" class="grid grid-cols-2 gap-3">
                <XInput v-model="settings.quietHours.from" type="time" label="From" />
                <XInput v-model="settings.quietHours.to" type="time" label="To" />
            </div>
        </div>
    </div>
</template>
