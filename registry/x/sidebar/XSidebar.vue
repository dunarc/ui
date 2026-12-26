<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref, useId, useTemplateRef, watch } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import { XDrawer } from '@/components/x/drawer';
import { sidebarKey } from './context';
import type { XNavGroup, XNavIndicator } from '@/components/x/nav-menu';
import type { XSidebarTab } from './types';
import XSidebarNav from './XSidebarNav.vue';
import XSidebarTabs from './XSidebarTabs.vue';
import XSidebarTrigger from './XSidebarTrigger.vue';

/** Wide on large screens. False shows icons only. */
const open = defineModel<boolean>('open', { default: true });

const props = withDefaults(
    defineProps<{
        groups: XNavGroup[];
        /** Address of the current page, which highlights its link. With Inertia: usePage().url. */
        current: string;
        label?: string;
        /** How children show they belong to their parent. Defaults to the nav menu's setting. */
        indicator?: XNavIndicator;
        /** For curves and arrows: a branch to every child, or only the path to the current page. */
        branches?: 'all' | 'current';
        /** A bar of tabs along the bottom of phones, for the pages people use most. Up to five. */
        tabs?: XSidebarTab[];
        /** `floating` puts the sidebar in a rounded panel on a tinted page, with no bar above the page. */
        variant?: 'default' | 'floating';
    }>(),
    { label: 'Main', variant: 'default', ...xConfig.components.sidebar },
);

defineSlots<{
    /** Top of the sidebar. */
    logo?: (props: { collapsed: boolean }) => unknown;
    /** Under the logo and at the top of the menu on phones, such as a team switcher. */
    switcher?: (props: { collapsed: boolean }) => unknown;
    /** Bottom of the sidebar, such as the account menu. */
    footer?: (props: { collapsed: boolean }) => unknown;
    /** Above the header, across the page, such as for a payment that failed. */
    banner?: () => unknown;
    /** Across everything, the sidebar too, and kept in view, such as while an admin is signed in as someone. */
    top?: () => unknown;
    /** The bar above the page, after the menu button. When floating, a plain row that scrolls with the page. */
    header?: () => unknown;
    default?: () => unknown;
}>();

const emit = defineEmits<{ /** A tab without an address was pressed, such as the large one in the middle. */ tab: [tab: XSidebarTab] }>();

const mobileOpen = ref(false);
const floating = computed(() => props.variant === 'floating');
/** A tab that opens the menu takes the place of the menu button on phones. */
const menuInTabs = computed(() => props.tabs?.some((tab) => tab.menu) ?? false);

/** The height of the top slot, so the sidebar and header stick below it. */
const top = useTemplateRef<HTMLElement>('top');
const topHeight = ref(0);
let resizes: ResizeObserver | undefined;

watch(top, (element) => {
    resizes?.disconnect();
    topHeight.value = element?.offsetHeight ?? 0;

    if (element) {
        resizes = new ResizeObserver(() => (topHeight.value = element.offsetHeight));
        resizes.observe(element);
    }
}, { flush: 'post' });

onBeforeUnmount(() => resizes?.disconnect());
const mainId = useId();

function toggle(): void {
    // The new value is kept in hand, as a v-model hands it back only after the next render.
    const next = !open.value;
    open.value = next;
    // The name Laravel's starter kits read, so the server renders the saved width.
    document.cookie = `sidebar_state=${next};path=/;max-age=604800;SameSite=Lax`;
}

provide(sidebarKey, { open, mobileOpen, toggle });

watch(() => props.current, () => (mobileOpen.value = false));
</script>

<template>
    <div
        :class="cn(
            'x-sidebar flex min-h-dvh w-full flex-col',
            tabs?.length && (floating ? 'max-lg:[--x-sidebar-tabs:5.375rem]' : 'max-lg:[--x-sidebar-tabs:4.375rem]'),
            floating && 'bg-background not-dark:[--background:color-mix(in_oklab,var(--foreground)_5%,var(--card))]',
        )"
        :style="{ '--x-sidebar-top': `${topHeight}px` }"
    >
        <!-- --x-sidebar-tabs is the height of the tab bar on phones, so a bar that floats at the bottom sits above it. -->
        <div v-if="$slots.top" ref="top" class="x-sidebar-top sticky top-0 z-40 shrink-0"><slot name="top" /></div>
        <div class="flex w-full flex-1">
            <a :href="`#${mainId}`" class="sr-only z-50 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>

            <aside
                aria-label="Sidebar"
                :class="cn(
                    'sticky hidden shrink-0 flex-col bg-card transition-[width] duration-200 motion-reduce:transition-none lg:flex',
                    floating
                        ? 'top-[calc(var(--x-sidebar-top)+0.75rem)] m-3 h-[calc(100dvh-var(--x-sidebar-top)-1.5rem)] overflow-hidden rounded-card border border-card-border'
                        : 'top-(--x-sidebar-top) h-[calc(100dvh-var(--x-sidebar-top))] border-r border-border',
                    floating ? (open ? 'w-61' : 'w-17') : (open ? 'w-64' : 'w-18'),
                )"
            >
                <div v-if="floating" :class="cn('flex shrink-0 items-center gap-2 pt-4 pb-3', open ? 'pr-3 pl-5' : 'flex-col px-0')">
                    <div v-if="$slots.logo" :class="cn('min-w-0 overflow-hidden', open && 'flex-1')"><slot name="logo" :collapsed="!open" /></div>
                    <div class="shrink-0"><XSidebarTrigger /></div>
                </div>
                <div v-else-if="$slots.logo" :class="cn('flex h-16 shrink-0 items-center overflow-hidden px-6', !open && 'justify-center px-0')"><slot name="logo" :collapsed="!open" /></div>
                <div v-if="$slots.switcher" :class="cn('shrink-0 px-3 pt-1', !open && 'flex justify-center')"><slot name="switcher" :collapsed="!open" /></div>
                <div class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4">
                    <XSidebarNav
                        :groups="groups"
                        :current="current"
                        :collapsed="!open"
                        :label="label"
                        :indicator="indicator"
                        :branches="branches"
                        :class="floating && '[&_[aria-current=page]]:before:absolute [&_[aria-current=page]]:before:inset-y-2.5 [&_[aria-current=page]]:before:-left-3 [&_[aria-current=page]]:before:w-0.75 [&_[aria-current=page]]:before:rounded-r-full [&_[aria-current=page]]:before:bg-primary'"
                    />
                </div>
                <div v-if="$slots.footer" :class="cn('shrink-0 p-3', !floating && 'border-t border-border')"><slot name="footer" :collapsed="!open" /></div>
            </aside>

            <XDrawer v-model:open="mobileOpen" title="Menu" side="left" size="sm">
                <div class="-mx-2 flex min-h-full flex-col gap-6">
                    <slot v-if="$slots.switcher" name="switcher" :collapsed="false" />
                    <XSidebarNav class="flex-1" :groups="groups" :current="current" :label="label" :indicator="indicator" :branches="branches" @navigate="mobileOpen = false" />
                    <div v-if="$slots.footer" class="border-t border-border pt-4"><slot name="footer" :collapsed="false" /></div>
                </div>
            </XDrawer>

            <div class="flex min-w-0 flex-1 flex-col">
                <div v-if="$slots.banner" :class="cn('x-sidebar-banner shrink-0', floating && 'overflow-hidden max-lg:mb-1 lg:mt-3 lg:mr-3 lg:rounded-card')"><slot name="banner" /></div>
                <header v-if="floating" class="flex min-h-13 shrink-0 items-center gap-3 px-4 pt-4 md:px-6 lg:pt-5 lg:pr-3 lg:pl-0"><div v-if="!menuInTabs" class="lg:hidden"><XSidebarTrigger /></div><slot name="header" /></header>
                <header v-else class="sticky top-(--x-sidebar-top) z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:px-6"><XSidebarTrigger /><slot name="header" /></header>
                <main :id="mainId" tabindex="-1" :class="cn('min-w-0 flex-1 p-4 outline-none md:p-6', floating && 'lg:pt-4 lg:pr-3 lg:pb-3 lg:pl-0', tabs?.length && 'max-lg:pb-28')"><slot /></main>
            </div>

            <XSidebarTabs v-if="tabs?.length" :tabs="tabs" :current="current" :label="label" :floating="floating" @tab="emit('tab', $event)" />
        </div>
    </div>
</template>
