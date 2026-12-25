<script setup lang="ts">
import { Calendar } from '@dunarc/icons';
import { ref } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

const due = ref<XDateValue>(null);
</script>

<template>
    <XDatePicker v-model="due" :presets="['next-friday', 'in-2-weeks', 'end-of-month']">
        <template #trigger="{ display }">
            <button type="button" class="inline-flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-sm" :aria-label="display ? `Due date, ${display}` : 'Due date'">
                <Calendar class="size-4 text-muted-foreground" />
                {{ display || 'Due date' }}
            </button>
        </template>
    </XDatePicker>
</template>
