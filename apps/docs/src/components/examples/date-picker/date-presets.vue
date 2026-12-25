<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const due = ref<XDateValue>(null);
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="due" label="Due date" :presets="['next-friday', 'in-2-weeks', 'end-of-month']" />
    </div>
</template>
