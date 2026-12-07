<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { PopoverAnchor, PopoverTrigger } from 'reka-ui';
import { ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XCombobox, type XOptionValue } from '@/components/x/combobox';
import { xConfig } from '@/components/x/config';
import { countryName, XFlag } from '@/components/x/countries';
import { XField } from '@/components/x/field';
import { bareInputClass, focusClass, groupClass } from '@/components/x/lib/control';
import { writeFormatted } from '@/components/x/lib/format-input';
import { cn } from '@/components/x/lib/utils';
import { dialCode, formatNational, phoneCountryOptions, splitPhone, toE164 } from './phone';

defineOptions({ inheritAttrs: false });

/** E.164, such as +2348012345678. Stored numbers without the "+" are read too. */
const model = defineModel<string | null>({ default: '' });

const props = withDefaults(
    defineProps<{
        /** Two-letter code. Defaults to `region.country` in the project's config.ts. */
        defaultCountry?: string;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        /** Adds a hidden input holding the full number, for native form submission. */
        name?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { defaultCountry: xConfig.region.country },
);

const country = ref(props.defaultCountry);
const national = ref('');

function read(value: string): void {
    const parts = splitPhone(value);

    country.value = parts?.country ?? props.defaultCountry;
    // A number that cannot be parsed is shown as stored, so it can be corrected.
    national.value = parts?.national ?? value;
}

watch(
    model,
    (value) => {
        if ((value ?? '') !== toE164(national.value, country.value)) {
            read(value ?? '');
        }
    },
    { immediate: true },
);

function onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const pasted = input.value.trim().startsWith('+') ? splitPhone(input.value) : undefined;

    if (pasted) {
        country.value = pasted.country;
        national.value = pasted.national;
    } else {
        national.value = formatNational(input.value, country.value);
    }

    writeFormatted(input, national.value);
    model.value = toE164(national.value, country.value);
}

function onCountry(value: XOptionValue | XOptionValue[] | null): void {
    country.value = String(value);
    national.value = formatNational(national.value.replace(/\D/g, ''), country.value);
    model.value = toE164(national.value, country.value);
}
</script>

<template>
    <XField v-slot="{ control }" :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <XCombobox
            :model-value="country"
            :options="phoneCountryOptions"
            filter
            list-label="Countries"
            search-placeholder="Search country or code…"
            empty-text="No countries found."
            class="min-w-72"
            @update:model-value="onCountry"
        >
            <template #trigger="{ trigger }">
                <PopoverAnchor as-child>
                    <div :class="cn('x-phone-input', groupClass, props.class)">
                        <PopoverTrigger as-child>
                            <button
                                v-bind="trigger"
                                type="button"
                                :disabled="disabled"
                                :aria-label="`Country: ${countryName(country)} ${dialCode(country)}`"
                                :class="
                                    cn(
                                        'flex shrink-0 items-center gap-2 rounded-l-[inherit] border-r border-border pr-2.5 pl-control-x tabular-nums disabled:cursor-not-allowed',
                                        focusClass,
                                        'focus-visible:-outline-offset-2',
                                    )
                                "
                            >
                                <XFlag :code="country" />
                                {{ dialCode(country) }}
                                <ChevronDown class="size-4 text-muted-foreground" :stroke-width="1.5" />
                            </button>
                        </PopoverTrigger>
                        <input
                            type="tel"
                            autocomplete="tel-national"
                            v-bind="{ ...control, ...$attrs }"
                            data-control
                            :value="national"
                            :disabled="disabled"
                            :class="cn(bareInputClass, 'px-3 tabular-nums')"
                            @input="onInput"
                        />
                    </div>
                </PopoverAnchor>
            </template>
            <template #option="{ option }">
                <span class="flex items-center gap-3">
                    <XFlag :code="String(option.value)" />
                    <span class="truncate">{{ option.label }}</span>
                    <span class="text-muted-foreground tabular-nums">{{ option.description }}</span>
                </span>
            </template>
        </XCombobox>
        <input v-if="name" type="hidden" :name="name" :value="model ?? ''" />
    </XField>
</template>
