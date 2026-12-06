<script setup lang="ts">
import { ChevronRight } from '@lucide/vue';
import { DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from 'reka-ui';
import type { Component } from 'vue';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { menuItemClass } from './itemClass';

defineProps<{ label: string; icon?: Component; disabled?: boolean }>();
</script>

<template>
    <DropdownMenuSub>
        <DropdownMenuSubTrigger :disabled="disabled" :class="menuItemClass">
            <component :is="icon" v-if="icon" class="text-muted-foreground" :stroke-width="1.5" aria-hidden="true" />
            <span class="min-w-0 flex-1">{{ label }}</span>
            <ChevronRight class="text-muted-foreground" :stroke-width="1.5" />
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
            <DropdownMenuSubContent :side-offset="4" :collision-padding="8" :class="cn(menuClass, 'min-w-44 p-1')"><slot /></DropdownMenuSubContent>
        </DropdownMenuPortal>
    </DropdownMenuSub>
</template>
