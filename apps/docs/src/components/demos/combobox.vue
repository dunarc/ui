<script setup lang="ts">
import { ChevronDown } from '@dunarc/icons';
import { PopoverTrigger } from 'reka-ui';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCombobox } from '@/components/x/combobox';

const team = ref<string | null>(null);

const teams = [
    { value: 'sales', label: 'Sales', description: '12 people' },
    { value: 'support', label: 'Support', description: '8 people' },
    { value: 'finance', label: 'Finance', description: '3 people' },
];
</script>

<template>
    <XCombobox v-model="team" :options="teams" filter list-label="Teams">
        <template #trigger="{ trigger, selected }">
            <PopoverTrigger as-child>
                <XButton v-bind="trigger" severity="secondary" aria-label="Team">
                    {{ selected[0]?.label ?? 'All teams' }}
                    <template #trailing><ChevronDown class="size-4" :stroke-width="1.5" /></template>
                </XButton>
            </PopoverTrigger>
        </template>
    </XCombobox>
</template>
