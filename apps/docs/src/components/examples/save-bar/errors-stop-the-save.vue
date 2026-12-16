<script setup lang="ts">
import { computed } from 'vue';
import { z } from 'zod';
import { XDatePicker } from '@/components/x/date-picker';
import { useXForm } from '@/components/x/form';
import { XSaveBar } from '@/components/x/save-bar';

const schema = z.object({ start: z.string(), due: z.string() });
const form = useXForm(schema, { start: '2027-01-05', due: '2027-02-12' });
const late = computed(() => form.due < form.start);

const save = () => form.submit(() => new Promise((resolve) => setTimeout(resolve, 800)));
</script>

<template>
    <form class="grid w-full max-w-md gap-5 sm:grid-cols-2" @submit.prevent="save">
        <XDatePicker v-model="form.start" label="Start date" />
        <XDatePicker v-model="form.due" label="Due date" :error="late ? 'The due date must be after the start date.' : undefined" />

        <XSaveBar
            :dirty="form.isDirty"
            :saving="form.processing"
            :disabled="late"
            :description="late ? 'Fix 1 error to save.' : 'The dates changed.'"
            class="mt-32 sm:col-span-2"
            @save="save"
            @discard="form.reset()"
        />
    </form>
</template>
