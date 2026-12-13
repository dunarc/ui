<script setup lang="ts">
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui';
import { ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XRadioOption } from './types';

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number | null>({ default: null });

const props = defineProps<{
    options: XRadioOption[];
    id?: string;
    label?: string;
    hint?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    /** Lay the options out in a row. */
    inline?: boolean;
    class?: HTMLAttributes['class'];
}>();

// The dot grows in when the choice changes, not when the page loads.
const changed = ref(false);

watch(model, () => (changed.value = true));
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <RadioGroupRoot
            v-bind="{ ...control, ...$attrs }"
            v-model="model"
            :disabled="disabled"
            :class="cn('x-radio-group flex gap-3', inline ? 'flex-wrap gap-x-6' : 'flex-col', props.class)"
        >
            <div
                v-for="(option, index) in options"
                :key="option.value"
                :class="cn('flex items-start gap-3', (disabled || option.disabled) && 'opacity-50')"
            >
                <RadioGroupItem
                    :id="`${control.id}-${index}`"
                    :value="option.value"
                    :disabled="option.disabled"
                    :aria-describedby="option.description ? `${control.id}-${index}-description` : undefined"
                    :class="
                        cn(
                            'flex size-5 shrink-0 items-center justify-center rounded-full border border-border-strong bg-card transition-colors disabled:cursor-not-allowed data-[state=checked]:border-primary data-[state=checked]:bg-primary',
                            focusClass,
                        )
                    "
                >
                    <RadioGroupIndicator :class="cn('size-2 rounded-full bg-primary-foreground', changed && 'animate-grow')" />
                </RadioGroupItem>
                <div class="flex min-w-0 flex-col gap-1">
                    <label :for="`${control.id}-${index}`" class="text-sm leading-5">{{ option.label }}</label>
                    <span v-if="option.description" :id="`${control.id}-${index}-description`" class="text-xs text-muted-foreground">
                        {{ option.description }}
                    </span>
                </div>
            </div>
        </RadioGroupRoot>
    </XField>
</template>
