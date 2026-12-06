<script setup lang="ts">
import { Minus, Plus } from '@lucide/vue';
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { bareInputClass, groupClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineOptions({ inheritAttrs: false });

const model = defineModel<number | null>({ default: null });

const props = withDefaults(
    defineProps<{
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        min?: number;
        max?: number;
        step?: number;
        /** For example { style: 'percent' } or { maximumFractionDigits: 2 }. */
        format?: Intl.NumberFormatOptions;
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { step: 1 },
);

const stepClass =
    'flex w-control shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40';
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <NumberFieldRoot
            :id="control.id"
            :model-value="model"
            :min="min"
            :max="max"
            :step="step"
            :step-snapping="false"
            :disabled="disabled"
            :format-options="format"
            :name="name"
            locale="en"
            disable-wheel-change
            :class="cn('x-number-field', groupClass, props.class)"
            @update:model-value="model = $event ?? null"
        >
            <NumberFieldDecrement :class="stepClass" aria-label="Decrease"><Minus class="size-control-icon" :stroke-width="1.5" /></NumberFieldDecrement>
            <NumberFieldInput
                v-bind="{ ...control, ...$attrs }"
                data-control
                :class="cn(bareInputClass, 'px-0 text-center tabular-nums')"
            />
            <NumberFieldIncrement :class="stepClass" aria-label="Increase"><Plus class="size-control-icon" :stroke-width="1.5" /></NumberFieldIncrement>
        </NumberFieldRoot>
    </XField>
</template>
