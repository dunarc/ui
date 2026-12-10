<script setup lang="ts">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XRadioOption } from '@/components/x/radio-group';
import XIcon from '@/components/x/lib/XIcon.vue';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number | null>({ default: null });

const props = withDefaults(
    defineProps<{
        options: XRadioOption[];
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Cards per row on larger screens. Phones always show one. */
        columns?: 1 | 2 | 3 | 4;
        class?: HTMLAttributes['class'];
    }>(),
    { columns: 2 },
);

defineSlots<{ option?: (props: { option: XRadioOption; selected: boolean }) => unknown }>();

const columnClass = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' };
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <RadioGroupRoot
            v-bind="{ ...control, ...$attrs }"
            v-model="model"
            :disabled="disabled"
            :class="cn('x-radio-cards grid gap-3', columnClass[columns], props.class)"
        >
            <RadioGroupItem
                v-for="option in options"
                :key="option.value"
                :value="option.value"
                :disabled="option.disabled"
                :aria-label="option.label"
                :class="
                    cn(
                        'group flex min-h-control min-w-0 items-start gap-3 rounded-lg border border-input bg-card p-4 text-start transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-ring data-[state=checked]:inset-ring data-[state=checked]:inset-ring-ring',
                        focusClass,
                    )
                "
            >
                <slot name="option" :option="option" :selected="model === option.value">
                    <XIcon :icon="option.icon" v-if="option.icon" class="size-5 shrink-0 text-muted-foreground" />
                    <span class="flex min-w-0 flex-1 flex-col gap-1">
                        <span class="text-sm leading-5 font-medium">{{ option.label }}</span>
                        <span v-if="option.description" class="text-xs text-muted-foreground">{{ option.description }}</span>
                    </span>
                    <span
                        class="flex size-5 shrink-0 items-center justify-center rounded-full border border-border-strong group-data-[state=checked]:border-primary group-data-[state=checked]:bg-primary"
                        aria-hidden="true"
                    >
                        <span class="size-2 rounded-full group-data-[state=checked]:bg-primary-foreground" />
                    </span>
                </slot>
            </RadioGroupItem>
        </RadioGroupRoot>
    </XField>
</template>
