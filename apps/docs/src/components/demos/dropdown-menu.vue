<script setup lang="ts">
import { Copy, FolderInput, Pencil, Trash2 } from '@lucide/vue';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import {
    XDropdownMenu,
    XDropdownMenuCheckbox,
    XDropdownMenuItem,
    XDropdownMenuLabel,
    XDropdownMenuSeparator,
    XDropdownMenuSub,
} from '@/components/x/dropdown-menu';

const totals = ref(true);
</script>

<template>
    <XDropdownMenu>
        <template #trigger><XButton severity="secondary">Actions</XButton></template>
        <XDropdownMenuLabel>INV-1034</XDropdownMenuLabel>
        <XDropdownMenuItem :icon="Pencil" shortcut="E">Edit</XDropdownMenuItem>
        <XDropdownMenuItem :icon="Copy">Duplicate</XDropdownMenuItem>
        <XDropdownMenuSub label="Move to" :icon="FolderInput">
            <XDropdownMenuItem>Archive</XDropdownMenuItem>
            <XDropdownMenuItem>Drafts</XDropdownMenuItem>
        </XDropdownMenuSub>
        <XDropdownMenuCheckbox v-model="totals">Show totals</XDropdownMenuCheckbox>
        <XDropdownMenuSeparator />
        <XDropdownMenuItem :icon="Trash2" danger>Delete</XDropdownMenuItem>
    </XDropdownMenu>
</template>
