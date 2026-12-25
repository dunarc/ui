<script setup lang="ts">
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { navRowClass } from '@/components/x/lib/control';
import { backdropClass, guardClose } from '@/components/x/lib/overlay';
import { cn } from '@/components/x/lib/utils';
import XHighlight from '@/components/x/lib/XHighlight.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XSettingsGroup, XSettingsItem } from './types';

const open = defineModel<boolean>('open', { default: false });

/** The id of the section that shows. Keep it in the address, such as /settings/profile, so links and the back button work. */
const section = defineModel<string>('section', { default: '' });

const props = withDefaults(
    defineProps<{
        /** The sections, in labelled groups. */
        groups: XSettingsGroup[];
        title?: string;
        /** A search box above the menu, which finds sections by label, description and keywords. */
        search?: boolean;
        searchText?: string;
        /** Shown when the search finds nothing. */
        emptyText?: string;
        closeText?: string;
        /** Names the button that goes back to the menu on phones. */
        backText?: string;
        /** There are unsaved changes. The dialog stays open and on this section, and sends `blocked` instead, so the app can point at its save bar. */
        dirty?: boolean;
        /** Only your own buttons can close it. Use while something is saving. */
        persistent?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    {
        title: 'Settings',
        search: true,
        searchText: 'Search settings',
        emptyText: 'No settings match',
        closeText: 'Close settings',
        backText: 'All settings',
        ...xConfig.components.settingsDialog,
    },
);

const emit = defineEmits<{
    /** Someone tried to close the dialog or change section while `dirty`. Nudge the save bar here. */
    blocked: [];
}>();

type SectionSlot = (props: { item: XSettingsItem }) => unknown;

defineSlots<
    {
        /** One button that opens the dialog. */
        trigger?: () => unknown;
        /** Draws any section that has no slot of its own. */
        default?: SectionSlot;
        /** A row under every section, such as an inline XSaveBar. */
        footer?: SectionSlot;
        /** Under the menu, such as the app's version. */
        'menu-footer'?: () => unknown;
    } & Record<string, SectionSlot | undefined>
>();

const items = computed(() => props.groups.flatMap((group) => group.items));
const current = computed<XSettingsItem | undefined>(() => items.value.find((item) => item.id === section.value) ?? items.value[0]);

const titleId = useId();
const headingId = useId();
const content = useTemplateRef<{ $el: HTMLElement }>('content');
const body = useTemplateRef<HTMLElement>('body');
const nav = useTemplateRef<HTMLElement>('nav');

const query = ref('');

/** On phones the dialog shows the menu or one section, never both. Opening without a section starts on the menu. */
const showMenu = ref(!section.value);

watch(open, (isOpen) => {
    if (isOpen) {
        showMenu.value = !section.value;
        query.value = '';
    }
});

/** The app emptied the section, such as when the back button returns to /settings. */
watch(section, (id) => {
    if (!id) showMenu.value = true;
});
const shown = computed<XSettingsGroup[]>(() => {
    const words = query.value.trim().toLowerCase();
    if (!words) return props.groups;

    const matches = (item: XSettingsItem) => [item.label, item.description ?? '', ...(item.keywords ?? [])].some((text) => text.toLowerCase().includes(words));

    return props.groups.map((group) => ({ ...group, items: group.items.filter(matches) })).filter((group) => group.items.length > 0);
});

const phone = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 639.98px)').matches;
const visible = (element: HTMLElement | null | undefined): element is HTMLElement => Boolean(element && element.offsetParent !== null);

function block(): boolean {
    if (props.dirty) emit('blocked');

    return Boolean(props.dirty);
}

async function pick(item: XSettingsItem) {
    if (item.id !== current.value?.id && block()) return;
    section.value = item.id;
    showMenu.value = false;
    if (body.value) body.value.scrollTop = 0;

    if (phone()) {
        await nextTick();
        content.value?.$el.querySelector<HTMLElement>('[data-settings-back]')?.focus();
    }
}

/** A plain click changes the section. With a modifier the link does what links do, such as opening a new tab. */
function onItemClick(event: MouseEvent, item: XSettingsItem) {
    if (item.href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
    event.preventDefault();
    pick(item);
}

async function back() {
    if (block()) return;
    showMenu.value = true;
    await nextTick();
    focusCurrent();
}

function close() {
    if (!block()) open.value = false;
}

function focusCurrent() {
    const rows = [...(nav.value?.querySelectorAll<HTMLElement>('[data-settings-item]') ?? [])];
    (rows.find((row) => row.getAttribute('aria-current') === 'page') ?? rows[0])?.focus();
}

/** Opening focuses the current section in the menu, or the back button when a phone opens straight on a section. */
async function onOpenAutoFocus(event: Event) {
    event.preventDefault();
    await nextTick();
    const backButton = content.value?.$el.querySelector<HTMLElement>('[data-settings-back]');
    if (visible(backButton)) backButton.focus();
    else focusCurrent();
}

/** Escape and a click outside pass through here. */
function onDismiss(event: Event) {
    guardClose(event, props.persistent);
    if (!event.defaultPrevented && block()) event.preventDefault();
}

/** Arrow keys, Home and End move between the sections in the menu. */
function onNavKeydown(event: KeyboardEvent) {
    const rows = [...(nav.value?.querySelectorAll<HTMLElement>('[data-settings-item]') ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (to === undefined || at === -1) return;
    event.preventDefault();
    rows[Math.max(0, Math.min(rows.length - 1, to))]?.focus();
}

/** Down goes from the search into the results, Enter opens the first one, and Escape empties the search before it closes anything. */
function onSearchKeydown(event: KeyboardEvent) {
    const first = shown.value[0]?.items[0];

    if (event.key === 'ArrowDown') {
        event.preventDefault();
        nav.value?.querySelector<HTMLElement>('[data-settings-item]')?.focus();
    } else if (event.key === 'Enter' && first) {
        event.preventDefault();
        pick(first);
    } else if (event.key === 'Escape' && query.value) {
        event.stopPropagation();
        query.value = '';
    }
}

const rowClass = cn(
    navRowClass,
    'h-9 gap-3 px-2.5',
    'relative z-1 aria-[current=page]:bg-card aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:ring-1 aria-[current=page]:ring-border aria-[current=page]:ring-inset',
    // The highlight draws the current row once it is in place, and glides to the next one.
    '[[data-highlight]_&]:aria-[current=page]:bg-transparent [[data-highlight]_&]:aria-[current=page]:ring-0 [[data-hover-highlight]_&]:hover:bg-transparent',
    'max-sm:h-11 max-sm:text-base max-sm:aria-[current=page]:bg-transparent max-sm:aria-[current=page]:ring-0',
);
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
        <DialogPortal>
            <DialogOverlay :class="backdropClass" />
            <DialogContent
                ref="content"
                v-bind="{ 'aria-describedby': undefined }"
                :aria-labelledby="titleId"
                :data-menu="showMenu ? '' : undefined"
                :class="
                    cn(
                        'x-settings-dialog group/settings fixed inset-0 z-50 flex bg-card text-card-foreground outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in motion-reduce:animate-none',
                        'sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(54rem,calc(100dvh-3rem))] sm:w-[calc(100%-3rem)] sm:max-w-[70rem] sm:-translate-1/2 sm:overflow-hidden sm:rounded-card sm:border sm:border-border',
                        props.class,
                    )
                "
                @open-auto-focus="onOpenAutoFocus"
                @escape-key-down="onDismiss"
                @interact-outside="onDismiss"
            >
                <aside
                    class="flex w-full min-w-0 flex-col gap-5 overflow-y-auto overscroll-contain px-3 pt-4 pb-3 group-not-data-menu/settings:max-sm:hidden sm:w-64 sm:shrink-0 sm:border-e sm:border-border sm:bg-muted/40 sm:pt-5 lg:w-72"
                >
                    <div class="flex items-center gap-2 px-2.5">
                        <DialogTitle :id="titleId" class="min-w-0 flex-1 text-xl font-semibold tracking-tight max-sm:text-2xl">{{ title }}</DialogTitle>
                        <XButton v-if="!persistent" icon severity="neutral" scheme="outline" class="size-9 sm:hidden" :aria-label="closeText" @click="close">
                            <XIcon name="close" class="size-4" />
                        </XButton>
                    </div>

                    <XInput v-if="search" v-model="query" type="search" :aria-label="searchText" :placeholder="searchText" autocomplete="off" @keydown="onSearchKeydown">
                        <template #leading><XIcon name="search" /></template>
                    </XInput>

                    <nav ref="nav" :aria-label="title" class="relative isolate flex flex-col gap-4" @keydown="onNavKeydown">
                        <XHighlight selector="[aria-current='page']" class="rounded-lg bg-card ring-1 ring-border ring-inset max-sm:hidden" />
                        <XHighlight selector="[data-highlighted]" follow="[data-settings-item]" class="rounded-lg max-sm:hidden" />
                        <div v-for="(group, groupIndex) in shown" :key="group.label ?? groupIndex" class="flex flex-col gap-0.5">
                            <p v-if="group.label" :id="`${titleId}-group-${groupIndex}`" class="px-2.5 pb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                {{ group.label }}
                            </p>
                            <ul class="flex flex-col gap-0.5" :aria-labelledby="group.label ? `${titleId}-group-${groupIndex}` : undefined">
                                <li v-for="item in group.items" :key="item.id">
                                    <component
                                        :is="item.href ? 'a' : 'button'"
                                        :href="item.href"
                                        :type="item.href ? undefined : 'button'"
                                        data-settings-item
                                        :aria-current="item.id === current?.id ? 'page' : undefined"
                                        :class="rowClass"
                                        @click="onItemClick($event, item)"
                                    >
                                        <XIcon v-if="item.icon" :icon="item.icon" class="size-4 shrink-0 max-sm:size-5" aria-hidden="true" />
                                        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                                        <XBadge v-if="item.badge !== undefined" :tone="item.badgeTone">{{ item.badge }}</XBadge>
                                        <XIcon name="chevronRight" class="size-4 shrink-0 text-muted-foreground sm:hidden" aria-hidden="true" />
                                    </component>
                                </li>
                            </ul>
                        </div>
                    </nav>

                    <div role="status">
                        <p v-if="shown.length === 0" class="flex flex-col items-center gap-2 px-2.5 py-6 text-center text-sm text-muted-foreground">
                            <XIcon name="noResults" class="size-5" aria-hidden="true" />
                            {{ emptyText }}
                        </p>
                    </div>

                    <div v-if="$slots['menu-footer']" class="mt-auto border-t border-border px-2.5 pt-3 text-xs text-muted-foreground"><slot name="menu-footer" /></div>
                </aside>

                <div v-if="current" class="flex min-w-0 flex-1 flex-col group-data-menu/settings:max-sm:hidden">
                    <header class="flex items-start gap-3 border-b border-border px-4 py-4 sm:gap-4 sm:px-8 sm:pt-6 sm:pb-5">
                        <XButton icon severity="neutral" scheme="ghost" data-settings-back class="-ms-1 size-9 sm:hidden" :aria-label="backText" @click="back">
                            <XIcon name="chevronLeft" class="size-5" />
                        </XButton>
                        <div class="flex min-w-0 flex-1 flex-col gap-1 max-sm:pt-1">
                            <h3 :id="headingId" class="text-lg leading-7 font-semibold tracking-tight sm:text-[1.375rem]">{{ current.label }}</h3>
                            <p v-if="current.description" class="text-sm text-muted-foreground">{{ current.description }}</p>
                        </div>
                        <XKbd v-if="!persistent" class="mt-2 max-sm:hidden" aria-hidden="true">Esc</XKbd>
                        <XButton v-if="!persistent" icon severity="neutral" scheme="outline" class="size-9" :aria-label="closeText" @click="close">
                            <XIcon name="close" class="size-4" />
                        </XButton>
                    </header>

                    <div ref="body" role="region" tabindex="0" :aria-labelledby="headingId" class="x-settings-body @container focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-7 sm:px-8">
                        <slot :name="current.id" :item="current"><slot :item="current" /></slot>
                    </div>

                    <div v-if="$slots.footer" class="border-t border-border bg-muted/40 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
                        <slot name="footer" :item="current" />
                    </div>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
