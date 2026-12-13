<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const delivery = ref<XDateValue>('2026-12-18');
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="delivery" label="Delivery date" min="2026-12-14" max="2027-01-31" />
    </div>
</template>
