<script setup lang="ts">
import { DialogContent, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import { XPopover } from '@/components/x/popover';
import { emojiPickerLabels } from './emojis';
import type { XEmoji, XEmojiGroup, XEmojiPickerLabels } from './types';
import XEmojiPanel from './XEmojiPanel.vue';

const props = withDefaults(
    defineProps<{
        /** Your own groups, in place of every emoji. */
        groups?: XEmojiGroup[];
        /** Groups of your own before the others, such as your logo and team faces. */
        custom?: XEmojiGroup[];
        /** The search field. */
        search?: boolean;
        /** The row of kinds. */
        kinds?: boolean;
        /** The button for skin tones. */
        tones?: boolean;
        /** The name of the emoji under the pointer, at the bottom. */
        preview?: boolean;
        /** How many recently used ones to remember, or 0 for none. */
        recent?: number;
        /** How many are in a row. */
        columns?: number;
        /** Off, it stays open so people can pick a few, such as while they write. */
        closeOnPick?: boolean;
        side?: 'top' | 'right' | 'bottom' | 'left';
        align?: 'start' | 'center' | 'end';
        labels?: Partial<XEmojiPickerLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    {
        search: true,
        kinds: true,
        tones: true,
        preview: true,
        recent: 16,
        columns: 8,
        closeOnPick: true,
        side: 'bottom',
        align: 'start',
        ...xConfig.components.emojiPicker,
        groups: undefined,
        custom: () => xConfig.components.emojiPicker?.custom ?? [],
        labels: undefined,
    },
);

const emit = defineEmits<{ pick: [emoji: XEmoji] }>();

defineSlots<{
    /** The button that opens it. Without one, the picker is part of the page. */
    trigger?: () => unknown;
}>();

const open = defineModel<boolean>('open', { default: false });

/** On a phone it lies at the bottom, where the keyboard would be. */
const phone = ref(false);
/** How much of the screen the keyboard covers. */
const keyboard = ref(0);

let media: MediaQueryList | undefined;

const options = computed(() => {
    const { groups, custom, search, kinds, tones, preview, recent, columns, labels } = props;

    return { groups, custom, search, kinds, tones, preview, recent, columns, labels };
});
const title = computed(() => props.labels?.title ?? xConfig.components.emojiPicker?.labels?.title ?? emojiPickerLabels.title);
const width = computed(() => ({ width: `${props.columns * 2.6 + 1.25}rem` }));

function pick(emoji: XEmoji): void {
    emit('pick', emoji);

    if (props.closeOnPick) {
        open.value = false;
    }
}

function measure(): void {
    phone.value = media?.matches ?? false;

    const view = window.visualViewport;

    keyboard.value = view ? Math.max(0, window.innerHeight - view.height - view.offsetTop) : 0;
}

/** Focusing the panel, not the search, keeps the phone's keyboard closed. */
function focusPanel(event: Event): void {
    event.preventDefault();
    (event.target as HTMLElement).focus({ preventScroll: true });
}

onMounted(() => {
    media = window.matchMedia?.('(max-width: 639px)');
    media?.addEventListener('change', measure);
    window.visualViewport?.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('scroll', measure);
    measure();
});

onBeforeUnmount(() => {
    media?.removeEventListener('change', measure);
    window.visualViewport?.removeEventListener('resize', measure);
    window.visualViewport?.removeEventListener('scroll', measure);
});
</script>

<template>
    <div v-if="!$slots.trigger" role="group" :aria-label="title" :class="cn('x-emoji-picker max-w-full overflow-hidden rounded-card border border-border bg-card text-card-foreground', props.class)" :style="width">
        <XEmojiPanel v-bind="options" @pick="pick" />
    </div>

    <DialogRoot v-else-if="phone" v-model:open="open" :modal="false">
        <DialogTrigger as-child><slot name="trigger" /></DialogTrigger>
        <DialogPortal>
            <DialogContent
                :aria-describedby="undefined"
                :class="cn('x-emoji-picker fixed inset-x-0 z-50 rounded-t-card border-t border-border bg-card pb-[env(safe-area-inset-bottom)] text-card-foreground outline-none [--x-slide:0_100%] data-[state=closed]:animate-slide-out data-[state=open]:animate-slide-in motion-reduce:animate-none', props.class)"
                :style="{ bottom: `${keyboard}px` }"
                @open-auto-focus="focusPanel"
                @interact-outside="guardClose"
            >
                <DialogTitle class="sr-only">{{ title }}</DialogTitle>
                <XEmojiPanel v-bind="options" @pick="pick" />
            </DialogContent>
        </DialogPortal>
    </DialogRoot>

    <XPopover v-else v-model:open="open" :label="title" :side="side" :align="align" :class="cn('x-emoji-picker w-auto rounded-card p-0', props.class)">
        <template #trigger><slot name="trigger" /></template>
        <div class="max-w-full" :style="width"><XEmojiPanel v-bind="options" @pick="pick" /></div>
    </XPopover>
</template>
