<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const delivery = ref<XDateValue>('2026-12-18');

const holidays = ['2026-12-25', '2026-12-26', '2027-01-01'];
const closed = (day: string) => [0, 6].includes(new Date(`${day}T12:00`).getDay()) || holidays.includes(day);
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="delivery" label="Delivery date" :disabled-dates="closed" />
    </div>
</template>
