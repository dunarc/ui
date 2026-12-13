<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const starts = ref<XDateValue>('2026-12-06T21:30');
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="starts" label="Starts" mode="datetime" hour-cycle="12" :minute-step="15" />
    </div>
</template>
