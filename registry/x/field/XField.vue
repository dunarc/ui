<script setup lang="ts">
import { computed, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import XErrorTip from './XErrorTip.vue';
import XFieldHint from './XFieldHint.vue';
import XFormLabel from './XFormLabel.vue';

const props = defineProps<{
    id?: string;
    label?: string;
    hint?: string;
    /** Replaces the hint while it is set. */
    error?: string;
    required?: boolean;
    class?: HTMLAttributes['class'];
}>();

const fallbackId = useId();
const controlId = computed(() => props.id ?? fallbackId);
const messageId = computed(() => `${controlId.value}-message`);

/** Bind these to the control so screen readers read its message and state. */
const control = computed(() => ({
    id: controlId.value,
    'aria-describedby': props.error || props.hint ? messageId.value : undefined,
    'aria-invalid': props.error ? (true as const) : undefined,
    'aria-required': props.required ? (true as const) : undefined,
}));
</script>

<template>
    <div :class="cn('x-field flex w-full flex-col gap-(--field-gap)', props.class)">
        <div v-if="label || $slots['label-aside']" class="flex items-center justify-between gap-3">
            <XFormLabel v-if="label" :for="controlId" :required="required">{{ label }}</XFormLabel>
            <slot name="label-aside" />
        </div>
        <slot :control="control" />
        <XErrorTip v-if="error" :id="messageId">{{ error }}</XErrorTip>
        <XFieldHint v-else-if="hint" :id="messageId">{{ hint }}</XFieldHint>
    </div>
</template>
