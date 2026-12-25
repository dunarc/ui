<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watchEffect } from 'vue';
import type { HTMLAttributes } from 'vue';
import { highlightClass, useXHighlight } from './highlight';
import { cn } from './utils';

/**
 * A background that glides between the items of its parent, such as the hovered menu item.
 * Make the parent `relative isolate`, the items `relative z-1`, and drop their own background with `[[data-highlight]_&]:bg-transparent`.
 * With `follow`, it trails the pointer over rows that have no hover state of their own, such as the links of a nav menu. It marks
 * the parent with `data-hover-highlight` instead, so it can share the parent with a highlight for the current item.
 */
const props = defineProps<{
    /** The item to sit under, such as [data-highlighted]. */
    selector: string;
    /** Rows to trail the pointer over, such as [data-nav-row]. The row under the pointer gets data-highlighted. */
    follow?: string;
    /** Extra classes while it sits under a given item, such as a red tint under a delete item. */
    itemClass?: (item: HTMLElement) => HTMLAttributes['class'];
    class?: HTMLAttributes['class'];
}>();

const element = ref<HTMLElement>();
const parent = computed(() => element.value?.parentElement);
const highlight = useXHighlight(parent, () => props.selector);

watchEffect(() => parent.value?.toggleAttribute(props.follow ? 'data-hover-highlight' : 'data-highlight', highlight.ready.value));

/** The row under the pointer, marked so the highlight can find it. */
let hovered: HTMLElement | null = null;

function mark(row: HTMLElement | null): void {
    if (row === hovered) {
        return;
    }

    hovered?.removeAttribute('data-highlighted');
    row?.setAttribute('data-highlighted', '');
    hovered = row;
}

/** Between rows, such as in the gap or over a group's label, it stays on the last row, so it glides on instead of blinking. */
function onOver(event: PointerEvent): void {
    const row = props.follow ? (event.target as Element).closest<HTMLElement>(props.follow) : null;

    if (row && parent.value?.contains(row)) {
        mark(row);
    }
}

const onLeave = (): void => mark(null);

watchEffect((cleanup) => {
    const root = parent.value;

    if (!root || !props.follow) {
        return;
    }

    root.addEventListener('pointerover', onOver);
    root.addEventListener('pointerleave', onLeave);
    cleanup(() => {
        root.removeEventListener('pointerover', onOver);
        root.removeEventListener('pointerleave', onLeave);
        mark(null);
    });
});

onBeforeUnmount(() => mark(null));
</script>

<template>
    <span
        ref="element"
        aria-hidden="true"
        :class="cn(highlightClass, 'rounded-[calc(var(--radius)-0.25rem)] bg-muted', highlight.target.value && itemClass?.(highlight.target.value), props.class)"
        :style="highlight.style.value"
    />
</template>
