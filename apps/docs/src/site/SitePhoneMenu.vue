<script setup lang="ts">
import { ArrowRight, ArrowUpRight, Close, Menu, Moon, Search, Sun } from '@dunarc/icons';
import { DialogClose, DialogContent, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { XLink } from '@/components/x/link';
import { xConfig } from '@/components/x/config';
import { revealTheme, useTheme } from '@/components/x/theme-toggle';
import DocsMenu from '../docs/DocsMenu.vue';
import { components } from './catalog';
import CommandLine from './CommandLine.vue';
import { GITHUB } from './links';
import ProductCard from './ProductCard.vue';
import ProductRow from './ProductRow.vue';
import { products } from './products';
import ProductScreen from './ProductScreen.vue';
import ProductWall from './ProductWall.vue';
import { searching } from './search';
import SiteGlow from './SiteGlow.vue';
import SiteLogo from './SiteLogo.vue';

const open = ref(false);
const route = useRoute();
const { preference, setPreference } = useTheme();

const pages = [
    { label: 'Docs', href: '/docs' },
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

                <nav aria-label="Main" class="flex animate-rise flex-col px-5 pt-7 [animation-delay:50ms]">
                    <p class="px-1 pb-3.5 text-[0.8125rem] font-medium text-muted-foreground">Products</p>
                    <div class="grid grid-cols-2 gap-2.5">
                        <ProductCard small title="Components" :text="`${components.length} to choose from`" href="/components"><ProductWall class="zoom-62" /></ProductCard>
                        <ProductCard small is-new title="Starter kits" text="A whole app" href="/starter-kits"><ProductScreen class="zoom-62" /></ProductCard>
                    </div>
                    <div class="-mx-2 flex flex-col pt-2.5 pb-3.5"><ProductRow v-for="product in products" :key="product.href" :product="product" /></div>
                    <XLink v-for="page in pages" :key="page.label" :href="page.href" :external="page.href.startsWith('http')" :class="['flex min-h-15 items-center border-t border-border px-1 text-3xl font-semibold tracking-tighter last:border-b', focusClass]">
                        {{ page.label }}<component :is="page.href.startsWith('http') ? ArrowUpRight : ArrowRight" class="order-last ms-auto size-5" :stroke-width="1.5" aria-hidden="true" />
                    </XLink>
                </nav>

                <div v-if="inDocs" class="animate-rise px-6 pt-5 [animation-delay:250ms]">
                    <p class="pb-4 font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">In the docs</p>
                    <DocsMenu />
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
