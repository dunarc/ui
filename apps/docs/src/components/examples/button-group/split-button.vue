<script setup lang="ts">
import { ChevronDown } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
</script>

<template>
    <XButtonGroup aria-label="Send invoice">
        <XButton>Send invoice</XButton>
        <XDropdownMenu>
            <template #trigger>
                <XButton icon aria-label="More ways to send">
                    <ChevronDown class="size-4" :stroke-width="1.5" />
                </XButton>
            </template>
            <XDropdownMenuItem>Send later</XDropdownMenuItem>
            <XDropdownMenuItem>Send a test to me</XDropdownMenuItem>
            <XDropdownMenuItem>Copy payment link</XDropdownMenuItem>
        </XDropdownMenu>
    </XButtonGroup>
</template>
