<script setup lang="ts">
import { ref } from 'vue';
import { XEyeTracker, type XEyeMood } from '@/components/x/eye-tracker';
import { XSelectButton } from '@/components/x/select-button';

const mood = ref<XEyeMood>('happy');
const moods = [
    { value: 'open', label: 'Open' },
    { value: 'shut', label: 'Shut' },
    { value: 'peek', label: 'Peek' },
    { value: 'happy', label: 'Happy' },
    { value: 'sad', label: 'Sad' },
];
</script>

<template>
    <div class="flex w-full max-w-sm flex-col items-center gap-6">
        <XEyeTracker :mood="mood" />
        <XSelectButton v-model="mood" :options="moods" label="Mood" size="sm" block class="w-full" />
    </div>
</template>
