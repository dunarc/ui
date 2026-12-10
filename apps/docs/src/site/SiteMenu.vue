<script setup lang="ts">
import { ArrowRight } from '@dunarc/icons';
import { NavigationMenuLink } from 'reka-ui';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { focusClass } from '@/components/x/lib/control';
import { XSwitch } from '@/components/x/switch';
import { brandColours } from './brand';
import { categories, components } from './catalog';
</script>

<!-- The large menu under "Components". -->
<template>
    <div class="grid grid-cols-3 gap-2.5 rounded-[1.75rem] border border-border bg-card p-4 shadow-menu">
        <div class="col-span-2 grid grid-cols-2 gap-2.5">
            <NavigationMenuLink v-for="category in categories" :key="category.title" as-child>
                <RouterLink :to="category.href" :class="['flex min-h-19.5 items-center gap-3.5 rounded-[1.125rem] bg-muted px-4.5 text-[0.9375rem] font-medium transition-colors hover:bg-border', focusClass]">
                    <component :is="category.icon" class="size-5.5" :stroke-width="1.5" aria-hidden="true" />
                    <span class="flex-1">{{ category.title }}</span>
                    <span class="text-[0.8125rem] font-normal text-muted-foreground">{{ category.count }}</span>
                </RouterLink>
            </NavigationMenuLink>
            <NavigationMenuLink as-child>
                <RouterLink to="/components" :class="['group flex min-h-13 items-center justify-center gap-2 rounded-lg text-sm font-medium', categories.length % 2 ? 'rounded-[1.125rem] border border-border' : 'col-span-2', focusClass]">
                    See all {{ components.length }} components<ArrowRight class="size-4 transition-transform group-hover:translate-x-1" :stroke-width="1.5" aria-hidden="true" />
                </RouterLink>
            </NavigationMenuLink>
        </div>
        <div class="flex flex-col gap-3.5 rounded-[1.25rem] bg-background p-5">
            <div class="flex flex-1 flex-col justify-center gap-3" inert>
                <div class="flex gap-2"><span v-for="colour in brandColours.slice(0, 5)" :key="colour.name" class="size-8 rounded-pill bg-foreground" :style="colour.value ? { background: colour.value } : {}" /></div>
                <XButton block>Save changes</XButton>
                <div class="flex items-center gap-2.5"><XSwitch :model-value="true" aria-label="Example" /><XCheckbox :model-value="true" aria-label="Example" /><XBadge tone="success">Paid</XBadge></div>
            </div>
            <div>
                <p class="text-lg font-semibold">Create your own</p>
                <p class="mt-1 text-[0.8125rem] text-muted-foreground">Choose a style, colors and fonts, then start a project with one command.</p>
            </div>
            <NavigationMenuLink as-child><XButton as-child severity="secondary" size="sm" class="h-11"><RouterLink to="/create">Start designing</RouterLink></XButton></NavigationMenuLink>
        </div>
    </div>
</template>
