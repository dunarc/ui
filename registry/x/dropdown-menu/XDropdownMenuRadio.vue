<script setup lang="ts" generic="T extends string">
import { DropdownMenuItemIndicator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from 'reka-ui';
import { menuItemClass } from './itemClass';
import XIcon from '@/components/x/lib/XIcon.vue';

const model = defineModel<T>();

defineProps<{
    options: { value: T; label: string; disabled?: boolean }[];
    /** Names the group for screen readers. */
    label?: string;
}>();
</script>

<template>
    <DropdownMenuRadioGroup :model-value="model" :aria-label="label" @update:model-value="model = $event as T">
        <DropdownMenuRadioItem v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled" :class="menuItemClass">
            <span class="min-w-0 flex-1">{{ option.label }}</span>
            <span class="size-4 shrink-0"><DropdownMenuItemIndicator><XIcon name="check" class="size-4" /></DropdownMenuItemIndicator></span>
        </DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
</template>
