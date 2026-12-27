<script setup lang="ts">
import { Bold, Italic, Link, Mail, Underline } from '@dunarc/icons';
import { XAccordion } from '@/components/x/accordion';
import { XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import { people as cast } from '../components/media';
import { legalPages } from '../legal/legal';
import CommandLine from '../site/CommandLine.vue';
import { usePageHead } from '../site/head';
import SiteEnding from '../site/SiteEnding.vue';
import SiteEndingPiece from '../site/SiteEndingPiece.vue';
import SiteGlow from '../site/SiteGlow.vue';
import PlanFeatures from './PlanFeatures.vue';
import { freeFeatures, questions } from './plans';
import ProCard from './ProCard.vue';
import ProTools from './ProTools.vue';
import ReadyForm from './ReadyForm.vue';

const headingClass = 'text-[3.25rem] leading-[1.06] font-semibold tracking-[-0.045em] text-balance max-md:text-4xl';

usePageHead({
    title: 'Pricing',
    description: 'DunarcUI is free. DunarcUI Pro, a set of larger tools and more icons for Vue and Laravel, is in development, with a planned price of $99 for a developer, paid once.',
    path: '/pricing',
});
</script>

<template>
    <div>
        <!-- Still, because this much moving light makes the switch below it slow. -->
        <SiteGlow
            still
            class="inset-x-0 top-0 h-225 mask-[linear-gradient(to_bottom,#000_25%,rgb(0_0_0/.5)_60%,transparent)]"
            :bands="[{ left: -6, width: 26, opacity: 0.16 }, { left: 32, width: 20, opacity: 0.12 }, { left: 64, width: 30, opacity: 0.22 }]"
        />
        <div class="container-page flex flex-col gap-32 pt-19 pb-20 max-md:gap-22 max-md:pt-11">
            <section>
                <div class="mb-15 flex flex-col items-center gap-5.5 text-center max-md:mb-10">
                    <h1 class="max-w-225 text-[5.25rem] leading-[1.02] font-semibold tracking-[-0.05em] text-balance max-lg:text-7xl max-md:text-5xl">The hard parts, built for you.</h1>
                    <p class="max-w-155 text-[1.1875rem] leading-normal text-pretty text-muted-foreground max-md:text-[1.0625rem]">DunarcUI is free. Pro adds the big tools that take the longest to build, for Vue and Laravel. Pay once and keep the code.</p>
                </div>
                <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.15fr)]">
                    <article class="flex min-w-0 flex-col rounded-3xl border border-border bg-card px-8 py-9 max-md:px-5.5 max-md:py-6.5">
                        <h2 class="text-2xl font-semibold tracking-[-0.03em]">DunarcUI</h2>
                        <p class="mt-6.5 text-[4.75rem] leading-[0.95] font-semibold tracking-[-0.06em]">Free</p>
                        <p class="mt-3.5 text-[0.9375rem] text-muted-foreground">Open source, for any project.</p>
                        <XButton as-child severity="secondary" class="mt-6 w-full"><RouterLink to="/docs">Get started</RouterLink></XButton>
                        <PlanFeatures :features="freeFeatures" />
                        <div class="mt-auto pt-7"><CommandLine command="npx dunarc add button" class="w-full" /></div>
                    </article>
                    <ProCard />
                </div>
                <p class="mt-4.5 text-center text-sm text-pretty text-muted-foreground">Prices are in US dollars. You can get a full refund within 14 days.</p>
            </section>

            <section aria-labelledby="tools">
                <div class="mb-10 flex items-end justify-between gap-x-10 gap-y-4 max-lg:flex-col max-lg:items-start max-md:mb-7">
                    <h2 id="tools" :class="[headingClass, 'max-w-160']">Big tools you will not have to build</h2>
                    <p class="max-w-100 text-pretty text-muted-foreground">These are the first six, and more will follow. Each one comes with its Vue code and, where it needs one, its Laravel side. The pictures are early drawings.</p>
                </div>
                <ProTools />
            </section>

            <section aria-labelledby="questions" class="grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
                <div>
                    <h2 id="questions" :class="headingClass">Questions</h2>
                    <p class="mt-3.5 leading-relaxed text-pretty text-muted-foreground">
                        The full rules are in our <template v-for="(page, index) in legalPages" :key="page.href">{{ index === 0 ? '' : index === legalPages.length - 1 ? ' and ' : ', ' }}<XLink :href="page.href" underline class="text-foreground">{{ page.title.toLowerCase() }}</XLink></template>.
                    </p>
                </div>
                <XAccordion :items="questions" title-as="h3" />
            </section>

            <SiteEnding label="DunarcUI Pro is in development" title="Be the first to use Pro" text="Leave your email address, and we will write to you on the day it opens.">
                <template #pieces>
                    <SiteEndingPiece corner="top-left" class="flex items-center gap-1 p-2"><span v-for="(tool, index) in [Bold, Italic, Underline, Link]" :key="index" :class="['grid size-9 place-items-center rounded-md', index === 0 && 'bg-foreground text-background']"><component :is="tool" class="size-4.5" /></span></SiteEndingPiece>
                    <SiteEndingPiece corner="bottom-left" class="flex min-w-50 items-center gap-3 p-3"><span class="grid size-10 place-items-center rounded-md bg-success-ink/15 text-success-ink"><Mail class="size-5" /></span><span>Send receipt<span class="block text-xs font-normal text-muted-foreground">By email</span></span></SiteEndingPiece>
                    <SiteEndingPiece corner="top-right" class="flex items-center gap-3 px-3.5 py-3"><span class="h-9 w-1 rounded-full bg-(--glow)" /><span>Design day<span class="block text-xs font-normal text-muted-foreground">Tuesday, 10:00</span></span></SiteEndingPiece>
                    <SiteEndingPiece corner="bottom-right" class="flex items-center gap-2.5 py-2.5 ps-2.5 pe-3.5"><XAvatarGroup size="xs" :people="[cast.ada, cast.tunde]" />Send invites<XBadge tone="warning">Friday</XBadge></SiteEndingPiece>
                </template>
                <ReadyForm inline class="w-full max-w-120" />
            </SiteEnding>
        </div>
    </div>
</template>
