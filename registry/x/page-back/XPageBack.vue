<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import XIcon from '@/components/x/lib/XIcon.vue';

defineProps<{
    /** Where it goes, such as "Back to customers". */
    label: string;
    /** Without it, listen for the click. */
    href?: string;
    class?: HTMLAttributes['class'];
}>();
</script>

<template>
    <XButton icon severity="secondary" :as-child="Boolean(href)" :aria-label="label" :class="$props.class">
        <XLink v-if="href" :href="href"><XIcon name="chevronLeft" class="size-4.5" /></XLink>
        <XIcon name="chevronLeft" v-else class="size-4.5" />
    </XButton>
</template>
