<script setup lang="ts">
import { ArrowRight, Search } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { components } from '../site/catalog';
import CommandLine from '../site/CommandLine.vue';
import { usePageHead } from '../site/head';
import { lazyPart } from '../site/lazy';
import { GITHUB, SITE } from '../site/links';
import { searching } from '../site/search';
import SiteGlow from '../site/SiteGlow.vue';
import HomeBento from './HomeBento.vue';
import HomeHeading from './HomeHeading.vue';
import HomeStart from './HomeStart.vue';
import HomeWall from './HomeWall.vue';

// Far down the page, so they wake up when the visitor gets there.
const HomeBoard = lazyPart('states', () => import('./HomeBoard.vue'));
const HomeDevelopers = lazyPart('developers', () => import('./HomeDevelopers.vue'));
const HomeJobs = lazyPart('jobs', () => import('./HomeJobs.vue'));

const words = ['dashboard', 'client portal', 'online shop', 'booking app', 'admin panel'];
const stats = [
    { value: String(components.length), label: 'components, ready to use' },
    { value: '1 file', label: 'to change the whole brand' },
    { value: '100%', label: 'free, also for client work' },
];
const questions = [
    { question: 'Is it free?', answer: 'Yes. It has the MIT licence, so you can use it in personal, company and client projects.' },
    { question: 'Do I need Laravel?', answer: 'No. It works in any Vue 3 project with Tailwind 4, including Vite, Nuxt and Astro. In Laravel projects it also adds the matching PHP files.' },
    { question: 'Can I change a component?', answer: 'Yes. The code is copied into your project, and updates keep your edits.' },
    { question: 'Which AI tools does it work with?', answer: 'All the common ones, such as Claude Code, Codex, Cursor, GitHub Copilot and Gemini CLI. They all use the same skill, which is added to your project when you set it up. There is also an MCP server, so they can search the components and read their guides.' },
];

const title = 'DunarcUI: Vue components you own';
const description = `${components.length} free Vue and Laravel components. Add only what a project needs, set the brand in one file, and let your AI tool build the pages.`;

usePageHead({
    title,
    description,
    path: '/',
    schema: [
        { '@type': 'WebSite', name: 'DunarcUI', alternateName: 'Dunarc UI', url: SITE, publisher: { '@type': 'Organization', name: 'Dunarc Global Limited' } },
        { '@type': 'SoftwareSourceCode', name: 'DunarcUI', description, codeRepository: GITHUB, programmingLanguage: ['Vue', 'TypeScript', 'PHP'], license: 'https://opensource.org/license/mit' },
        { '@type': 'FAQPage', mainEntity: questions.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) },
    ],
});
</script>

<template>
    <div>
        <!-- Starts at the top of the window, behind the header. -->
        <SiteGlow
            class="inset-x-0 top-0 h-260 opacity-90 mask-[linear-gradient(to_bottom,#000_25%,rgb(0_0_0/.55)_55%,rgb(0_0_0/.18)_78%,transparent)]"
            :bands="[{ left: -6, width: 30, opacity: 0.16 }, { left: 30, width: 20, opacity: 0.11 }, { left: 50, width: 34, opacity: 0.2 }, { left: 80, width: 30, opacity: 0.17 }]"
        />

        <section class="container-page flex flex-col items-center gap-6 pt-22 text-center">
            <RouterLink to="/components" :class="['group inline-flex min-h-9 items-center gap-2 rounded-pill border border-border px-3.5 text-[0.8125rem] transition-colors hover:border-border-strong', focusClass]">
                {{ components.length }} components for Vue and Laravel<ArrowRight class="size-3.5 transition-transform group-hover:translate-x-0.5" :stroke-width="1.5" aria-hidden="true" />
            </RouterLink>
            <h1 class="text-[clamp(2.5rem,11.3vw,2.75rem)] leading-[1.06] font-semibold tracking-tighter md:text-[clamp(3.5rem,6.6vw,5rem)] md:tracking-[-0.05em]">
                Vue components you own.{{ ' ' }}<br />
                <span class="text-foreground/80">For your next</span>{{ ' ' }}
                <span class="sr-only">{{ words[0] }}.</span>
                <span class="inline-block h-[1.06em] overflow-hidden align-bottom max-md:w-full md:text-start" aria-hidden="true">
                    <!-- Drawn by CSS, so search engines read one clean heading. -->
                    <span class="flex animate-roll flex-col"><span v-for="word in words" :key="word" :data-word="`${word}.`" class="h-[1.06em] whitespace-nowrap before:content-[attr(data-word)]" /></span>
                </span>
            </h1>
            <p class="max-w-150 text-lg leading-[1.55] text-pretty text-foreground/80">Add only what a project needs. Set the brand in one file. Let your AI tool build the pages, with code that stays in your project.</p>
            <button type="button" :class="['mt-2 flex min-h-15 w-full max-w-105 items-center gap-3 rounded-[1.25rem] border border-border-strong/70 bg-card py-1.5 ps-5 pe-1.5 text-muted-foreground transition-colors hover:border-border-strong max-sm:gap-2.5 max-sm:ps-4 max-sm:text-[0.9375rem]', focusClass]" @click="searching = true">
                <Search class="size-5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                <span class="min-w-0 flex-1 truncate text-start">Search {{ components.length }} components</span>
                <span class="flex min-h-12 items-center rounded-[0.9375rem] bg-primary px-5 text-[0.9375rem] font-medium text-primary-foreground max-sm:px-4 max-[22.25rem]:hidden" aria-hidden="true">Search</span>
            </button>
            <CommandLine command="npx dunarc init" />
        </section>

        <HomeWall />

        <dl class="container-page flex flex-wrap justify-center gap-x-27 gap-y-10 pt-18 pb-26 text-center max-sm:flex-col">
            <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse gap-1">
                <dt class="text-[0.9375rem] text-muted-foreground">{{ stat.label }}</dt>
                <dd class="text-[3.25rem] leading-tight font-semibold tracking-tighter">{{ stat.value }}</dd>
            </div>
        </dl>

        <HomeBento />

        <section id="states" class="pt-32">
            <HomeHeading title="Every state, already designed" text="Hover, focus, loading, empty, error and disabled. In light and dark." />
            <HomeBoard />
            <div class="relative -mt-6.5 text-center"><XButton as-child size="lg"><RouterLink to="/components">Browse all components</RouterLink></XButton></div>
        </section>

        <section id="jobs" class="container-page pt-32">
            <HomeHeading title="Browse by what you are building" text="Start from the job, not the component name." />
            <HomeJobs />
        </section>

        <section id="developers" class="container-page pt-32">
            <HomeHeading title="Fits the way you work" text="Your framework, your editor, and nothing extra on the page." />
            <HomeDevelopers />
        </section>

        <section class="container-page pt-32">
            <HomeHeading title="Questions" text="Short answers before you start." />
            <div class="mx-auto grid max-w-270 gap-x-14 gap-y-9 md:grid-cols-2">
                <div v-for="item in questions" :key="item.question">
                    <h3 class="mb-2 text-lg font-semibold">{{ item.question }}</h3>
                    <p class="leading-relaxed text-muted-foreground">{{ item.answer }}</p>
                </div>
            </div>
        </section>

        <HomeStart />
    </div>
</template>
