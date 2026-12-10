<script setup lang="ts">
import { Archive, ChevronDown, Clock, Tag, Trash } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';
</script>

<template>
    <div class="flex flex-col items-center gap-6">
        <XButtonGroup class="justify-center" aria-label="Message">
            <XButtonGroup>
                <XButton severity="secondary">Reply</XButton>
                <XButton severity="secondary">Forward</XButton>
            </XButtonGroup>
            <XButtonGroup>
                <XButton severity="secondary">Archive</XButton>
                <XDropdownMenu>
                    <template #trigger>
                        <XButton icon severity="secondary" aria-label="More actions">
                            <ChevronDown class="size-4" :stroke-width="1.5" />
                        </XButton>
                    </template>
                    <XDropdownMenuItem :icon="Clock">Snooze</XDropdownMenuItem>
                    <XDropdownMenuItem :icon="Tag">Add a label</XDropdownMenuItem>
                    <XDropdownMenuItem :icon="Archive">Archive all</XDropdownMenuItem>
                    <XDropdownMenuSeparator />
                    <XDropdownMenuItem :icon="Trash" danger>Delete</XDropdownMenuItem>
                </XDropdownMenu>
            </XButtonGroup>
        </XButtonGroup>
        <XButtonGroup aria-label="Publish">
            <XButton>Publish</XButton>
            <XButton icon aria-label="Publish later">
                <Clock class="size-4" :stroke-width="1.5" />
            </XButton>
        </XButtonGroup>
    </div>
</template>
