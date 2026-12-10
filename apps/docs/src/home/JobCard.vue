<script setup lang="ts">
import { ArrowUpRight } from '@dunarc/icons';
import { focusClass } from '@/components/x/lib/control';

defineProps<{ title: string; text: string; href: string }>();
</script>

<!-- The slot takes six small pictures. -->
<template>
    <RouterLink :to="href" :class="['group flex flex-col gap-4.5 rounded-[1.75rem] border border-border bg-card p-3 pb-6 transition-colors hover:border-border-strong', focusClass]">
        <div inert class="grid grid-cols-3 gap-2 text-[0.8125rem] *:flex *:h-23 *:items-center *:justify-center *:gap-2 *:overflow-hidden *:rounded-[0.875rem] *:bg-background *:p-2"><slot /></div>
        <div class="px-3">
            <h3 class="flex items-center justify-between text-[1.1875rem] font-semibold tracking-tight">{{ title }}<ArrowUpRight class="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" :stroke-width="1.5" aria-hidden="true" /></h3>
            <p class="mt-1.5 text-sm text-muted-foreground">{{ text }}</p>
        </div>
    </RouterLink>
</template>
