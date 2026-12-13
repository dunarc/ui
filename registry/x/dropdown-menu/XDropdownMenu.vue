<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import { menuHighlightTone } from './itemClass';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{ side?: 'top' | 'right' | 'bottom' | 'left'; align?: 'start' | 'center' | 'end'; class?: HTMLAttributes['class'] }>(),
    { side: 'bottom', align: 'end', ...xConfig.components.dropdownMenu },
);

defineSlots<{ trigger: () => unknown; default: () => unknown }>();
</script>

<template>
    <DropdownMenuRoot v-model:open="open">
        <DropdownMenuTrigger as-child><slot name="trigger" /></DropdownMenuTrigger>
        <DropdownMenuPortal>
            <DropdownMenuContent
                :side="side"
                :align="align"
                :side-offset="6"
                :collision-padding="8"
                :class="cn('x-dropdown-menu', menuClass, 'relative isolate max-h-(--reka-dropdown-menu-content-available-height) max-w-[calc(100vw-1rem)] min-w-48 overflow-y-auto p-1', props.class)"
            >
                <XHighlight selector="[data-highlighted]" :item-class="menuHighlightTone" />
                <slot />
            </DropdownMenuContent>
        </DropdownMenuPortal>
    </DropdownMenuRoot>
</template>
