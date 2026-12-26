<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue';
import type { XEmoji, XEmojiGroup } from './types';

/** The emoji themselves. A component of its own, so moving the pointer over them does not draw two thousand buttons again. */
const props = defineProps<{
    groups: XEmojiGroup[];
    columns: number;
    /** Marks the first one, which Enter picks from the search. */
    markFirst?: boolean;
}>();

const emit = defineEmits<{
    pick: [emoji: XEmoji];
    /** The pointer or the keyboard is on it. */
    look: [emoji: XEmoji];
    /** The group at the top while scrolling. */
    group: [index: number];
    /** Up from the first row, or a letter that belongs in the search. */
    leave: [];
}>();

const root = useTemplateRef<HTMLElement>('root');

const buttonAt = (group: number, index: number) => root.value?.querySelector<HTMLElement>(`[data-at="${group}-${index}"]`);

function placeOf(event: Event): { group: number; index: number } | undefined {
    const at = (event.target as Element).closest<HTMLElement>('[data-at]')?.dataset.at?.split('-').map(Number);

    return at ? { group: at[0]!, index: at[1]! } : undefined;
}

function emojiOf(event: Event): XEmoji | undefined {
    const place = placeOf(event);

    return place && props.groups[place.group]?.emojis[place.index];
}

function pick(event: Event): void {
    const emoji = emojiOf(event);

    if (emoji) {
        emit('pick', emoji);
    }
}

function look(event: Event): void {
    const emoji = emojiOf(event);

    if (emoji) {
        emit('look', emoji);
    }
}

/** Tab goes to one emoji only, and the arrow keys do the rest. */
function setStop(button?: Element | null): void {
    root.value?.querySelectorAll('[tabindex="0"]').forEach((other) => other.setAttribute('tabindex', '-1'));
    button?.setAttribute('tabindex', '0');
}

function focusOn(event: FocusEvent): void {
    setStop((event.target as Element).closest('[data-at]'));
    look(event);
}

/** Where an arrow key goes. Up and down keep their column, also into the next group. */
function nextPlace(key: string, group: number, index: number): { group: number; index: number } | undefined {
    const size = props.groups[group]!.emojis.length;
    const column = index % props.columns;
    const before = props.groups[group - 1]?.emojis.length ?? 0;
    const after = props.groups[group + 1]?.emojis.length ?? 0;

    if (key === 'ArrowRight') {
        return index + 1 < size ? { group, index: index + 1 } : { group: group + 1, index: 0 };
    }

    if (key === 'ArrowLeft') {
        return index > 0 ? { group, index: index - 1 } : { group: group - 1, index: before - 1 };
    }

    if (key === 'ArrowDown') {
        const isLastRow = Math.floor(index / props.columns) === Math.floor((size - 1) / props.columns);

        return isLastRow ? { group: group + 1, index: Math.min(column, after - 1) } : { group, index: Math.min(index + props.columns, size - 1) };
    }

    if (key === 'ArrowUp') {
        const lastRow = Math.floor((before - 1) / props.columns) * props.columns;

        return index >= props.columns ? { group, index: index - props.columns } : { group: group - 1, index: Math.min(lastRow + column, before - 1) };
    }

    return undefined;
}

function move(event: KeyboardEvent): void {
    const place = placeOf(event);

    if (!place || event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    // The letter itself lands in the search, which has the focus by the time it is typed.
    if (event.key.length === 1 && event.key !== ' ') {
        emit('leave');

        return;
    }

    const isRtl = getComputedStyle(root.value!).direction === 'rtl';
    const flipped = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[event.key];
    const next = nextPlace((isRtl && flipped) || event.key, place.group, place.index);

    if (!next) {
        return;
    }

    event.preventDefault();

    const button = buttonAt(next.group, next.index);

    if (button) {
        button.focus();
    } else if (event.key === 'ArrowUp') {
        emit('leave');
    }
}

function scrolled(): void {
    const top = root.value!.scrollTop + 4;
    const sections = [...root.value!.querySelectorAll('section')];

    emit('group', Math.max(0, sections.findLastIndex((section) => section.offsetTop <= top)));
}

function goTo(group: number): void {
    const section = root.value?.querySelectorAll('section')[group];

    if (section) {
        root.value!.scrollTop = section.offsetTop;
        setStop(section.querySelector('[data-at]'));
    }
}

watch(
    () => props.groups,
    async () => {
        await nextTick();
        setStop(buttonAt(0, 0));
    },
);

defineExpose({
    goTo,
    focus: () => root.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(),
});
</script>

<template>
    <div ref="root" class="relative overflow-y-auto overscroll-contain px-2.5 pb-2.5" @click="pick" @pointerover="look" @focusin="focusOn" @keydown="move" @scroll.passive="scrolled">
        <!-- Groups out of view are skipped while drawing, and keep the height they would have. -->
        <section
            v-for="(group, at) in groups"
            :key="group.title"
            :aria-label="group.title"
            class="[content-visibility:auto]"
            :style="{ containIntrinsicSize: `auto ${2.125 + Math.ceil(group.emojis.length / columns) * 2.5}rem` }"
        >
            <p aria-hidden="true" class="sticky top-0 z-1 flex h-8.5 items-center bg-card px-1 pt-1 text-xs font-medium text-muted-foreground">{{ group.title }}</p>
            <div class="grid" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }">
                <button
                    v-for="(item, index) in group.emojis"
                    :key="item.emoji"
                    type="button"
                    :data-at="`${at}-${index}`"
                    :tabindex="at === 0 && index === 0 ? 0 : -1"
                    :aria-label="item.name"
                    :class="['x-emoji flex h-10 touch-manipulation items-center justify-center rounded-md text-[1.4375rem] leading-none outline-none hover:bg-muted focus-visible:bg-muted focus-visible:inset-ring-2 focus-visible:inset-ring-ring', markFirst && at === 0 && index === 0 && 'bg-muted']"
                >
                    <img v-if="item.src" :src="item.src" alt="" loading="lazy" class="size-6.5 rounded-sm object-contain" />
                    <template v-else>{{ item.emoji }}</template>
                </button>
            </div>
        </section>
        <slot />
    </div>
</template>
