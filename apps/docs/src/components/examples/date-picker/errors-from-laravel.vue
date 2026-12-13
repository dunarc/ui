<script setup lang="ts">
import { reactive } from 'vue';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';

// Stands in for Inertia's useForm after the server said no.
const form = reactive({ due_on: '2026-12-02' as XDateValue, errors: { due_on: 'The due date must be after the issue date.' } });
</script>

<template>
    <div class="w-full max-w-xs">
        <XDatePicker v-model="form.due_on" label="Due date" :error="form.errors.due_on" required />
    </div>
</template>
