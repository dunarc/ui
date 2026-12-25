<script setup lang="ts">
import { ChevronDown } from '@dunarc/icons';
import { computed } from 'vue';
import { XButton } from '@/components/x/button';
import {
    XDropdownMenu,
    XDropdownMenuRadio,
} from '@/components/x/dropdown-menu';

/* Newest or oldest first, for an activity feed. */
const sort = defineModel<'newest' | 'oldest'>({ required: true });

const options = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
];

const label = computed(
    () => options.find((option) => option.value === sort.value)?.label,
);
</script>

<template>
    <XDropdownMenu align="end">
        <template #trigger>
            <XButton severity="neutral" scheme="ghost">
                {{ label }}
                <ChevronDown class="size-3.5 text-muted-foreground" />
            </XButton>
        </template>
        <XDropdownMenuRadio v-model="sort" :options label="Order" />
    </XDropdownMenu>
</template>
