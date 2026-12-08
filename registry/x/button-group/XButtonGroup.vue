<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(defineProps<{ orientation?: 'horizontal' | 'vertical'; class?: HTMLAttributes['class'] }>(), { orientation: 'horizontal' });

/**
 * Buttons share one line: the second gives up its border. Solid colours have no border, so they get a faint line in their text colour.
 * Fields overlap by 1px, so all four sides can show the focus. Their rounded box is inside the field.
 */
const joinClass = {
    horizontal:
        '[&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none [&>*:not(.x-field,:first-child)]:border-s-0 [&>.border-transparent:not(.bg-transparent,:first-child)]:border-s [&>.border-transparent:not(.bg-transparent,:first-child)]:border-s-current/15 [&>.x-field:not(:first-child)]:-ms-px [&>.x-field:not(:first-child)_.rounded-lg]:rounded-s-none [&>.x-field:not(:last-child)_.rounded-lg]:rounded-e-none',
    vertical:
        'flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*:not(.x-field,:first-child)]:border-t-0 [&>.border-transparent:not(.bg-transparent,:first-child)]:border-t [&>.border-transparent:not(.bg-transparent,:first-child)]:border-t-current/15 [&>.x-field:not(:first-child)]:-mt-px [&>.x-field:not(:first-child)_.rounded-lg]:rounded-t-none [&>.x-field:not(:last-child)_.rounded-lg]:rounded-b-none',
};
</script>

<template>
    <div
        role="group"
        :class="
            cn(
                'x-button-group flex w-fit max-w-full items-stretch *:relative *:focus-within:z-10 *:hover:z-1 *:focus-visible:z-10 has-[>.x-button-group]:flex-wrap has-[>.x-button-group]:gap-2 has-[>.x-field]:w-full',
                joinClass[orientation],
                props.class,
            )
        "
    >
        <slot />
    </div>
</template>
