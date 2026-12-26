<script setup lang="ts">
import { ChevronDown, Moon, Search, Sun } from '@dunarc/icons';
import { NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuRoot, NavigationMenuTrigger } from 'reka-ui';
import { useRoute } from 'vue-router';
import { XButton } from '@/components/x/button';
import { useModifierKey } from '@/components/x/command';
import { XKbd } from '@/components/x/kbd';
import { XLink } from '@/components/x/link';
import { focusClass } from '@/components/x/lib/control';
import { xConfig } from '@/components/x/config';
import { revealTheme, useTheme } from '@/components/x/theme-toggle';
import { github } from './githubLogo';
import { GITHUB } from './links';
import { searching } from './search';
import SiteLogo from './SiteLogo.vue';
import SiteMenu from './SiteMenu.vue';
import SitePhoneMenu from './SitePhoneMenu.vue';

const { setPreference } = useTheme();
const modifier = useModifierKey();
const route = useRoute();

const itemClass = ['inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap max-xl:px-2.5 transition-colors hover:bg-foreground/8 data-[state=open]:bg-foreground/8 data-current:bg-foreground/8', focusClass];

/** Marks the part of the site this page is in. */
const current = (path: string) => (route.path === path || route.path.startsWith(`${path}/`) ? '' : undefined);

/** Spreads the new colours from the button, as XThemeToggle does, with the reveal set in config.ts. */
function toggleTheme(event: MouseEvent): void {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';

    revealTheme(() => setPreference(next), event.currentTarget as Element, xConfig.components.themeToggle?.reveal ?? 'circle');
}
</script>

<!-- See-through and not sticky, so a page's own background shows behind it. -->
<template>
    <header class="relative z-30">
        <div :class="['container-page flex h-18 items-center gap-7 max-md:gap-3', route.meta.fullScreen && 'max-w-none max-md:h-16 md:pe-4']">
            <SiteLogo />
            <NavigationMenuRoot class="hidden md:block" aria-label="Main" :delay-duration="80">
                <NavigationMenuList class="flex gap-1">
                    <NavigationMenuItem>
                        <NavigationMenuTrigger :data-current="current('/components')" :class="['group', itemClass]">Components<ChevronDown class="size-3.5 transition-transform group-data-[state=open]:rotate-180" :stroke-width="1.5" aria-hidden="true" /></NavigationMenuTrigger>
                        <NavigationMenuContent class="absolute top-full -left-36 w-[min(63.25rem,calc(100vw-3rem))] pt-6.5 data-[state=closed]:animate-fade-out data-[state=open]:animate-pop-in xl:-left-6">
                            <SiteMenu />
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem><NavigationMenuLink as-child><RouterLink to="/docs" :data-current="current('/docs')" :class="itemClass">Docs</RouterLink></NavigationMenuLink></NavigationMenuItem>
                    <NavigationMenuItem><NavigationMenuLink as-child><RouterLink to="/icons" :data-current="current('/icons')" :class="itemClass">Icons</RouterLink></NavigationMenuLink></NavigationMenuItem>
                    <NavigationMenuItem><NavigationMenuLink as-child><RouterLink to="/create" :data-current="current('/create')" :class="itemClass">Create</RouterLink></NavigationMenuLink></NavigationMenuItem>
                    <NavigationMenuItem><NavigationMenuLink as-child><RouterLink to="/starter-kits" :data-current="current('/starter-kits')" :class="itemClass">Starter kits</RouterLink></NavigationMenuLink></NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenuRoot>

            <div class="ms-auto flex items-center gap-2 max-md:gap-0">
                <button type="button" :class="['hidden h-11 items-center xl:w-57.5 gap-2.5 rounded-lg border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-border-strong lg:flex', focusClass]" @click="searching = true">
                    <Search class="size-4" :stroke-width="1.5" aria-hidden="true" /><span class="flex-1 text-start">Search</span>
                    <span class="flex gap-1 max-xl:hidden" aria-hidden="true"><XKbd>{{ modifier }}</XKbd><XKbd>K</XKbd></span>
                </button>
                <XLink :href="GITHUB" external :class="['flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-foreground/8 max-[22.25rem]:hidden', focusClass]">
                    <svg viewBox="0 0 24 24" class="size-5" fill="currentColor" aria-hidden="true"><path :d="github" /></svg><span class="sr-only">GitHub</span>
                </XLink>
                <button type="button" aria-label="Switch between light and dark" :class="['flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-foreground/8', focusClass]" @click="toggleTheme">
                    <Sun class="hidden size-5 dark:block" :stroke-width="1.5" /><Moon class="size-5 dark:hidden" :stroke-width="1.5" />
                </button>
                <XButton as-child class="hidden h-11 lg:inline-flex"><RouterLink to="/docs">Get started</RouterLink></XButton>
                <SitePhoneMenu />
            </div>
        </div>
    </header>
</template>
