<script setup lang="ts">
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const opens = ref<XDateValue>('09:00');
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="opens" label="Opens at" mode="time" />
    </div>
</template>
