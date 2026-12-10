<script setup lang="ts">
import { Copy, Eye, FolderInput, Pencil, Trash } from '@dunarc/icons';
import { ref } from 'vue';
import { XContextMenu } from '@/components/x/context-menu';
import { XDropdownMenuCheckbox, XDropdownMenuItem, XDropdownMenuSeparator, XDropdownMenuSub } from '@/components/x/dropdown-menu';

const pinned = ref(false);
</script>

<template>
    <XContextMenu>
        <template #trigger>
            <div tabindex="0" class="flex h-44 w-full max-w-sm items-center justify-center rounded-card border border-dashed border-border-strong text-sm text-muted-foreground outline-ring">
                <span class="pointer-coarse:hidden">Right-click here</span><span class="hidden pointer-coarse:inline">Press and hold here</span>
            </div>
        </template>
        <XDropdownMenuItem :icon="Eye">Open</XDropdownMenuItem>
        <XDropdownMenuItem :icon="Pencil" shortcut="E">Rename</XDropdownMenuItem>
        <XDropdownMenuItem :icon="Copy" shortcut="⌘D">Duplicate</XDropdownMenuItem>
        <XDropdownMenuSub label="Move to" :icon="FolderInput">
            <XDropdownMenuItem>Archive</XDropdownMenuItem>
            <XDropdownMenuItem>Drafts</XDropdownMenuItem>
        </XDropdownMenuSub>
        <XDropdownMenuCheckbox v-model="pinned">Pin to top</XDropdownMenuCheckbox>
        <XDropdownMenuSeparator />
        <XDropdownMenuItem :icon="Trash" danger>Delete</XDropdownMenuItem>
    </XContextMenu>
</template>
