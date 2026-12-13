<script setup lang="ts">
import { DropdownMenuItem } from 'reka-ui';
import type { Component, HTMLAttributes } from 'vue';
import { XLink } from '@/components/x/link';
import { cn } from '@/components/x/lib/utils';
import { menuItemClass } from './itemClass';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = defineProps<{
    icon?: Component;
    /** Makes the item a link. */
    href?: string;
    /** Opens the link in a new tab. */
    external?: boolean;
    /** Red, for deleting. */
    danger?: boolean;
    disabled?: boolean;
    /** Keys shown on the right, such as ⌘D. */
    shortcut?: string;
    class?: HTMLAttributes['class'];
}>();

defineEmits<{ select: [event: Event] }>();
</script>

<template>
    <DropdownMenuItem as-child :disabled="disabled" @select="$emit('select', $event)">
        <XLink as="div" :data-danger="danger ? '' : undefined" :href="href" :external="external" :class="cn(menuItemClass, danger && 'text-destructive-ink data-highlighted:bg-destructive-ink/10', props.class)">
            <XIcon :icon="icon" v-if="icon" :class="!danger && 'text-muted-foreground'" aria-hidden="true" />
            <span class="min-w-0 flex-1"><slot /></span>
            <span v-if="shortcut" class="text-xs text-muted-foreground">{{ shortcut }}</span>
        </XLink>
    </DropdownMenuItem>
</template>
