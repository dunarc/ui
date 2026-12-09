<script setup lang="ts">
import { HoverCardContent, HoverCardPortal, HoverCardRoot, HoverCardTrigger, useId } from 'reka-ui';
import { nextTick, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        side?: 'top' | 'right' | 'bottom' | 'left';
        align?: 'start' | 'center' | 'end';
        /** Milliseconds before it opens. */
        delay?: number;
        /** Read by screen readers on the trigger, such as how to reach the links in the card. */
        hint?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'bottom', align: 'start', delay: 300, ...xConfig.components.hoverCard },
);

defineSlots<{ /** A link or button. */ trigger: () => unknown; default: () => unknown }>();

const open = defineModel<boolean>('open', { default: false });

const id = useId(undefined, 'x-hover-card');
const hintId = `${id}-hint`;

/*
 * Reka keeps the card out of the Tab order, because it closes when the trigger loses focus.
 * Down arrow on the trigger moves focus into the card and keeps it open until focus leaves it.
 */
const inside = ref(false);
let trigger: HTMLElement | null = null;
let skipNextOpen = false;

const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]';

function card(): HTMLElement | null {
    return document.getElementById(id);
}

function items(): HTMLElement[] {
    return [...(card()?.querySelectorAll<HTMLElement>(focusable) ?? [])].filter((element) => !element.closest('[inert], [hidden]'));
}

/** The card's content can load on first use, so wait a few frames for it. */
async function cardShown(): Promise<void> {
    await nextTick();
    for (let frame = 0; frame < 30 && !card(); frame++) await new Promise((resolve) => setTimeout(resolve, 16));
}

function setOpen(value: boolean): void {
    if (!value && inside.value) return;
    if (value && skipNextOpen) {
        skipNextOpen = false;

        return;
    }
    open.value = value;
}

function close(): void {
    inside.value = false;
    open.value = false;
}

async function onTriggerKeydown(event: KeyboardEvent): Promise<void> {
    if (event.key !== 'ArrowDown' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (open.value && items().length === 0) return;
    event.preventDefault();
    event.stopPropagation();
    trigger = event.currentTarget as HTMLElement;
    open.value = true;
    await cardShown();
    const targets = items();
    if (!targets.length) return;
    // Reka set them to -1 so Tab would skip them. While focus is inside, Tab moves between them.
    targets.forEach((element) => element.getAttribute('tabindex') === '-1' && element.removeAttribute('tabindex'));
    inside.value = true;
    targets[0]!.focus();
}

/** The next element after the trigger that Tab would reach. */
function afterTrigger(): HTMLElement | undefined {
    const all = [...document.querySelectorAll<HTMLElement>(focusable)].filter(
        (element) => element.tabIndex >= 0 && !card()?.contains(element) && element.getClientRects().length > 0,
    );

    return trigger ? all[all.indexOf(trigger) + 1] : undefined;
}

function backToTrigger(): void {
    close();
    skipNextOpen = true;
    trigger?.focus();
}

function onCardKeydown(event: KeyboardEvent): void {
    if (!inside.value || event.key !== 'Tab') return;
    const targets = items();
    const index = targets.indexOf(document.activeElement as HTMLElement);
    if (event.shiftKey && index === 0) {
        event.preventDefault();
        backToTrigger();
    } else if (!event.shiftKey && index === targets.length - 1) {
        event.preventDefault();
        const next = afterTrigger();
        close();
        (next ?? trigger)?.focus();
    }
}

function onEscape(): void {
    if (inside.value) backToTrigger();
}

/** Focus left the card some other way, such as a click elsewhere. */
function onCardFocusout(event: FocusEvent): void {
    const to = event.relatedTarget as Node | null;
    if (inside.value && !card()?.contains(to)) close();
}
</script>

<template>
    <HoverCardRoot :open="open" :open-delay="delay" :close-delay="150" @update:open="setOpen">
        <HoverCardTrigger as-child :aria-describedby="hint ? hintId : undefined" @keydown="onTriggerKeydown"><slot name="trigger" /></HoverCardTrigger>
        <span v-if="hint" :id="hintId" hidden>{{ hint }}</span>
        <HoverCardPortal>
            <HoverCardContent
                :id="id"
                :side="side"
                :align="align"
                :side-offset="6"
                :collision-padding="8"
                :class="cn('x-hover-card', menuClass, 'w-72 max-w-[calc(100vw-1rem)] p-4 text-sm', props.class)"
                @keydown="onCardKeydown"
                @focusout="onCardFocusout"
                @escape-key-down="onEscape"
                @pointer-down-outside="close"
            >
                <slot />
            </HoverCardContent>
        </HoverCardPortal>
    </HoverCardRoot>
</template>
