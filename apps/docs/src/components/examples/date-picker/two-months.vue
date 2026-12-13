<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const stay = ref<XDateValue>({ start: '2026-12-28', end: '2027-01-04' });
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="stay" label="Stay" mode="range" :months="2" />
    </div>
</template>
