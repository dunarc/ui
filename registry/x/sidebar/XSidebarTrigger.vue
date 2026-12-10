<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useSidebar } from './context';
import XIcon from '@/components/x/lib/XIcon.vue';

const { open, mobileOpen, toggle } = useSidebar();
</script>

<template>
    <XButton icon size="sm" severity="neutral" scheme="ghost" class="hidden lg:inline-flex" :aria-label="open ? 'Collapse sidebar' : 'Expand sidebar'" :aria-expanded="open" @click="toggle"><XIcon name="sidebar" class="size-5" /></XButton>
    <XButton icon severity="neutral" scheme="ghost" class="-ml-2 size-11 lg:hidden" aria-label="Open menu" aria-haspopup="dialog" @click="mobileOpen = true"><XIcon name="menu" class="size-5" /></XButton>
</template>
