<script setup lang="ts">
import { computed } from 'vue';
import { countryOptions, XFlag } from '@/components/x/countries';
import { XSelect, type XOptionValue } from '@/components/x/select';

/** Two-letter country code, or an array of them with `multiple`. */
const model = defineModel<XOptionValue | XOptionValue[] | null>({ default: null });

const props = withDefaults(
    defineProps<{
        /** Limit the list to these codes. */
        only?: string[];
        placeholder?: string;
    }>(),
    { placeholder: 'Select a country' },
);

const options = computed(() =>
    props.only ? countryOptions.filter((option) => props.only!.includes(String(option.value))) : countryOptions,
);
</script>

<template>
    <XSelect v-model="model" :options="options" filter search-placeholder="Search countries…" :placeholder="placeholder">
        <template #value="{ option }">
            <span class="flex items-center gap-2"><XFlag :code="String(option.value)" /><span class="truncate">{{ option.label }}</span></span>
        </template>
        <template #option="{ option }">
            <span class="flex items-center gap-3"><XFlag :code="String(option.value)" /><span class="truncate">{{ option.label }}</span></span>
        </template>
    </XSelect>
</template>
