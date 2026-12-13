<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import XIcon from '@/components/x/lib/XIcon.vue';

withDefaults(
    defineProps<{
        /** Where it goes, such as "Back to customers". Read by screen readers. */
        label: string;
        /** Without it, listen for the click. */
        href?: string;
        /** Words shown next to the arrow, such as "Customers". Put them in the label too. */
        text?: string;
        /** A button, or a quiet link for the top of a page. */
        variant?: 'button' | 'link';
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'button' },
);
</script>

<template>
    <XLink
        v-if="variant === 'link'"
        :as="href ? undefined : 'button'"
        :href="href"
        :type="href ? undefined : 'button'"
        :aria-label="label"
        :class="cn('inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground', focusClass, $props.class)"
    >
        <XIcon name="chevronLeft" class="size-4" />
        <span v-if="text">{{ text }}</span>
    </XLink>
    <XButton v-else :icon="!text" severity="secondary" :as-child="Boolean(href)" :aria-label="label" :class="$props.class">
        <XLink v-if="href" :href="href"><XIcon name="chevronLeft" class="size-4.5" />{{ text }}</XLink>
        <template v-else><XIcon name="chevronLeft" class="size-4.5" />{{ text }}</template>
    </XButton>
</template>
