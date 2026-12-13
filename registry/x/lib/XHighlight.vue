<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import type { HTMLAttributes } from 'vue';
import { highlightClass, useXHighlight } from './highlight';
import { cn } from './utils';

/**
 * A background that glides between the items of its parent, such as the hovered menu item.
 * Make the parent `relative isolate`, the items `relative z-1`, and drop their own background with `[[data-highlight]_&]:bg-transparent`.
 */
const props = defineProps<{
    /** The item to sit under, such as [data-highlighted]. */
    selector: string;
    /** Extra classes while it sits under a given item, such as a red tint under a delete item. */
    itemClass?: (item: HTMLElement) => HTMLAttributes['class'];
    class?: HTMLAttributes['class'];
}>();

const element = ref<HTMLElement>();
const highlight = useXHighlight(
    computed(() => element.value?.parentElement),
    () => props.selector,
);

watchEffect(() => element.value?.parentElement?.toggleAttribute('data-highlight', highlight.ready.value));
</script>

<template>
    <span
        ref="element"
        aria-hidden="true"
        :class="cn(highlightClass, 'rounded-[calc(var(--radius)-0.25rem)] bg-muted', highlight.target.value && itemClass?.(highlight.target.value), props.class)"
        :style="highlight.style.value"
    />
</template>
