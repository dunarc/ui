<script setup lang="ts">
import { ArrowRight, Close, Menu, Moon, Search, Sun } from '@dunarc/icons';
import { DialogClose, DialogContent, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { XLink } from '@/components/x/link';
import { xConfig } from '@/components/x/config';
import { revealTheme, useTheme } from '@/components/x/theme-toggle';
import DocsMenu from '../docs/DocsMenu.vue';
import { categories, components } from './catalog';
import CommandLine from './CommandLine.vue';
import { GITHUB } from './links';
import { searching } from './search';
import SiteGlow from './SiteGlow.vue';
import SiteLogo from './SiteLogo.vue';

const open = ref(false);
const route = useRoute();
const { preference, setPreference } = useTheme();

const pages = [
    { label: 'Components', href: '/components' },
    { label: 'Docs', href: '/docs' },
    { label: 'Icons', href: '/icons' },
    { label: 'Create', href: '/create' },
    { label: 'Starter kits', href: '/starter-kits' },
    { label: 'GitHub', href: GITHUB },
];
const modes = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
] as const;

watch(() => route.fullPath, () => (open.value = false));

/** On a docs or component page the menu lists every docs page, as the side menu does on wider screens. */
const inDocs = computed(() => route.path.startsWith('/docs') || /^\/components\/[^/]+/.test(route.path));

/** Spreads the new colours from the button, as XThemeToggle does. */
function choose(next: 'light' | 'dark', event: MouseEvent): void {
    const same = document.documentElement.classList.contains('dark') === (next === 'dark');

    revealTheme(() => setPreference(next), event.currentTarget as Element, same ? 'none' : (xConfig.components.themeToggle?.reveal ?? 'circle'));
}

function search(): void {
    open.value = false;
    searching.value = true;
}
</script>

<template>
    <DialogRoot v-model:open="open">
        <DialogTrigger aria-label="Open menu" :class="['flex size-11 items-center justify-center rounded-lg md:hidden', focusClass]"><Menu class="size-5.5" :stroke-width="1.5" /></DialogTrigger>
        <DialogPortal>
            <DialogContent :aria-describedby="undefined" class="fixed inset-0 isolate z-40 flex flex-col overflow-y-auto overscroll-contain bg-background outline-none data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in md:hidden">
                <SiteGlow class="inset-x-0 top-0 h-130 mask-b-from-20%" :blur="70" :bands="[{ left: -20, width: 60, opacity: 0.2 }, { left: 55, width: 60, opacity: 0.16 }]" />
                <DialogTitle class="sr-only">Menu</DialogTitle>
                <div class="flex h-18 shrink-0 items-center justify-between ps-6 pe-5" @click="route.path === '/' && (open = false)">
                    <SiteLogo />
                    <DialogClose aria-label="Close menu" :class="['flex size-11 items-center justify-center rounded-pill border border-border bg-card/70', focusClass]"><Close class="size-5" :stroke-width="1.5" /></DialogClose>
                </div>

                <div class="animate-rise px-5 pt-2">
                    <button type="button" :class="['flex min-h-13 w-full items-center gap-3 rounded-lg border border-border bg-card/80 px-4 text-[0.9375rem] text-muted-foreground', focusClass]" @click="search">
                        <Search class="size-4.5" :stroke-width="1.5" aria-hidden="true" />Search {{ components.length }} components
                    </button>
                </div>

                <nav aria-label="Main" class="flex flex-col divide-y divide-muted px-5 pt-7 pb-2">
                    <XLink
                        v-for="(page, index) in pages"
                        :key="page.label"
                        :href="page.href"
                        :external="page.href.startsWith('http')"
                        :class="['flex min-h-16 animate-rise items-center gap-2.5 px-1 text-3xl font-semibold tracking-tighter', focusClass]"
                        :style="{ animationDelay: `${50 + index * 50}ms` }"
                    >
                        {{ page.label }}
                        <span v-if="index === 0" class="mt-1.5 self-start font-mono text-[0.8125rem] font-medium tracking-normal text-muted-foreground">{{ components.length }}</span>
                        <ArrowRight class="order-last ms-auto size-5 text-border-strong" :stroke-width="1.5" aria-hidden="true" />
                    </XLink>
                </nav>

                <div v-if="inDocs" class="animate-rise px-6 pt-5 [animation-delay:250ms]">
                    <p class="pb-4 font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">In the docs</p>
                    <DocsMenu />
                </div>
                <div v-else class="animate-rise px-5 pt-5 [animation-delay:250ms]">
                    <p class="px-1 pb-3 font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">Browse by group</p>
                    <div class="grid grid-cols-2 gap-2.5">
                        <RouterLink v-for="category in categories" :key="category.title" :to="category.href" :class="['flex min-h-24 flex-col gap-3.5 rounded-[1.125rem] border border-border bg-card/75 p-3.5', focusClass]">
                            <span class="flex items-center justify-between">
                                <span class="flex size-8.5 items-center justify-center rounded-md bg-muted"><component :is="category.icon" class="size-4.5" :stroke-width="1.5" aria-hidden="true" /></span>
                                <span class="font-mono text-xs font-medium text-muted-foreground">{{ category.count }}</span>
                            </span>
                            <span class="text-sm leading-tight font-medium">{{ category.title }}</span>
                        </RouterLink>
                    </div>
                </div>

                <div class="mt-auto flex animate-rise flex-col gap-3 px-5 pt-7 pb-6 [animation-delay:300ms]">
                    <XButton as-child block size="lg"><RouterLink to="/docs">Get started<ArrowRight class="size-4" :stroke-width="1.5" aria-hidden="true" /></RouterLink></XButton>
                    <CommandLine command="npx dunarc init" />
                    <div class="flex items-center justify-between px-1 pt-2.5 text-sm text-muted-foreground">
                        Appearance
                        <div role="group" aria-label="Appearance" class="flex rounded-lg border border-border bg-card p-0.75">
                            <button v-for="mode in modes" :key="mode.value" type="button" :aria-label="mode.label" :aria-pressed="preference === mode.value" :class="['flex h-9 w-11 items-center justify-center rounded-md aria-pressed:bg-border aria-pressed:text-foreground', focusClass]" @click="choose(mode.value, $event)"><component :is="mode.icon" class="size-4.5" :stroke-width="1.5" /></button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
