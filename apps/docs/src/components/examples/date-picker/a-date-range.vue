<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const period = ref<XDateValue>({ start: '2026-12-01', end: '2026-12-31' });
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="period" label="Period" mode="range" />
    </div>
</template>
