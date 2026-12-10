<script setup lang="ts">
import { ArrowRight, Search } from '@dunarc/icons';
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCode } from '@/components/x/code-block';
import { focusClass } from '@/components/x/lib/control';
import { XSelectButton } from '@/components/x/select-button';
import { XSlider } from '@/components/x/slider';
import HomeHeading from '../home/HomeHeading.vue';
import CommandLine from '../site/CommandLine.vue';
import { usePageHead } from '../site/head';
import { GITHUB } from '../site/links';
import SiteGlow from '../site/SiteGlow.vue';
import { formatCount, groups, icon, icons, tagCode, type Look } from './data';
import IconGlyph from './IconGlyph.vue';
import IconSwatches from './IconSwatches.vue';
import IconsWall from './IconsWall.vue';
import { strokeRange, styles } from './options';

const router = useRouter();
const query = ref('');

function search(): void {
    router.push({ path: '/icons/all', query: query.value.trim() ? { q: query.value.trim() } : {} });
}

const stats = [
    { value: formatCount(icons.length), label: 'icons' },
    { value: '2', label: 'styles, one name' },
    { value: String(groups.length), label: 'categories' },
    { value: 'MIT', label: 'free to use, forever' },
];

const pair = ['Bell', 'Wallet', 'Folder', 'Calendar', 'Mail', 'Camera', 'CreditCard', 'User'].map(icon);

// The playground has its own settings, so it does not change the ones on the other icon pages.
const play = reactive<Look>({ duotone: true, size: 32, stroke: 1.5, color: '' });
const playIcons = ['Bell', 'Wallet', 'Calendar', 'Settings', 'Folder', 'Sparkles', 'Users', 'Camera', 'Mail', 'Cloud', 'Heart', 'Rocket'].map(icon);
const playSizes = [20, 24, 32, 40].map((size) => ({ value: size, label: String(size) }));
const playCode = computed(() => tagCode(icon('Bell'), play));

const notifications = [
    { icon: icon('Bell'), title: 'New order #1042', time: '2 min ago' },
    { icon: icon('Users'), title: 'Tunde joined the team', time: '1 hour ago' },
    { icon: icon('FileText'), title: 'Invoice 23 is ready', time: 'Yesterday' },
];

const places = [
    { icon: icon('Code'), title: 'Vue components', text: 'Import only the icons you use. The rest never reach your build.' },
    { icon: icon('FileImage'), title: 'Plain SVG files', text: 'Every icon as an .svg in both styles, for emails, slides and anything that is not Vue.' },
    { icon: icon('Layers'), title: 'Nuxt, Vite, Laravel and Astro', text: 'The same package in every project DunarcUI supports.' },
    { icon: icon('Palette'), title: 'Figma kit', text: 'Every icon in both styles as Figma components, ready to drop into a design.', soon: true },
];

/** Up to four icons from across a list, each once. */
const sampleOf = (list: typeof icons) => [...new Set([0, Math.floor(list.length / 3), Math.floor((2 * list.length) / 3), list.length - 1])].map((index) => list[index]!);

/** A card for each group, then one for the whole pack. That last card is hidden on phones, where two columns already come out even. */
const groupCards = [
    ...groups.map((group) => ({ slug: group.slug, label: group.label, href: group.href, count: group.icons.length, sample: sampleOf(group.icons), phone: true })),
    { slug: 'all', label: 'All icons', href: '/icons/all', count: icons.length, sample: [icon('Search'), icon('Sparkles'), icon('Heart'), icon('Sprout')], phone: false },
];

usePageHead({
    title: 'Free Vue icons, line and duotone',
    description: `${formatCount(icons.length)} free icons for Vue in line and duotone, drawn on one grid. Change the stroke, size and colour, or download any of them as an SVG.`,
    path: '/icons',
    schema: [{ '@type': 'SoftwareSourceCode', name: '@dunarc/icons', codeRepository: `${GITHUB}/tree/main/packages/icons`, programmingLanguage: ['Vue', 'TypeScript'], license: 'https://opensource.org/license/mit' }],
});
</script>

<template>
    <div>
        <SiteGlow
            class="inset-x-0 top-0 h-220 opacity-90 mask-[linear-gradient(to_bottom,#000_25%,rgb(0_0_0/.5)_55%,transparent)]"
            :bands="[{ left: -6, width: 30, opacity: 0.16 }, { left: 30, width: 20, opacity: 0.11 }, { left: 50, width: 34, opacity: 0.2 }, { left: 80, width: 30, opacity: 0.17 }]"
        />

        <section class="container-page flex flex-col items-center gap-6 pt-20 text-center max-md:pt-10">
            <RouterLink to="/icons/all" :class="['group inline-flex min-h-9 items-center gap-2 rounded-pill border border-border px-3.5 text-[0.8125rem] transition-colors hover:border-border-strong', focusClass]">
                {{ formatCount(icons.length) }} icons, free for every Vue project<ArrowRight class="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </RouterLink>
            <h1 class="text-[clamp(2.5rem,11vw,2.75rem)] leading-[1.06] font-semibold tracking-tighter text-balance md:text-[clamp(3.5rem,6vw,4.75rem)] md:tracking-[-0.05em]">
                Icons that fit right in.<br />
                <span class="text-foreground/80">Line, or</span> duotone.
            </h1>
            <p class="max-w-150 text-lg leading-[1.55] text-pretty text-foreground/80 max-md:text-[1.0625rem]">
                Drawn on one grid, so they sit evenly beside your text and controls. Every DunarcUI component uses them, and any Vue project can install them on their own.
            </p>
            <form role="search" class="mt-2 flex min-h-15 w-full max-w-105 items-center gap-3 rounded-[1.25rem] border border-border-strong/70 bg-card py-1.5 ps-5 pe-1.5 transition-colors focus-within:border-ring hover:border-border-strong max-sm:gap-2.5 max-sm:ps-4" @submit.prevent="search">
                <Search class="size-5 shrink-0 text-muted-foreground" />
                <input v-model="query" type="search" aria-label="Search icons" :placeholder="`Search ${formatCount(icons.length)} icons`" class="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden" />
                <button type="submit" :class="['flex min-h-12 items-center rounded-[0.9375rem] bg-primary px-5 text-[0.9375rem] font-medium text-primary-foreground max-sm:px-4', focusClass]">Search</button>
            </form>
            <div class="flex flex-wrap items-center justify-center gap-3">
                <CommandLine command="npm install @dunarc/icons" />
                <XButton as-child severity="secondary" scheme="outline" size="lg" class="max-md:hidden"><RouterLink to="/icons/all">Browse all icons<ArrowRight class="size-4" /></RouterLink></XButton>
            </div>
        </section>

        <IconsWall />

        <dl class="container-page flex flex-wrap justify-center gap-x-26 gap-y-10 pt-14 text-center max-md:grid max-md:grid-cols-2 max-md:gap-x-6">
            <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse gap-1">
                <dt class="text-[0.9375rem] text-muted-foreground">{{ stat.label }}</dt>
                <dd class="text-[3.25rem] leading-tight font-semibold tracking-tighter max-md:text-[2.5rem]">{{ stat.value }}</dd>
            </div>
        </dl>

        <section class="pt-30 max-md:pt-22">
            <HomeHeading title="One name, two styles" text="Every icon comes as a clean line, and with a soft fill behind its main shape. Same name, one prop apart." />
            <div class="container-page grid gap-5 md:grid-cols-2">
                <div v-for="duotone in [false, true]" :key="String(duotone)" class="flex flex-col gap-7 rounded-card border border-border bg-card p-9 max-md:p-6">
                    <div class="flex items-center justify-between gap-3">
                        <h3 class="text-lg font-semibold">{{ duotone ? 'Duotone' : 'Line' }}</h3>
                        <code class="font-mono text-[0.8125rem] text-muted-foreground">&lt;Wallet{{ duotone ? ' duotone' : '' }} /&gt;</code>
                    </div>
                    <div class="grid grid-cols-4 justify-items-center gap-7 max-md:gap-5">
                        <IconGlyph v-for="item in pair" :key="item.name" :icon="item" :duotone="duotone" class="size-10 max-md:size-8" />
                    </div>
                    <p class="text-sm text-muted-foreground">
                        {{ duotone ? 'The fill is the line colour at 20 percent, 25 in dark mode, so a green icon gets a green fill and every theme works.' : 'A 1.5 stroke with round ends and joins, the same weight as the text and borders around it.' }}
                    </p>
                </div>
            </div>
        </section>

        <section class="pt-30 max-md:pt-22">
            <HomeHeading title="Make them yours" text="Stroke, size and colour are props on every icon. One line in config.ts sets the stroke for every icon inside the components." />
            <div class="container-page">
                <div class="flex flex-wrap overflow-hidden rounded-card border border-border bg-card">
                    <div class="flex flex-[1_1_18rem] flex-col gap-6 border-border p-9 max-md:p-6 md:border-e">
                        <XSelectButton v-model="play.duotone" label="Style" :options="styles" />
                        <XSlider v-model="play.stroke" label="Stroke width" v-bind="strokeRange" />
                        <XSelectButton v-model="play.size" label="Size" :options="playSizes" />
                        <div class="flex flex-col gap-2"><span class="text-sm font-medium">Colour</span><IconSwatches v-model="play.color" :extra="[{ label: 'Green', value: '#2f9e5b' }]" /></div>
                    </div>
                    <div class="flex min-w-0 flex-[999_1_26rem] flex-col gap-5 bg-background p-9 max-md:p-6">
                        <div class="grid min-h-48 grid-cols-6 place-items-center gap-6 max-md:min-h-38 max-md:grid-cols-4 max-md:gap-4.5">
                            <IconGlyph
                                v-for="(item, index) in playIcons"
                                :key="item.name"
                                :icon="item"
                                :duotone="play.duotone"
                                :stroke="play.stroke"
                                :color="play.color"
                                :class="index >= 8 && 'max-md:hidden'"
                                :style="{ width: `${play.size}px`, height: `${play.size}px` }"
                            />
                        </div>
                        <XCode :code="playCode" lang="vue" :line-numbers="false" />
                    </div>
                </div>
            </div>
        </section>

        <section class="pt-30 max-md:pt-22">
            <HomeHeading title="Already in every component" text="Alerts, notifications, empty states and file tiles draw these icons. Turn on duotone once and the bigger icons in every component follow." />
            <div class="container-page flex flex-col gap-5">
                <!-- Pictures of the components with duotone on, so they stay out of the tab order. -->
                <div class="grid gap-5 md:grid-cols-3" inert>
                    <figure class="flex min-h-70 flex-col justify-between gap-4 rounded-card border border-border bg-card p-6 max-md:min-h-0">
                        <div class="flex flex-1 flex-col justify-center">
                            <div class="flex items-start gap-3 rounded-2xl border border-border bg-background p-4">
                                <IconGlyph :icon="icon('CircleCheck')" duotone class="size-5 shrink-0 text-success-ink" />
                                <div class="flex flex-col gap-0.5"><span class="text-sm font-medium">Payment received</span><span class="text-[0.8125rem] text-muted-foreground">₦125,000 from Ada Stores.</span></div>
                            </div>
                        </div>
                        <figcaption class="text-[0.8125rem] text-muted-foreground">Alert</figcaption>
                    </figure>
                    <figure class="flex min-h-70 flex-col justify-between gap-4 rounded-card border border-border bg-card p-6 max-md:min-h-0">
                        <div class="flex flex-1 flex-col justify-center rounded-2xl border border-border bg-background p-2">
                            <div v-for="item in notifications" :key="item.title" class="flex items-center gap-3 p-2.5">
                                <span class="flex size-9 items-center justify-center rounded-[0.625rem] bg-muted"><IconGlyph :icon="item.icon" duotone class="size-4.5" /></span>
                                <span class="flex flex-col"><span class="text-sm font-medium">{{ item.title }}</span><span class="text-xs text-muted-foreground">{{ item.time }}</span></span>
                            </div>
                        </div>
                        <figcaption class="text-[0.8125rem] text-muted-foreground">Notifications</figcaption>
                    </figure>
                    <figure class="flex min-h-70 flex-col justify-between gap-4 rounded-card border border-border bg-card p-6 max-md:min-h-0">
                        <div class="flex flex-1 flex-col items-center justify-center gap-2.5 rounded-2xl border border-border bg-background p-7 text-center">
                            <span class="flex size-14 items-center justify-center rounded-2xl bg-muted"><IconGlyph :icon="icon('Inbox')" duotone class="size-7" /></span>
                            <span class="font-medium">No invoices yet</span>
                            <span class="text-[0.8125rem] text-muted-foreground">Invoices you send show here.</span>
                        </div>
                        <figcaption class="text-[0.8125rem] text-muted-foreground">Empty state</figcaption>
                    </figure>
                </div>
                <div class="grid gap-5 md:grid-cols-2">
                    <div class="flex flex-col gap-3 rounded-card border border-border bg-card p-6">
                        <h3 class="font-medium">Duotone for the whole project</h3>
                        <XCode filename="config.ts" :code="`icons: { style: 'duotone', strokeWidth: 1.5 },`" :line-numbers="false" />
                    </div>
                    <div class="flex flex-col gap-3 rounded-card border border-border bg-card p-6">
                        <h3 class="font-medium">Prefer Lucide? One line swaps them</h3>
                        <XCode filename="config.ts" :code="`// After npx dunarc add icons-lucide\nicons: { set: lucide },`" :line-numbers="false" />
                    </div>
                </div>
            </div>
        </section>

        <section class="pt-30 max-md:pt-22">
            <HomeHeading title="Works where you work" text="One set of drawings, wherever you build or design." />
            <div class="container-page grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div v-for="place in places" :key="place.title" class="flex flex-col gap-3.5 rounded-card border border-border bg-card p-7">
                    <div class="flex items-center justify-between">
                        <span class="flex size-12 items-center justify-center rounded-[0.875rem] bg-muted"><IconGlyph :icon="place.icon" duotone class="size-6" /></span>
                        <XBadge v-if="place.soon" variant="outline">Coming soon</XBadge>
                    </div>
                    <h3 class="text-[1.0625rem] font-semibold">{{ place.title }}</h3>
                    <p class="text-sm text-muted-foreground">{{ place.text }}</p>
                </div>
            </div>
        </section>

        <section class="pt-30 max-md:pt-22">
            <HomeHeading title="Browse by category" text="From arrows and actions to AI, text editors, money and the farm." />
            <ul class="container-page grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
                <li v-for="group in groupCards" :key="group.slug" :class="{ 'max-md:hidden': !group.phone }">
                    <RouterLink :to="group.href" :class="['flex h-full flex-col gap-5.5 rounded-card border border-border bg-card p-6 transition-colors hover:border-border-strong max-md:gap-4 max-md:p-4.5', focusClass]">
                        <span class="flex gap-4.5 max-md:gap-3"><IconGlyph v-for="item in group.sample" :key="item.name" :icon="item" duotone class="size-7 max-md:size-5.5" /></span>
                        <span class="flex items-center justify-between gap-2"><span class="font-semibold max-md:text-sm">{{ group.label }}</span><span class="text-[0.8125rem] text-muted-foreground">{{ formatCount(group.count) }}</span></span>
                    </RouterLink>
                </li>
            </ul>
        </section>

        <section class="container-page pt-30 pb-28 max-md:pt-22 max-md:pb-16">
            <div class="relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-card border border-border bg-card px-10 py-18 text-center max-md:px-6 max-md:py-12">
                <SiteGlow class="inset-0 opacity-50" :bands="[{ left: -10, width: 40, opacity: 0.25 }, { left: 62, width: 40, opacity: 0.25 }]" />
                <h2 class="text-[clamp(2rem,4vw,2.75rem)] leading-[1.1] font-semibold tracking-[-0.04em]">Find the icon you need</h2>
                <p class="max-w-115 text-[1.0625rem] text-muted-foreground">Search all {{ formatCount(icons.length) }}, switch the style, then copy the import or the SVG.</p>
                <XButton as-child size="lg"><RouterLink to="/icons/all">Browse all {{ formatCount(icons.length) }} icons<ArrowRight class="size-4" /></RouterLink></XButton>
            </div>
        </section>
    </div>
</template>
