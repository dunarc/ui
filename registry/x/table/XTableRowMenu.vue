<script setup lang="ts">
import { EllipsisVertical } from '@lucide/vue';
import { XButton } from '@/components/x/button';
import { XDropdownMenu } from '@/components/x/dropdown-menu';

withDefaults(defineProps<{ /** Say which row: "Actions for Acme Ltd". */ label?: string }>(), { label: 'Row actions' });
</script>

<template>
    <XDropdownMenu>
        <template #trigger>
            <XButton icon size="sm" severity="neutral" scheme="ghost" :aria-label="label"><EllipsisVertical class="size-4" :stroke-width="1.5" /></XButton>
        </template>
        <slot />
    </XDropdownMenu>
</template>
