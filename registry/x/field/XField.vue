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
    /** Adds "(optional)" after the label. */
    optional?: boolean;
    /** The control is a set of options, so the label names the set instead of one input. */
    group?: boolean;
    class?: HTMLAttributes['class'];
}>();

const fallbackId = useId();
const controlId = computed(() => props.id ?? fallbackId);
const labelId = computed(() => `${controlId.value}-label`);
const messageId = computed(() => `${controlId.value}-message`);

/** Bind these to the control so screen readers read its label, message and state. */
const control = computed(() => ({
    id: controlId.value,
    ...(props.group && props.label ? { 'aria-labelledby': labelId.value } : {}),
    'aria-describedby': props.error || props.hint ? messageId.value : undefined,
    'aria-invalid': props.error ? (true as const) : undefined,
    'aria-required': props.required ? (true as const) : undefined,
}));
</script>

<template>
    <div :class="cn('x-field flex w-full min-w-0 flex-col gap-(--field-gap)', props.class)">
        <div v-if="label || $slots['label-aside']" class="flex items-center justify-between gap-3">
            <XFormLabel v-if="label" :id="labelId" :for="group ? undefined : controlId" :required="required" :optional="optional">
                {{ label }}
            </XFormLabel>
            <slot name="label-aside" />
        </div>
        <slot :control="control" />
        <div v-if="$slots['message-aside']" class="flex items-start justify-between gap-3">
            <XErrorTip v-if="error" :id="messageId">{{ error }}</XErrorTip>
            <XFieldHint v-else-if="hint" :id="messageId">{{ hint }}</XFieldHint>
            <slot name="message-aside" />
        </div>
        <template v-else>
            <XErrorTip v-if="error" :id="messageId">{{ error }}</XErrorTip>
            <XFieldHint v-else-if="hint" :id="messageId">{{ hint }}</XFieldHint>
        </template>
    </div>
</template>
