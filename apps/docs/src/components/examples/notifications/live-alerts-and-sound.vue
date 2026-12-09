<script setup lang="ts">
import { watch } from 'vue';
import { XButton } from '@/components/x/button';
import { useXNotifications } from '@/components/x/notifications';
import { XSelectButton } from '@/components/x/select-button';

const notifications = useXNotifications();
const sounds = [
    { value: 'chime', label: 'Chime' },
    { value: 'pop', label: 'Pop' },
    { value: 'bell', label: 'Bell' },
    { value: 'knock', label: 'Knock' },
    { value: 'off', label: 'Off' },
];

// Plays the sound that was picked.
watch(() => notifications.settings.sound, (sound) => notifications.play(sound));

function sendTest(): void {
    notifications.add({
        title: '**Tunde Bello** mentioned you',
        body: 'Can we move the due date to Friday?',
        avatar: { name: 'Tunde Bello' },
        actions: [
            { label: 'Reply', name: 'reply', primary: true },
            { label: 'View invoice', href: '#' },
        ],
    });
}
</script>

<template>
    <div class="flex flex-col items-start gap-5">
        <XSelectButton
            v-model="notifications.settings.sound"
            :options="sounds"
            label="Sound"
            size="sm"
        />
        <XButton @click="sendTest">Send a test</XButton>
    </div>
</template>
