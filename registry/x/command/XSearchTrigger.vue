<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { XKbd } from '@/components/x/kbd';
import { controlClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { useModifierKey } from './keys';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(defineProps<{ label?: string; class?: HTMLAttributes['class'] }>(), { label: 'Search' });

const modifier = useModifierKey();
</script>

<template>
    <button type="button" aria-haspopup="dialog" :class="cn('x-search-trigger flex h-control w-full max-w-md min-w-0 items-center gap-2 rounded-lg px-control-x text-sm', controlClass, props.class)">
        <XIcon name="search" class="size-4 shrink-0 text-muted-foreground" />
        <span class="min-w-0 flex-1 truncate text-left text-muted-foreground">{{ label }}</span>
        <span class="hidden shrink-0 gap-1 sm:flex" aria-hidden="true"><XKbd>{{ modifier }}</XKbd><XKbd>K</XKbd></span>
    </button>
</template>
