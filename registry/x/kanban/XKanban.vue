<script setup lang="ts" generic="T extends XKanbanCard">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue';
import type { CSSProperties, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { motionTime } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import { cardsIn, hasRoom, moveCard } from './move';
import type { XKanbanCard, XKanbanColumn, XKanbanId, XKanbanMove } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/** Every card, in order. A card's column is its `column` field. */
const cards = defineModel<T[]>({ required: true });

const props = withDefaults(
    defineProps<{
        columns: XKanbanColumn[];
        /** Names the board for screen readers. */
        label: string;
        /** The narrowest a column gets, in pixels. Columns share any room left over, and the board scrolls sideways when they do not fit. */
        columnWidth?: number;
        /** The number of cards beside each column's label. */
        counts?: boolean;
        /** A plus button on each column that fires add. */
        addable?: boolean;
        /** Return false to refuse a move, such as into a column the person may not use. */
        canMove?: (move: XKanbanMove<T>) => boolean;
        /** Cards stay where they are. */
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { columnWidth: 272, counts: true, addable: false, ...xConfig.components.kanban },
);

const emit = defineEmits<{
    /** A card was dropped in a new place. v-model already has the new order: save it here. */
    move: [move: XKanbanMove<T>];
    /** A card was clicked, or had Enter pressed on it. */
    open: [card: T];
    /** The plus button of a column was pressed. */
    add: [column: XKanbanColumn];
}>();

defineSlots<{
    /** What a card shows. Without it, the card shows its title. */
    card?: (props: { card: T; column: XKanbanColumn }) => unknown;
    /** After the label and count, such as a menu for the column. */
    header?: (props: { column: XKanbanColumn; cards: T[] }) => unknown;
    /** A column with no cards. */
    empty?: (props: { column: XKanbanColumn }) => unknown;
    /** Under the cards, such as an "Add a card" button. */
    footer?: (props: { column: XKanbanColumn; cards: T[] }) => unknown;
}>();

const id = useId();
const board = ref<HTMLElement>();
const scroller = ref<HTMLElement>();
const lists = new Map<XKanbanId, HTMLElement>();
const announcement = ref('');

type Drag = {
    id: XKanbanId;
    from: XKanbanId;
    to: XKanbanId;
    index: number;
    /** Keyboard moves show the card itself at its new place; the pointer shows a gap and a floating copy. */
    keyboard: boolean;
    /** The size of the card being dragged, for the gap and the floating copy. */
    width: number;
    height: number;
    /** The column under the pointer refused the card. */
    refused: XKanbanId | null;
};

/**
 * The move in progress. It is shallow and only replaced when the card's place changes,
 * so moving the pointer does not re-render the board: the floating copy is moved directly.
 */
const drag = shallowRef<Drag | null>(null);

function update(changes: Partial<Drag>) {
    const current = drag.value;
    if (!current || Object.entries(changes).every(([key, value]) => current[key as keyof Drag] === value)) return;
    drag.value = { ...current, ...changes };
}
const focused = ref<XKanbanId | null>(null);

const byId = computed(() => new Map(cards.value.map((card) => [card.id, card])));
const columnOf = (key: XKanbanId) => props.columns.find((column) => column.id === key);
const dragged = computed(() => (drag.value ? byId.value.get(drag.value.id) : undefined));

/** Keys are prefixed, so a card with the id 'gap' cannot clash with the gap. */
type Entry = { key: string; card?: T; lifted?: boolean; hidden?: boolean };

/** The cards each column shows right now, with the card being moved at its new place. */
const view = computed(() => {
    const map = new Map<XKanbanId, Entry[]>();

    for (const column of props.columns) {
        const entries: Entry[] = cardsIn(cards.value, column.id)
            .filter((card) => card.id !== drag.value?.id)
            .map((card) => ({ key: `card:${card.id}`, card }));

        if (drag.value && dragged.value && drag.value.to === column.id) {
            const index = Math.min(drag.value.index, entries.length);
            entries.splice(index, 0, drag.value.keyboard ? { key: `card:${dragged.value.id}`, card: dragged.value, lifted: true } : { key: '$gap' });
        }

        // The card a finger is dragging stays in the page, hidden: if it went, the browser would take the touch back and scroll.
        if (drag.value && dragged.value && !drag.value.keyboard && dragged.value.column === column.id) {
            entries.push({ key: `card:${dragged.value.id}`, card: dragged.value, hidden: true });
        }

        map.set(column.id, entries);
    }

    return map;
});

const shown = (column: XKanbanColumn) => (view.value.get(column.id) ?? []).filter((entry) => !entry.hidden);
const countOf = (column: XKanbanColumn) => cardsIn(cards.value, column.id).length;
const countText = (column: XKanbanColumn) => (column.limit === undefined ? String(countOf(column)) : `${countOf(column)} / ${column.limit}`);
const isFull = (column: XKanbanColumn) => column.limit !== undefined && countOf(column) >= column.limit;

function proposal(card: T, to: XKanbanId, index: number): XKanbanMove<T> {
    return { card, from: card.column, to, index, cards: moveCard(cards.value, card.id, to, index) };
}

/** Whether the card may go into the column: room for it, and canMove agrees. */
function allows(card: T, column: XKanbanColumn, index: number): boolean {
    if (column.id !== card.column && !hasRoom(cards.value, column, card.id)) {
        return false;
    }

    return props.canMove ? props.canMove(proposal(card, column.id, index)) : true;
}

function position(column: XKanbanId, index: number) {
    const total = cardsIn(cards.value, column).filter((card) => card.id !== drag.value?.id).length + 1;

    return `${columnOf(column)?.label}, place ${index + 1} of ${total}`;
}

function say(text: string) {
    // A change of text is what screen readers notice, so the same words twice still get read.
    announcement.value = announcement.value === text ? `${text}\u00a0` : text;
}

function commit() {
    const current = drag.value;
    const card = dragged.value;
    drag.value = null;

    if (!current || !card) {
        return;
    }

    const column = columnOf(current.to);
    const before = cardsIn(cards.value, card.column).findIndex((item) => item.id === card.id);

    if (!column || (current.to === card.column && current.index === before)) {
        say(`${titleOf(card)} stays in ${columnOf(card.column)?.label}.`);
        return;
    }

    if (!allows(card, column, current.index)) {
        say(`${column.label} cannot take ${titleOf(card)}.`);
        return;
    }

    const move = proposal(card, current.to, current.index);
    const where = `${column.label}, place ${current.index + 1} of ${cardsIn(move.cards, current.to).length}`;
    cards.value = move.cards;
    emit('move', move);
    say(`${titleOf(card)} dropped in ${where}.`);
}

function cancel() {
    const card = dragged.value;
    drag.value = null;

    if (card) {
        say(`Move cancelled. ${titleOf(card)} is back in ${columnOf(card.column)?.label}.`);
    }
}

const titleOf = (card: T) => card.title ?? String(card.id);

/* Keyboard */

function cardElement(key: XKanbanId) {
    return [...(board.value?.querySelectorAll<HTMLElement>('[data-kanban-card]') ?? [])].find((element) => element.dataset.kanbanCard === String(key));
}

function focusCard(key: XKanbanId) {
    focused.value = key;
    void nextTick(() => cardElement(key)?.focus());
}

/** The card the board's single tab stop lands on. */
const tabStop = computed(() => (focused.value !== null && byId.value.has(focused.value) ? focused.value : (cards.value.find((card) => columnOf(card.column))?.id ?? null)));

function neighbourColumn(from: XKanbanId, step: number, filled: boolean): XKanbanColumn | undefined {
    const start = props.columns.findIndex((column) => column.id === from);

    for (let index = start + step; index >= 0 && index < props.columns.length; index += step) {
        const column = props.columns[index]!;
        if (!filled || (view.value.get(column.id)?.length ?? 0) > 0) return column;
    }

    return undefined;
}

function onKeydown(event: KeyboardEvent, card: T) {
    if (drag.value?.keyboard) {
        liftedKey(event);
        return;
    }

    const list = view.value.get(card.column) ?? [];
    const index = list.findIndex((entry) => entry.card?.id === card.id);
    const goTo = (entry: Entry | undefined) => entry?.card && focusCard(entry.card.id);

    switch (event.key) {
        case 'ArrowDown':
            goTo(list[index + 1]);
            break;
        case 'ArrowUp':
            goTo(list[index - 1]);
            break;
        case 'Home':
            goTo(list[0]);
            break;
        case 'End':
            goTo(list.at(-1));
            break;
        case 'ArrowLeft':
        case 'ArrowRight': {
            const column = neighbourColumn(card.column, event.key === 'ArrowLeft' ? -1 : 1, true);
            const other = column ? (view.value.get(column.id) ?? []) : [];
            goTo(other[Math.min(index, other.length - 1)]);
            break;
        }
        case 'Enter':
            emit('open', card);
            break;
        case ' ':
            if (props.disabled) return;
            drag.value = { id: card.id, from: card.column, to: card.column, index, keyboard: true, width: 0, height: 0, refused: null };
            say(`Picked up ${titleOf(card)}, in ${position(card.column, index)}. Arrow keys move it, Space drops it, Escape cancels.`);
            break;
        default:
            return;
    }

    event.preventDefault();
}

function liftedKey(event: KeyboardEvent) {
    const current = drag.value!;
    const card = dragged.value!;
    const length = (view.value.get(current.to)?.length ?? 1) - 1;

    switch (event.key) {
        case 'ArrowDown':
        case 'ArrowUp': {
            const index = Math.max(0, Math.min(length, current.index + (event.key === 'ArrowDown' ? 1 : -1)));
            if (index !== current.index) {
                update({ index });
                say(`Moved to ${position(current.to, index)}.`);
            }
            break;
        }
        case 'ArrowLeft':
        case 'ArrowRight': {
            const column = neighbourColumn(current.to, event.key === 'ArrowLeft' ? -1 : 1, false);
            if (!column) break;
            const index = Math.min(current.index, (view.value.get(column.id) ?? []).length);
            if (!allows(card, column, index)) {
                say(`${column.label} cannot take ${titleOf(card)}${isFull(column) ? ', it is full' : ''}.`);
                break;
            }
            update({ to: column.id, index });
            say(`Moved to ${position(column.id, index)}.`);
            break;
        }
        case ' ':
        case 'Enter':
            commit();
            break;
        case 'Escape':
            cancel();
            break;
        case 'Tab':
            cancel();
            return;
        default:
            return;
    }

    event.preventDefault();
    focusCard(card.id);
}

/* Pointer */

/** Pixels a mouse moves before a press becomes a drag, and how long a finger holds a card to pick it up. */
const threshold = 4;
const holdTime = 250;

let press: { card: T; pointer: number; startX: number; startY: number; rect: DOMRect; timer?: ReturnType<typeof setTimeout>; touch: boolean } | null = null;
let frame = 0;
/** Where the pointer is, where it holds the card, and whether it moved since the last frame. None of it is reactive. */
let pointer = { x: 0, y: 0 };
let grab = { x: 0, y: 0 };
let moved = false;
let dropped = false;
const floating = ref<HTMLElement>();

function onPointerDown(event: PointerEvent, card: T) {
    if (props.disabled || event.button !== 0 || drag.value) return;

    const element = event.currentTarget as HTMLElement;
    press = { card, pointer: event.pointerId, startX: event.clientX, startY: event.clientY, rect: element.getBoundingClientRect(), touch: event.pointerType !== 'mouse' };

    if (press.touch) {
        // A finger holds still to pick the card up, so a swipe still scrolls the board.
        press.timer = setTimeout(() => press && start(press.startX, press.startY), holdTime);
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
}

function start(x: number, y: number) {
    if (!press) return;

    const { card, rect } = press;
    const index = cardsIn(cards.value, card.column).findIndex((item) => item.id === card.id);
    pointer = { x, y };
    grab = { x: x - rect.left, y: y - rect.top };
    drag.value = { id: card.id, from: card.column, to: card.column, index, keyboard: false, width: rect.width, height: rect.height, refused: null };
    window.addEventListener('keydown', onDragKey);
    frame = requestAnimationFrame(tick);
    say(`Picked up ${titleOf(card)}.`);
}

/** Sits on every card from the start: browsers only let a touch listener stop scrolling if it was there when the touch began. */
function blockScroll(event: TouchEvent) {
    if (drag.value) event.preventDefault();
}

function onDragKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && drag.value && !drag.value.keyboard) {
        event.preventDefault();
        letGo();
        cancel();
    }
}

function onPointerMove(event: PointerEvent) {
    if (!press || event.pointerId !== press.pointer) return;

    if (!drag.value) {
        const distance = Math.hypot(event.clientX - press.startX, event.clientY - press.startY);
        if (press.touch) {
            // Moving before the hold ends is a scroll.
            if (distance > 8) stopPointer();
            return;
        }
        if (distance < threshold) return;
        start(press.startX, press.startY);
    }

    // The work waits for the next frame, so a fast mouse that sends several moves a frame costs one.
    pointer = { x: event.clientX, y: event.clientY };
    moved = true;
}

/** Once a frame while a card is dragged: scroll near the edges, work out where the card would land, then move the floating copy. */
function tick() {
    if (!drag.value || drag.value.keyboard) return;

    if (autoScroll()) moved = true;

    if (moved) {
        moved = false;
        follow();
        placeFloating();
    }

    frame = requestAnimationFrame(tick);
}

function placeFloating() {
    if (floating.value) {
        floating.value.style.transform = `translate3d(${pointer.x - grab.x}px, ${pointer.y - grab.y}px, 0) rotate(1.5deg)`;
    }
}

// The floating copy appears after the board renders, already under the pointer.
watch(floating, placeFloating, { flush: 'post' });

/** Works out where the card would land. It only reads the page, and changes drag only when the place changes. */
function follow() {
    const card = dragged.value;
    if (!drag.value || !card) return;

    const { x, y } = pointer;
    let nearest: XKanbanColumn | undefined;
    let distance = Infinity;

    for (const column of props.columns) {
        const rect = lists.get(column.id)?.closest('[data-kanban-column]')?.getBoundingClientRect();
        if (!rect) continue;
        const gap = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
        if (gap < distance) {
            distance = gap;
            nearest = column;
        }
    }

    if (!nearest) return;

    const list = lists.get(nearest.id)!;
    const top = list.getBoundingClientRect().top;
    // offsetTop ignores the slide of cards that are still moving, so the gap does not jump back and forth.
    const others = [...list.querySelectorAll<HTMLElement>('[data-kanban-card]:not([hidden])')].filter((element) => element.dataset.kanbanCard !== String(card.id));
    const index = others.filter((element) => top + element.offsetTop + element.offsetHeight / 2 < y).length;

    if (allows(card, nearest, index)) {
        update({ to: nearest.id, index, refused: null });
    } else {
        update({ to: card.column, index: cardsIn(cards.value, card.column).findIndex((item) => item.id === card.id), refused: nearest.id });
    }
}

/** Scrolls the board and the page while the card is held near their edges. Returns whether anything scrolled. */
function autoScroll(): boolean {
    const edge = 48;
    const { x, y } = pointer;
    const box = scroller.value?.getBoundingClientRect();
    let scrolled = false;

    if (scroller.value && box) {
        const step = x < box.left + edge ? -12 : x > box.right - edge ? 12 : 0;
        if (step) {
            scroller.value.scrollLeft += step;
            scrolled = true;
        }
    }

    const vertical = y < edge ? -12 : y > window.innerHeight - edge ? 12 : 0;
    if (vertical) {
        window.scrollBy(0, vertical);
        scrolled = true;
    }

    return scrolled;
}

function onPointerUp(event: PointerEvent) {
    if (!press || event.pointerId !== press.pointer) return;

    const dragging = !!drag.value;
    letGo();

    if (!dragging) return;

    // The click that follows this release must not open a card.
    dropped = true;
    setTimeout(() => (dropped = false));
    commit();
}

function onPointerCancel() {
    const dragging = !!drag.value;
    letGo();
    if (dragging) cancel();
}

/** Ends the pointer drag, and has the card glide from where the floating copy was. */
function letGo() {
    if (drag.value && !drag.value.keyboard) {
        landing = { id: drag.value.id, left: pointer.x - grab.x, top: pointer.y - grab.y };
    }

    stopPointer();
}

function stopPointer() {
    if (press?.timer) clearTimeout(press.timer);
    press = null;
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('keydown', onDragKey);
}

/* Motion */

/*
 * Cards slide to their new places. Before the board changes, it notes where each card is;
 * after, each card that moved starts at its old place and slides to the new one.
 * It measures the cards once each way, and only when a card's place changes.
 */
let before = new Map<string, { left: number; top: number }>();
let landing: { id: XKanbanId; left: number; top: number } | null = null;

function visibleCards() {
    return [...(board.value?.querySelectorAll<HTMLElement>('[data-kanban-card]:not([hidden])') ?? [])];
}

watch(
    [cards, drag],
    () => {
        before = new Map(visibleCards().map((element) => [element.dataset.kanbanCard!, element.getBoundingClientRect()]));
    },
    { flush: 'pre' },
);

watch([cards, drag], slide, { flush: 'post' });

function slide() {
    const from = before;
    const arriving = landing;
    before = new Map();
    landing = null;

    const duration = motionTime(board.value, 'duration');
    const elements = visibleCards().filter((element) => typeof element.animate === 'function');
    if (!duration || !elements.length) return;

    // A slide that is still running stops first, so the new places are measured without it.
    for (const element of elements) {
        for (const animation of element.getAnimations()) {
            if (animation.id === 'x-kanban-slide') animation.cancel();
        }
    }

    const easing = getComputedStyle(board.value!).getPropertyValue('--x-motion-ease').trim() || 'ease';
    const moves = elements.map((element) => {
        const key = element.dataset.kanbanCard!;
        const first = arriving && key === String(arriving.id) ? arriving : from.get(key);

        return { element, first, last: element.getBoundingClientRect() };
    });

    for (const { element, first, last } of moves) {
        if (!first) continue;
        const x = first.left - last.left;
        const y = first.top - last.top;
        if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
        element.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration, easing, id: 'x-kanban-slide' });
    }
}

/** A click that ends a drag does not open the card. */
function onClick(event: MouseEvent, card: T) {
    if (dropped) {
        dropped = false;
        event.preventDefault();
        event.stopPropagation();
        return;
    }

    emit('open', card);
}

onBeforeUnmount(stopPointer);

/* Look */

function setList(column: XKanbanId, element: unknown) {
    if (element instanceof HTMLElement) lists.set(column, element);
    else lists.delete(column);
}

const gridStyle = computed<CSSProperties>(() => ({ gridTemplateColumns: `repeat(${props.columns.length}, minmax(${props.columnWidth}px, 1fr))` }));

/** While the pointer drags a card, the other cards ignore it, so hovering over them on the way costs nothing. */
const pointerDrag = computed(() => !!drag.value && !drag.value.keyboard);

const cardClass = cn(
    'block cursor-grab touch-manipulation rounded-lg border border-border bg-card p-3 text-sm text-foreground transition-[border-color] select-none hover:border-border-strong',
    focusClass,
);
</script>

<template>
    <div ref="board" :class="cn('x-kanban relative', props.class)">
        <div ref="scroller" role="region" :aria-label="label" tabindex="-1" class="overflow-x-auto pb-2 outline-none">
            <div class="grid gap-3" :style="gridStyle">
                <div
                    v-for="column in columns"
                    :key="column.id"
                    role="group"
                    data-kanban-column
                    :aria-labelledby="`${id}-${column.id}`"
                    :data-refused="drag?.refused === column.id || undefined"
                    :data-target="(drag && !drag.keyboard && drag.to === column.id && drag.from !== column.id) || undefined"
                    class="flex min-w-0 flex-col gap-2 self-start rounded-card border border-border bg-muted/50 p-2 transition-colors data-refused:border-destructive/60 data-target:border-primary/50"
                >
                    <!-- Relative keeps the words for screen readers inside the scroll area, so they do not widen the page. -->
                    <div class="relative flex min-h-8 items-center gap-2 pr-0.5 pl-1.5">
                        <span v-if="column.color" class="size-2 shrink-0 rounded-full" :style="{ background: column.color }" aria-hidden="true" />
                        <span :id="`${id}-${column.id}`" class="min-w-0 truncate text-sm font-semibold">{{ column.label }}</span>
                        <span v-if="counts" :class="cn('font-mono text-xs tabular-nums text-muted-foreground', isFull(column) && 'text-warning-ink')">
                            {{ countText(column) }}<span class="sr-only"> cards{{ isFull(column) ? ', full' : '' }}</span>
                        </span>
                        <span class="ml-auto flex items-center gap-0.5">
                            <slot name="header" :column="column" :cards="cardsIn(cards, column.id)" />
                            <XButton v-if="addable" icon size="xs" scheme="ghost" severity="neutral" :aria-label="`Add to ${column.label}`" :disabled="isFull(column)" @click="emit('add', column)">
                                <XIcon name="plus" class="size-4" aria-hidden="true" />
                            </XButton>
                        </span>
                    </div>

                    <ul :ref="(element) => setList(column.id, element)" class="flex flex-col gap-2" role="list">
                        <template v-for="entry in view.get(column.id)" :key="entry.key">
                            <li
                                v-if="!entry.card"
                                class="rounded-lg border-2 border-dashed border-primary/40 bg-primary/5"
                                :style="{ height: `${drag?.height ?? 48}px` }"
                                aria-hidden="true"
                            />
                            <li
                                v-else
                                :data-kanban-card="entry.card.id"
                                :tabindex="tabStop === entry.card.id ? 0 : -1"
                                :aria-describedby="`${id}-help`"
                                :data-lifted="entry.lifted || undefined"
                                :hidden="entry.hidden"
                                :class="cn(cardClass, disabled && 'cursor-default', entry.lifted && 'border-primary ring-2 ring-primary/30', entry.hidden && 'hidden', pointerDrag && 'pointer-events-none')"
                                @focus="focused = entry.card.id"
                                @keydown="onKeydown($event, entry.card)"
                                @pointerdown="onPointerDown($event, entry.card)"
                                @click="onClick($event, entry.card)"
                                @touchmove="blockScroll"
                                @dragstart.prevent
                            >
                                <slot name="card" :card="entry.card" :column="column">{{ titleOf(entry.card) }}</slot>
                            </li>
                        </template>
                        <li
                            v-if="!shown(column).length"
                            key="$empty"
                            class="flex min-h-12 items-center justify-center rounded-lg border border-dashed border-border px-3 py-2 text-center text-xs text-muted-foreground"
                        >
                            <slot name="empty" :column="column">No cards</slot>
                        </li>
                    </ul>

                    <slot name="footer" :column="column" :cards="cardsIn(cards, column.id)" />
                </div>
            </div>
        </div>

        <!-- Only there during a drag, so a page rendered on the server has nothing to match in the body. -->
        <Teleport v-if="drag && !drag.keyboard && dragged" to="body">
            <div
                ref="floating"
                class="pointer-events-none fixed top-0 left-0 z-50 cursor-grabbing rounded-lg border border-border-strong bg-card p-3 text-sm text-foreground shadow-menu will-change-transform"
                :style="{ width: `${drag.width}px` }"
                aria-hidden="true"
            >
                <slot name="card" :card="dragged" :column="columnOf(dragged.column)!">{{ titleOf(dragged) }}</slot>
            </div>
        </Teleport>

        <p :id="`${id}-help`" class="sr-only">Press Space to pick up a card. Arrow keys move it, Space drops it, Escape cancels. Enter opens it.</p>
        <p role="status" aria-live="polite" class="sr-only">{{ announcement }}</p>
    </div>
</template>
