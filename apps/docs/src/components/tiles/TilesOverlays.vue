<script setup lang="ts">
import { MousePointer, PanelRight } from '@dunarc/icons';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XKbd, XKbdGroup } from '@/components/x/kbd';
import { people as cast } from '../media';

defineProps<{ name: string }>();

const panel = 'flex flex-col gap-3.5 rounded-card border border-border bg-card p-3.5 text-start';
</script>

<template>
    <span v-if="name === 'bottom-sheet'" class="h-16.5 w-3/5 self-end rounded-t-lg border border-b-0 border-border bg-muted" />
    <XKbdGroup v-else-if="name === 'command'"><XKbd>⌘</XKbd><XKbd>K</XKbd></XKbdGroup>
    <span v-else-if="name === 'context-menu'" class="relative"><span class="block rounded-card border border-border bg-card py-3 ps-4 pe-8 text-start text-[0.8125rem] leading-[1.9]">Open<br />Rename<br />Delete</span><MousePointer class="absolute -start-3.5 -top-3.5 size-5 fill-foreground" :stroke-width="1.5" /></span>
    <span v-else-if="name === 'dialog'" :class="panel"><span class="text-[0.9375rem] font-semibold">Delete?</span><span class="flex gap-2.5"><XButton size="xs" severity="secondary">Cancel</XButton><XButton size="xs" severity="danger">Delete</XButton></span></span>
    <PanelRight v-else-if="name === 'drawer'" class="size-8.5" :stroke-width="1.5" />
    <span v-else-if="name === 'dropdown-menu'" class="rounded-card border border-border bg-card py-3 ps-4 pe-8 text-start text-[0.8125rem] leading-[1.9]">Edit<br />Copy<br />Delete</span>
    <span v-else-if="name === 'hover-card'" class="flex items-center gap-2.5"><XAvatar decorative colorful size="sm" name="Ada Okafor" :src="cast.ada.src" />Ada Okafor</span>
    <span v-else-if="name === 'popover'" :class="panel"><span class="text-[0.9375rem] font-semibold">Rename</span><XButton size="xs">Save</XButton></span>
    <span v-else-if="name === 'tooltip'" class="relative rounded-[0.625rem] bg-foreground px-2.75 py-1.75 text-xs text-background after:absolute after:start-1/2 after:-bottom-1 after:size-2.5 after:-translate-x-1/2 after:rotate-45 after:rounded-[2px] after:bg-foreground">Copy link</span>
</template>
