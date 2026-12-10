<script setup lang="ts">
import { Copy, Share } from '@dunarc/icons';
import { ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XContextMenu } from '@/components/x/context-menu';
import { XDropdownMenuCheckbox, XDropdownMenuItem, XDropdownMenuLabel, XDropdownMenuRadio, XDropdownMenuSeparator, XDropdownMenuSub } from '@/components/x/dropdown-menu';

const grid = ref(true);
const sort = ref('name');
const sorts = [{ value: 'name', label: 'Name' }, { value: 'date', label: 'Date' }];
</script>

<template>
    <XContextMenu>
        <template #trigger>
            <XCard tabindex="0" class="w-64 text-center outline-ring">Right-click here</XCard>
        </template>
        <XDropdownMenuItem :icon="Copy" shortcut="⌘C">Copy</XDropdownMenuItem>
        <XDropdownMenuSub label="Share" :icon="Share">
            <XDropdownMenuItem>Email</XDropdownMenuItem>
            <XDropdownMenuItem>Copy link</XDropdownMenuItem>
        </XDropdownMenuSub>
        <XDropdownMenuSeparator />
        <XDropdownMenuCheckbox v-model="grid">Show grid</XDropdownMenuCheckbox>
        <XDropdownMenuSeparator />
        <XDropdownMenuLabel>Sort by</XDropdownMenuLabel>
        <XDropdownMenuRadio v-model="sort" label="Sort by" :options="sorts" />
    </XContextMenu>
</template>
