<script setup lang="ts">
import { Check } from '@lucide/vue';
import { DropdownMenuCheckboxItem, DropdownMenuItemIndicator } from 'reka-ui';
import { menuItemClass } from './itemClass';

const checked = defineModel<boolean>({ default: false });

defineProps<{ disabled?: boolean }>();
</script>

<template>
    <!-- Choosing keeps the menu open, so several can be switched at once. -->
    <DropdownMenuCheckboxItem v-model="checked" :disabled="disabled" :class="menuItemClass" @select.prevent>
        <span class="min-w-0 flex-1"><slot /></span>
        <span class="size-4 shrink-0"><DropdownMenuItemIndicator><Check class="size-4" :stroke-width="1.5" /></DropdownMenuItemIndicator></span>
    </DropdownMenuCheckboxItem>
</template>
