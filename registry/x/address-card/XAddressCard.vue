<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XCard } from '@/components/x/card';
import { XFlag, countryName } from '@/components/x/countries';
import type { XAddress, XAddressLabels } from './types';

const props = defineProps<{
    title: string;
    address: XAddress;
    /** Change any label, such as { state: 'Region' }. */
    labels?: Partial<XAddressLabels>;
    /** Show blank lines with this text instead of leaving them out. */
    empty?: string;
    class?: HTMLAttributes['class'];
}>();

defineSlots<{ actions?: () => unknown }>();

const defaults: XAddressLabels = { line1: 'Address', line2: 'Address line 2', city: 'City', state: 'State', postal_code: 'Postal code' };

const rows = computed(() =>
    (Object.keys(defaults) as (keyof XAddressLabels)[])
        .map((key) => ({ label: props.labels?.[key] ?? defaults[key], value: props.address[key]?.trim() || props.empty }))
        .filter((row) => row.value),
);
</script>

<template>
    <XCard :title="title" :class="props.class">
        <template v-if="$slots.actions" #actions><slot name="actions" /></template>
        <p v-if="address.country" class="mb-4 flex items-center gap-2.5 text-sm font-medium"><XFlag :code="address.country" />{{ countryName(address.country) }}</p>
        <dl v-if="rows.length" class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-2 text-sm">
            <template v-for="row in rows" :key="row.label">
                <dt class="text-muted-foreground">{{ row.label }}</dt>
                <dd class="font-medium break-words">{{ row.value }}</dd>
            </template>
        </dl>
        <p v-else-if="!address.country" class="text-sm text-muted-foreground">No address yet.</p>
    </XCard>
</template>
