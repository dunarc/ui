<script setup lang="ts">
import { ChevronLeft } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';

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
        <XLink v-if="href" :href="href"><ChevronLeft class="size-4.5" :stroke-width="1.5" /></XLink>
        <ChevronLeft v-else class="size-4.5" :stroke-width="1.5" />
    </XButton>
</template>
