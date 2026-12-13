<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const due = ref<XDateValue>('2026-12-18');
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="due" label="Due date" clearable />
    </div>
</template>
