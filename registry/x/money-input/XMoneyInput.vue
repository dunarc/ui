<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XField } from '@/components/x/field';
import { bareInputClass, groupClass } from '@/components/x/lib/control';
import { writeFormatted } from '@/components/x/lib/format-input';
import { cn } from '@/components/x/lib/utils';
import { currencyDigits, currencySymbol, formatTyped, fromMinor, toMinor } from './money';

defineOptions({ inheritAttrs: false });

/** Whole minor units: $12.50 is 1250. Currencies without decimals, such as XAF, use the amount itself. */
const model = defineModel<number | null>({ default: null });

const props = withDefaults(
    defineProps<{
        /** Three-letter code. Defaults to `region.currency` in the project's config.ts. */
        currency?: string;
        /** Replaces the currency's own symbol. */
        symbol?: string;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds a hidden input holding the minor units, for native form submission. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { currency: xConfig.region.currency },
);

const digits = computed(() => currencyDigits(props.currency));
const text = ref('');

watch(
    [model, digits],
    () => {
        if (model.value !== toMinor(text.value, digits.value)) {
            text.value = fromMinor(model.value, digits.value);
        }
    },
    { immediate: true },
);

function onInput(event: Event): void {
    const input = event.target as HTMLInputElement;

    text.value = formatTyped(input.value, digits.value);
    writeFormatted(input, text.value);
    model.value = toMinor(text.value, digits.value);
}

function onBlur(): void {
    text.value = fromMinor(model.value, digits.value);
}
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <div :class="cn('x-money-input', groupClass, props.class)">
            <span class="pointer-events-none flex items-center pl-control-x text-muted-foreground select-none" aria-hidden="true">
                {{ symbol ?? currencySymbol(currency) }}
            </span>
            <input
                type="text"
                :inputmode="digits > 0 ? 'decimal' : 'numeric'"
                autocomplete="off"
                v-bind="{ ...control, ...$attrs }"
                data-control
                :value="text"
                :disabled="disabled"
                :class="cn(bareInputClass, 'pl-2 tabular-nums')"
                @input="onInput"
                @blur="onBlur"
            />
        </div>
        <input v-if="name" type="hidden" :name="name" :value="model ?? ''" />
    </XField>
</template>
