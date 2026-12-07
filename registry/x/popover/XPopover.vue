<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(
    defineProps<{
        /** Names the panel for screen readers. */
        label: string;
        side?: 'top' | 'right' | 'bottom' | 'left';
        align?: 'start' | 'center' | 'end';
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'bottom', align: 'start', ...xConfig.components.popover },
);

defineSlots<{ trigger: () => unknown; default: (props: { close: () => void }) => unknown }>();
</script>

<template>
    <PopoverRoot v-model:open="open">
        <PopoverTrigger as-child><slot name="trigger" /></PopoverTrigger>
        <PopoverPortal>
            <PopoverContent
                :side="side"
                :align="align"
                :side-offset="6"
                :collision-padding="8"
                :aria-label="label"
                :class="cn('x-popover', menuClass, 'max-h-(--reka-popover-content-available-height) w-72 max-w-[calc(100vw-1rem)] overflow-y-auto p-4 text-sm', props.class)"
            >
                <slot :close="() => (open = false)" />
            </PopoverContent>
        </PopoverPortal>
    </PopoverRoot>
</template>
