<script setup lang="ts">
import { XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { components } from '../site/catalog';
import CommandLine from '../site/CommandLine.vue';
import SiteGlow from '../site/SiteGlow.vue';
import { people as cast } from '../components/media';

const chipClass = 'absolute animate-bob rounded-lg border border-border bg-card/85 text-[0.8125rem] font-medium shadow-menu backdrop-blur-sm';
</script>

<template>
    <section class="container-page py-32">
        <div class="relative isolate flex flex-col items-center gap-6.5 overflow-hidden rounded-[2rem] border border-border bg-card/50 px-6 py-24 text-center">
            <SiteGlow class="inset-0" :blur="70" :bands="[{ left: -8, width: 34, opacity: 0.26 }, { left: 78, width: 34, opacity: 0.28 }, { left: 40, width: 26, opacity: 0.18 }]" />
            <div class="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(var(--grid)_1px,transparent_1px),linear-gradient(90deg,var(--grid)_1px,transparent_1px)] bg-size-[44px_44px] bg-center mask-[radial-gradient(ellipse_60%_70%_at_50%_50%,#000,transparent)] [--grid:color-mix(in_srgb,var(--foreground)_6%,transparent)]" aria-hidden="true" />

            <div class="hidden text-start xl:block" aria-hidden="true">
                <div :class="[chipClass, 'top-[16%] left-[6%] flex -rotate-6 gap-2 p-3']">
                    <span v-for="(digit, index) in ['4', '8', '2', '']" :key="index" :class="['flex h-11 w-9 items-center justify-center rounded-md border bg-card font-mono text-lg font-semibold', digit ? 'border-border-strong/60' : 'border-foreground']">{{ digit }}</span>
                </div>
                <div :class="[chipClass, 'bottom-[16%] left-[9%] flex min-w-47.5 rotate-4 flex-col gap-1.5 px-4 py-3.5 [animation-delay:-2s] [animation-duration:7.5s]']">
                    <span class="flex items-center justify-between gap-4 text-xs text-muted-foreground">Invoice #1042<XBadge tone="success">Paid</XBadge></span><span class="text-[1.375rem] leading-tight font-semibold tracking-tight">$2,480.00</span>
                </div>
                <div :class="[chipClass, 'top-[18%] right-[7%] flex rotate-5 items-center gap-3 px-3.5 py-3 [animation-delay:-4s] [animation-duration:6.8s]']"><span class="flex h-6 w-10 justify-end rounded-pill bg-(--glow) p-0.75"><span class="size-4.5 rounded-pill bg-white" /></span>Dark mode</div>
                <div :class="[chipClass, 'right-[10%] bottom-[18%] flex -rotate-4 items-center gap-2.5 py-2.5 ps-2.5 pe-3.5']"><XAvatarGroup size="xs" :people="[cast.ada, cast.tunde, cast.zainab]" />3 editing</div>
            </div>

            <p class="inline-flex min-h-8 items-center rounded-pill border border-border bg-card/70 px-3 text-[0.8125rem] text-foreground/80">{{ components.length }} components for Vue and Laravel</p>
            <h2 class="text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance">Start your next project</h2>
            <p class="max-w-115 text-lg leading-[1.55] text-pretty text-foreground/80">Add only what a project needs. Set the brand in one file.</p>
            <div class="flex flex-wrap justify-center gap-3">
                <XButton as-child><RouterLink to="/docs">Get started</RouterLink></XButton>
                <XButton as-child severity="secondary"><RouterLink to="/components">Browse components</RouterLink></XButton>
            </div>
            <CommandLine command="npx dunarc init" />
        </div>
    </section>
</template>
