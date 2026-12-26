<script setup lang="ts">
import { ArrowRight } from '@dunarc/icons';
import ProductLink from './ProductLink.vue';

defineProps<{
    title: string;
    text: string;
    href: string;
    count?: string | number;
    isNew?: boolean;
    menu?: boolean;
    /** For phones: a lower picture, and no arrow. */
    small?: boolean;
}>();
</script>

<!-- The picture is made of real components, so it sits beside the link, not inside it. The link covers the whole card. -->
<template>
    <div class="group relative flex flex-col overflow-hidden rounded-[1.125rem] bg-muted outline-offset-2 outline-ring has-[a:focus-visible]:outline-2">
        <div inert :class="['relative overflow-hidden select-none', small ? 'h-28' : 'h-40 lg:h-49']"><slot /></div>
        <div :class="['flex flex-1 items-end gap-3', small ? 'px-3.5 pt-3 pb-3.5' : 'px-4.5 pt-4 pb-4.5']">
            <div class="min-w-0 flex-1">
                <p class="flex flex-wrap items-center gap-x-2">
                    <ProductLink :href="href" :menu="menu" class="font-semibold tracking-tight outline-none after:absolute after:inset-0">{{ title }}</ProductLink>
                    <span v-if="count" class="text-[0.8125rem] text-muted-foreground">{{ count }}</span>
                    <span v-if="isNew" class="inline-flex h-5 items-center rounded-pill bg-foreground px-2 text-[0.71875rem] font-semibold text-background">New</span>
                </p>
                <p class="mt-0.5 text-sm text-muted-foreground">{{ text }}</p>
            </div>
            <span v-if="!small" class="flex size-8 shrink-0 items-center justify-center rounded-pill bg-foreground/8 transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-has-[a:focus-visible]:bg-primary group-has-[a:focus-visible]:text-primary-foreground"><ArrowRight class="size-4" :stroke-width="1.5" aria-hidden="true" /></span>
        </div>
    </div>
</template>
