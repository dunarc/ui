<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { XInput } from '@/components/x/input';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { XPopover } from '@/components/x/popover';
import { XTooltip } from '@/components/x/tooltip';
import { emojiReactionsLabels, quickEmojis } from './choices';
import type { XEmojiChoice, XEmojiReaction, XEmojiReactionsLabels } from './types';

const props = withDefaults(
    defineProps<{
        /** The emoji in the picker. */
        emojis?: XEmojiChoice[];
        /** A longer list with a search, behind a plus in the picker. */
        more?: XEmojiChoice[];
        /** Off, every emoji in `emojis` is a button of its own, such as one heart to like a post. */
        picker?: boolean;
        /** One reaction each. A new one takes the place of the last. */
        single?: boolean;
        /** How many show before the rest fold away. The most used ones stay. */
        max?: number;
        /** For people who can see the reactions and not add any. */
        readonly?: boolean;
        size?: 'sm' | 'md' | 'lg';
        labels?: Partial<XEmojiReactionsLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        picker: true,
        max: 8,
        size: 'md',
        ...xConfig.components.emojiReactions,
        emojis: () => xConfig.components.emojiReactions?.emojis ?? quickEmojis,
        more: () => xConfig.components.emojiReactions?.more ?? [],
        labels: undefined,
    },
);

const emit = defineEmits<{ react: [choice: XEmojiChoice, on: boolean] }>();

const reactions = defineModel<XEmojiReaction[]>({ default: () => [] });

const text = computed<XEmojiReactionsLabels>(() => ({
    ...emojiReactionsLabels,
    ...xConfig.components.emojiReactions?.labels,
    ...props.labels,
}));

const row = useTemplateRef<HTMLElement>('row');
const open = ref(false);
const longer = ref(false);
const query = ref('');
const unfolded = ref(false);
/** The emoji whose copies float up. */
const flying = ref('');
/** The reaction held down with a finger, which shows who picked it. */
const held = ref('');

let holding: ReturnType<typeof setTimeout> | undefined;
let wasHeld = false;

const all = computed<XEmojiReaction[]>(() => {
    if (props.picker) {
        return reactions.value;
    }

    const missing = props.emojis.filter(({ emoji }) => !reactions.value.some((reaction) => reaction.emoji === emoji));

    return [...reactions.value, ...missing.map((choice) => ({ ...choice, count: 0 }))];
});

/** The most used ones, in the order they were given, so nothing jumps when a count changes. */
const shown = computed(() => {
    if (unfolded.value || all.value.length <= props.max) {
        return all.value;
    }

    const top = [...all.value].sort((a, b) => Number(b.mine ?? false) - Number(a.mine ?? false) || b.count - a.count).slice(0, props.max);

    return all.value.filter((reaction) => top.includes(reaction));
});

const found = computed(() => {
    const words = query.value.trim().toLowerCase();

    return words ? [...props.emojis, ...props.more].filter(({ name }) => name.toLowerCase().includes(words)) : props.more;
});

const sizes = {
    sm: { chip: 'h-7 gap-1.5 px-2 text-[0.8125rem]', add: 'h-7 w-8', icon: 'size-4' },
    md: { chip: 'h-8.5 gap-1.5 px-2.5 text-sm', add: 'h-8.5 w-9.5', icon: 'size-4.5' },
    lg: { chip: 'h-10.5 gap-2 px-3.5 text-[0.9375rem]', add: 'h-10.5 w-11.5', icon: 'size-5' },
};
const emojiFont = 'font-[Apple_Color_Emoji,Segoe_UI_Emoji,Noto_Color_Emoji,sans-serif] leading-none';

const isMine = (emoji: string) => reactions.value.some((reaction) => reaction.emoji === emoji && reaction.mine);
const fill = (words: string, values: Record<string, string | number>) => words.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));

/** Who picked it: "You, Amara and 3 others". */
function whoPicked(reaction: XEmojiReaction): string {
    const people = reaction.people ?? [];

    if (people.length === 0) {
        return '';
    }

    const names = [...(reaction.mine ? [text.value.you] : []), ...people].slice(0, 3);
    const others = reaction.count - names.length;

    if (others <= 0) {
        return names.join(', ');
    }

    return fill(others === 1 ? text.value.other : text.value.others, { names: names.join(', '), count: others });
}

function removed(list: XEmojiReaction[], emoji: string): XEmojiReaction[] {
    return list
        .map((reaction) => (reaction.emoji === emoji ? { ...reaction, count: reaction.count - 1, mine: false } : reaction))
        .filter(({ count }) => count > 0);
}

function added(list: XEmojiReaction[], choice: XEmojiChoice): XEmojiReaction[] {
    if (!list.some(({ emoji }) => emoji === choice.emoji)) {
        return [...list, { emoji: choice.emoji, name: choice.name, count: 1, mine: true }];
    }

    return list.map((reaction) => (reaction.emoji === choice.emoji ? { ...reaction, count: reaction.count + 1, mine: true } : reaction));
}

function react(choice: XEmojiChoice): void {
    const on = !isMine(choice.emoji);
    let next = reactions.value;

    if (on && props.single) {
        next.filter(({ mine }) => mine).forEach((reaction) => {
            next = removed(next, reaction.emoji);
            emit('react', { emoji: reaction.emoji, name: reaction.name }, false);
        });
    }

    reactions.value = on ? added(next, choice) : removed(next, choice.emoji);
    open.value = false;
    emit('react', { emoji: choice.emoji, name: choice.name }, on);

    if (on) {
        celebrate(choice.emoji);
    }
}

/** The reaction pops, and three copies float up from it. */
async function celebrate(emoji: string): Promise<void> {
    if (!row.value?.animate || motionOf(row.value) === 'none') {
        return;
    }

    flying.value = emoji;
    await nextTick();

    const copies = [...row.value.querySelectorAll<HTMLElement>('[data-copy]')];

    copies[0]?.parentElement?.animate([{ scale: 0.7 }, { scale: 1.12 }, { scale: 1 }], { duration: 360, easing: 'ease-out' });

    const rises = copies.map((copy, index) => {
        const steps = [
            { translate: '0 0', scale: 0.8, opacity: 0 },
            { opacity: 1, offset: 0.2 },
            { translate: `${index * 16 - 14}px -4rem`, scale: 1.5, opacity: 0 },
        ];

        return copy.animate(steps, { duration: 900, delay: index * 80, easing: 'ease-out' }).finished;
    });

    await Promise.allSettled(rises);
    flying.value = '';
}

function press(reaction: XEmojiReaction): void {
    // Lifting the finger after a long press is not a tap.
    if (wasHeld) {
        wasHeld = false;

        return;
    }

    react(reaction);
}

function hold(event: PointerEvent, reaction: XEmojiReaction): void {
    wasHeld = false;

    if (event.pointerType !== 'touch' || !whoPicked(reaction)) {
        return;
    }

    holding = setTimeout(() => {
        held.value = reaction.emoji;
        wasHeld = true;
    }, 450);
}

function letGo(): void {
    clearTimeout(holding);
    held.value = '';
}

/** The arrow keys move between the emoji, up and down by a row of eight. */
function move(event: KeyboardEvent): void {
    const buttons = [...(event.currentTarget as HTMLElement).querySelectorAll('button')];
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 8, ArrowUp: -8 }[event.key];
    const next = buttons[buttons.indexOf(event.target as HTMLButtonElement) + (step ?? NaN)];

    if (next) {
        event.preventDefault();
        next.focus();
    }
}

watch(open, (value) => {
    if (value) {
        longer.value = false;
        query.value = '';
    }
});

onBeforeUnmount(letGo);
</script>

<template>
    <div ref="row" role="group" :aria-label="text.reactions" :class="cn('x-emoji-reactions flex flex-wrap items-center gap-1.5', props.class)">
        <template v-if="readonly">
            <XTooltip v-for="reaction in shown" :key="reaction.emoji" :text="whoPicked(reaction)" :disabled="!whoPicked(reaction)">
                <span role="img" :aria-label="`${reaction.name}, ${reaction.count}`" :class="['inline-flex items-center rounded-pill bg-muted font-medium', sizes[size].chip]">
                    <span :class="['text-[1.15em]', emojiFont]">{{ reaction.emoji }}</span>
                    <span class="tabular-nums">{{ reaction.count }}</span>
                </span>
            </XTooltip>
        </template>

        <template v-else>
            <XTooltip v-for="reaction in shown" :key="reaction.emoji" :text="whoPicked(reaction)" :disabled="!whoPicked(reaction)" :open="held === reaction.emoji || undefined">
                <button
                    type="button"
                    :aria-pressed="reaction.mine ?? false"
                    :aria-label="`${reaction.name}, ${reaction.count}`"
                    :class="[
                        'relative inline-flex touch-manipulation items-center rounded-pill border font-medium outline-none transition-colors select-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        reaction.mine ? 'border-foreground bg-muted' : 'border-border bg-card',
                        sizes[size].chip,
                    ]"
                    @pointerdown="hold($event, reaction)"
                    @pointerup="letGo"
                    @pointercancel="letGo"
                    @pointerleave="letGo"
                    @contextmenu="wasHeld && $event.preventDefault()"
                    @click="press(reaction)"
                >
                    <span aria-hidden="true" :class="['text-[1.15em]', emojiFont]">{{ reaction.emoji }}</span>
                    <span aria-hidden="true" class="tabular-nums">{{ reaction.count }}</span>
                    <template v-if="flying === reaction.emoji">
                        <span v-for="copy in 3" :key="copy" data-copy aria-hidden="true" :class="['pointer-events-none absolute start-2 top-1 text-lg opacity-0', emojiFont]">{{ reaction.emoji }}</span>
                    </template>
                </button>
            </XTooltip>
        </template>

        <button
            v-if="shown.length < all.length"
            type="button"
            :aria-label="fill(text.show, { count: all.length - shown.length })"
            :class="['inline-flex items-center rounded-pill border border-border bg-card font-medium tabular-nums outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', sizes[size].chip]"
            @click="unfolded = true"
        >
            +{{ all.length - shown.length }}
        </button>

        <XPopover v-if="picker && !readonly" v-model:open="open" :label="longer ? text.more : text.pick" side="top" :class="longer ? 'w-86 rounded-xl p-3' : 'w-auto overflow-visible rounded-pill p-1'">
            <template #trigger>
                <button
                    type="button"
                    :aria-label="text.add"
                    :class="[
                        'inline-flex items-center justify-center rounded-pill border border-border bg-card text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-muted data-[state=open]:text-foreground',
                        sizes[size].add,
                    ]"
                >
                    <XIcon name="addEmoji" :class="sizes[size].icon" aria-hidden="true" />
                </button>
            </template>

            <div v-if="longer" class="flex flex-col gap-2">
                <XInput v-model="query" size="sm" autofocus :aria-label="text.search" :placeholder="text.search" />
                <div v-if="found.length" class="grid max-h-56 grid-cols-8 gap-0.5 overflow-y-auto" @keydown="move">
                    <button
                        v-for="choice in found"
                        :key="choice.emoji"
                        type="button"
                        :aria-label="choice.name"
                        :title="choice.name"
                        :class="['flex h-9 items-center justify-center rounded-md text-[1.3125rem] outline-none hover:bg-muted focus-visible:bg-muted focus-visible:inset-ring-2 focus-visible:inset-ring-ring', emojiFont, isMine(choice.emoji) && 'bg-muted']"
                        @click="react(choice)"
                    >
                        <span aria-hidden="true">{{ choice.emoji }}</span>
                    </button>
                </div>
                <p v-else role="status" class="py-6 text-center text-sm text-muted-foreground">{{ text.none }}</p>
            </div>

            <!-- The emoji under the pointer grows, and its neighbours lean in. -->
            <div v-else class="flex gap-0.5" @keydown="move">
                <button
                    v-for="choice in emojis"
                    :key="choice.emoji"
                    type="button"
                    :aria-label="choice.name"
                    :aria-pressed="isMine(choice.emoji)"
                    :class="[
                        'flex size-10.5 origin-bottom items-center justify-center rounded-full text-[1.4375rem] outline-none transition-[scale,translate] duration-(--x-motion-spring-duration) ease-spring focus-visible:outline-2 focus-visible:outline-ring',
                        'hover:-translate-y-1 hover:scale-140 has-[+button:hover]:scale-115 [button:hover+&]:scale-115',
                        emojiFont,
                        isMine(choice.emoji) && 'bg-muted',
                    ]"
                    @click="react(choice)"
                >
                    <span aria-hidden="true">{{ choice.emoji }}</span>
                </button>
                <button
                    v-if="more.length"
                    type="button"
                    :aria-label="text.more"
                    class="m-1 flex size-8.5 items-center justify-center rounded-full bg-muted text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    @click="longer = true"
                >
                    <XIcon name="plus" class="size-4" aria-hidden="true" />
                </button>
            </div>
        </XPopover>
    </div>
</template>
