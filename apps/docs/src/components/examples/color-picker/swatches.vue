<script setup lang="ts">
import { ref } from 'vue';
import { XColorPicker } from '@/components/x/color-picker';

const label = ref('#b45309');
</script>

<template>
    <XColorPicker
        v-model="label"
        inline
        label="Label color"
        :swatches="[
            { value: '#b91c1c', label: 'Urgent' },
            { value: '#b45309', label: 'Waiting' },
            { value: '#15803d', label: 'Done' },
        ]"
    />
</template>
