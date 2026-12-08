<script setup lang="ts">
import { ContextMenuContent, ContextMenuPortal, ContextMenuRoot, ContextMenuTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{
    /** Gives the browser's own menu back. */
    disabled?: boolean;
    class?: HTMLAttributes['class'];
}>();

defineSlots<{
    /** One element to right-click. */
    trigger: () => unknown;
    /** The items of XDropdownMenu. */
    default: () => unknown;
}>();
</script>

<template>
    <ContextMenuRoot v-model:open="open">
        <!-- On phones a long press opens the menu, so it must not select text too. -->
        <ContextMenuTrigger as-child :disabled="disabled" :class="!disabled && 'pointer-coarse:select-none'"><slot name="trigger" /></ContextMenuTrigger>
        <ContextMenuPortal>
            <ContextMenuContent :collision-padding="8" :class="cn('x-context-menu', menuClass, 'max-h-(--reka-context-menu-content-available-height) max-w-[calc(100vw-1rem)] min-w-48 overflow-y-auto p-1', props.class)">
                <slot />
            </ContextMenuContent>
        </ContextMenuPortal>
    </ContextMenuRoot>
</template>
