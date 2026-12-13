<script setup lang="ts">
import { DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from 'reka-ui';
import type { Component } from 'vue';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { menuHighlightTone, menuItemClass } from './itemClass';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

defineProps<{ label: string; icon?: Component; disabled?: boolean }>();
</script>

<template>
    <DropdownMenuSub>
        <DropdownMenuSubTrigger :disabled="disabled" :class="menuItemClass">
            <XIcon :icon="icon" v-if="icon" class="text-muted-foreground" aria-hidden="true" />
            <span class="min-w-0 flex-1">{{ label }}</span>
            <XIcon name="chevronRight" class="text-muted-foreground" />
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
            <DropdownMenuSubContent :side-offset="4" :collision-padding="8" :class="cn(menuClass, 'relative isolate min-w-44 p-1')">
                <XHighlight selector="[data-highlighted]" :item-class="menuHighlightTone" />
                <slot />
            </DropdownMenuSubContent>
        </DropdownMenuPortal>
    </DropdownMenuSub>
</template>
