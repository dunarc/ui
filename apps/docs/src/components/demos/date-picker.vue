<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const due = ref<XDateValue>('2026-12-18');
const starts = ref<XDateValue>('2026-12-06T09:30');
const period = ref<XDateValue>({ start: '2026-12-06', end: '2026-12-12' });
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-5">
        <XDatePicker v-model="due" label="Due date" clearable />
        <XDatePicker v-model="starts" label="Starts" mode="datetime" hour-cycle="12" :minute-step="15" />
        <XDatePicker v-model="period" label="Period" mode="range" />
    </div>
</template>
