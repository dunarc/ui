<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const delivery = ref<XDateValue>('2026-12-18');

const holidays: Record<string, string> = {
    '2026-12-25': 'Public holiday: Christmas Day',
    '2026-12-26': 'Public holiday: Boxing Day',
    '2026-12-28': 'Public holiday: Boxing Day, moved from Saturday',
    '2027-01-01': "Public holiday: New Year's Day",
};

const closed = (day: string) => holidays[day] ?? ([0, 6].includes(new Date(`${day}T12:00`).getDay()) ? 'Weekend: we deliver Monday to Friday' : false);
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="delivery" label="Delivery date" :disabled-dates="closed" />
    </div>
</template>
