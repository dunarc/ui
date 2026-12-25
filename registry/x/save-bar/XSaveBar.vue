<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XKbd } from '@/components/x/kbd';
import { motionOf } from '@/components/x/lib/motion';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xSaveBarPanel, xSaveBarQuiet, xSaveBarSave } from './classes';

const props = withDefaults(
    defineProps<{
        /** There are changes to save. The bar shows while this is true, such as Inertia's form.isDirty. */
        dirty: boolean;
        /** The first words on the bar. */
        title?: string;
        /** What changed, or what stops the save, such as "Fix 1 error to save". */
        description?: string;
        /** The save is running: Save shows a loader and Discard waits. */
        saving?: boolean;
        /** Save cannot run yet, such as while a field has an error. */
        disabled?: boolean;
        saveText?: string;
        discardText?: string;
        /** Shown for a moment when a save ends and the changes are gone. Empty to leave at once. */
        savedText?: string;
        /** `sticky` floats at the bottom of the form it ends. `fixed` floats at the bottom of the window. `inline` is a plain row, such as a dialog footer. */
        position?: 'sticky' | 'fixed' | 'inline';
        /** ⌘S or Ctrl+S saves while there are changes. */
        shortcut?: boolean;
        /** The browser asks before leaving the page while there are changes. */
        guard?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    {
        title: 'Unsaved changes',
        description: undefined,
        saveText: 'Save changes',
        discardText: 'Discard',
        savedText: 'Changes saved',
        position: 'sticky',
        shortcut: true,
        guard: true,
        ...xConfig.components.saveBar,
    },
);

const emit = defineEmits<{
    /** Save, or ⌘S. Send the changes here. */
    save: [];
    /** Discard. Put the old values back here. */
    discard: [];
}>();

defineSlots<{
    /** In place of `description`, for words with links or formatting. */
    description?: () => unknown;
    /** More buttons before Discard, such as Preview. */
    actions?: () => unknown;
    /** For `inline`: what the row shows while there is nothing to save, such as "Saved to your account". */
    idle?: () => unknown;
}>();

const slots = useSlots();
const root = ref<HTMLElement>();
const panel = ref<HTMLElement>();
const dot = ref<HTMLElement>();
const floating = computed(() => props.position !== 'inline');

/** True for a moment after a save, while the bar says the changes were saved. */
const saved = ref(false);
const shown = computed(() => props.dirty || saved.value);
let savedTimer: ReturnType<typeof setTimeout> | undefined;

/** A save ended when the changes go while it is running, or in the same moment it stops. A reset alone just closes the bar. */
watch(
    () => [props.dirty, props.saving] as const,
    ([dirty], [wasDirty, wasSaving]) => {
        if (dirty === wasDirty) return;
        clearTimeout(savedTimer);
        saved.value = !dirty && Boolean(wasSaving || props.saving) && Boolean(props.savedText);
        if (saved.value) savedTimer = setTimeout(() => (saved.value = false), 1600);
    },
);

/** ⌘ on Apple devices, Ctrl elsewhere. Read after mounting, so the server and the page agree. */
const modifier = ref('Ctrl');

/** Where focus was before it came into the bar, so it can go back there when the buttons go. */
let returnTo: HTMLElement | null = null;

function remember(event: FocusEvent) {
    const from = event.target;
    const to = event.relatedTarget;
    if (from instanceof HTMLElement && to instanceof Node && root.value?.contains(to) && !root.value.contains(from)) returnTo = from;
}

watch(
    () => props.dirty,
    async (dirty) => {
        if (dirty || !root.value?.contains(document.activeElement)) return;
        const target = returnTo;
        await nextTick();
        if (target?.isConnected) target.focus();
    },
    { flush: 'pre' },
);

/** Shakes the bar and lights its dot, such as when someone tries to leave with changes. Without motion only the dot lights. */
function nudge() {
    if (!props.dirty) return;
    const motion = motionOf(panel.value);
    const shake = motion === 'full' ? 10 : 6;

    if (panel.value?.animate && motion !== 'none' && floating.value) {
        panel.value.getAnimations().forEach((animation) => animation.id === 'x-save-bar-nudge' && animation.cancel());
        const steps = [0, -shake, shake, -shake * 0.6, shake * 0.6, -shake * 0.25, 0].map((x) => ({ transform: `translateX(${x}px)` }));
        panel.value.animate(steps, { id: 'x-save-bar-nudge', duration: motion === 'full' ? 480 : 380, easing: 'ease-out' });
    }

    if (dot.value?.animate) {
        const glow = 'color-mix(in oklab, var(--warning) 45%, transparent)';
        const grow = motion === 'none' ? {} : { transform: 'scale(1.25)' };
        dot.value.animate([{ boxShadow: `0 0 0 4px ${glow}`, ...grow }, { boxShadow: '0 0 0 4px transparent' }], { duration: 700, easing: 'ease-out', iterations: 2 });
    }
}

function save() {
    if (!props.dirty || props.saving) return;
    if (props.disabled) {
        nudge();
        return;
    }
    emit('save');
}

/** With more than one bar on the page, the one around the focused field takes the shortcut, or else the first. */
function onKeydown(event: KeyboardEvent) {
    if (!props.shortcut || !props.dirty || event.defaultPrevented) return;
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 's') return;

    const bars = [...document.querySelectorAll<HTMLElement>('.x-save-bar[data-dirty]')];
    const focused = bars.find((bar) => bar.parentElement?.contains(document.activeElement));
    if ((focused ?? bars[0]) !== root.value) return;

    event.preventDefault();
    save();
}

function onBeforeUnload(event: BeforeUnloadEvent) {
    if (props.guard && props.dirty) event.preventDefault();
}

onMounted(() => {
    modifier.value = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘' : 'Ctrl';
    document.addEventListener('focusout', remember, true);
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('beforeunload', onBeforeUnload);
});

onBeforeUnmount(() => {
    clearTimeout(savedTimer);
    document.removeEventListener('focusout', remember, true);
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('beforeunload', onBeforeUnload);
});

defineExpose({ nudge });
</script>

<template>
    <div
        ref="root"
        :data-dirty="dirty ? '' : undefined"
        :class="
            cn(
                'x-save-bar',
                floating ? 'pointer-events-none z-40 flex justify-center px-2 sm:px-4' : 'w-full',
                position === 'fixed' && 'fixed inset-x-0 bottom-[calc(var(--x-sidebar-tabs,0rem)+max(1.5rem,env(safe-area-inset-bottom)))]',
                position === 'sticky' && 'sticky bottom-[calc(var(--x-sidebar-tabs,0rem)+max(1.5rem,env(safe-area-inset-bottom)))] h-0 items-end',
                props.class,
            )
        "
    >
        <Transition
            :enter-from-class="floating ? 'translate-y-3 scale-95 opacity-0' : 'opacity-0'"
            :leave-to-class="floating ? 'translate-y-2 opacity-0' : 'opacity-0'"
            enter-active-class="transition duration-(--x-motion-duration) ease-motion motion-reduce:transition-none"
            leave-active-class="transition duration-(--x-motion-duration-fast) ease-in motion-reduce:transition-none"
            :mode="floating ? undefined : 'out-in'"
        >
            <div
                v-if="shown"
                ref="panel"
                role="region"
                :aria-label="title"
                :class="cn('@container flex flex-wrap items-center gap-x-3 gap-y-2 text-sm', floating ? xSaveBarPanel : 'w-full')"
            >
                <span class="grid size-4 shrink-0 place-items-center self-start mt-0.5 @lg:mt-0 @lg:self-center" aria-hidden="true">
                    <span v-if="saved" class="grid size-4 animate-pop-in place-items-center rounded-full bg-success text-success-foreground motion-reduce:animate-none">
                        <XIcon name="check" class="size-3" />
                    </span>
                    <span v-else ref="dot" class="size-2 rounded-full bg-warning ring-4 ring-warning/20" />
                </span>

                <!-- The bar lays out by its own width, not the window's, so it fits a narrow form on a wide screen. -->
                <span class="flex min-w-0 flex-1 flex-col gap-x-2 @2xl:flex-row @2xl:items-baseline">
                    <span class="max-w-full shrink-0 truncate font-medium">{{ saved ? savedText : title }}</span>
                    <span v-if="!saved && (description || slots.description)" :class="cn('min-w-0 text-[0.8125rem]', floating ? 'text-background/65 dark:text-muted-foreground' : 'text-muted-foreground')">
                        <slot name="description">{{ description }}</slot>
                    </span>
                </span>

                <span :class="cn('ml-auto flex shrink-0 items-center gap-1.5 @max-lg:w-full @max-lg:*:flex-1', saved && 'invisible')">
                    <slot name="actions" />
                    <XButton scheme="ghost" severity="neutral" :disabled="saving" :class="floating && xSaveBarQuiet" @click="emit('discard')">{{ discardText }}</XButton>
                    <XButton :loading="saving" :disabled="disabled" :class="floating && xSaveBarSave" @click="save">
                        {{ saveText }}
                        <XKbd v-if="shortcut" class="@max-sm:hidden">{{ modifier }}S</XKbd>
                    </XButton>
                </span>
            </div>
            <div v-else-if="!floating && slots.idle" class="flex min-h-control w-full items-center gap-2 text-sm text-muted-foreground"><slot name="idle" /></div>
        </Transition>

        <p role="status" class="sr-only">{{ dirty ? title : saved ? savedText : '' }}</p>
    </div>
</template>
