<script setup lang="ts">
import { BookOpen } from '@dunarc/icons';
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XButton } from '@/components/x/button';
import BrandLogo from '../site/BrandLogo.vue';
import type { Brand } from '../site/brandLogos';
import { usePageHead } from '../site/head';
import SiteGlow from '../site/SiteGlow.vue';
import { demoScreens, phoneSize } from './demo';
import { kitDocs } from './docs';
import KitDemo from './KitDemo.vue';
import KitDocs from './KitDocs.vue';
import KitFeature from './KitFeature.vue';
import KitGuides from './KitGuides.vue';
import KitPicture from './KitPicture.vue';
import { projectName, startPicks } from './saas';
import SaasDialog from './SaasDialog.vue';
import { saasGuides, type GuideId } from './saasGuides';

const open = ref(false);
const route = useRoute();
const router = useRouter();
const home = '/starter-kits/saas';
const readingDocs = computed(() => Boolean(route.meta.sheet));

/** An address of the docs is built without the page behind them, so search engines and AI tools only get the text it is about. */
const behind = ref(!readingDocs.value);

onMounted(() => (behind.value = true));

const picks = ref(startPicks());
const guide = ref<GuideId>('run');
const guides = computed(() => saasGuides(projectName(picks.value.name)));
const setup = useTemplateRef<HTMLElement>('setup');

const always = [
    { picture: 'security', title: 'Sign-in and security', text: 'Sign-up, email confirmation, two-factor codes, and a list of signed-in devices.' },
    { picture: 'boards', title: 'Projects', text: 'A sample record with a list, a board, comments, files and CSV import. Swap it for your own.' },
    { picture: 'figures', title: 'Overview and activity', text: 'Figures counted from real rows, and a history of what changed.' },
    { picture: 'settings', title: 'Settings', text: 'Profile, security, notifications, appearance and keyboard shortcuts, in one dialog.' },
    { picture: 'notifications', title: 'Notifications', text: 'By email and in the app. People choose which ones they get.' },
];
const dashboards = ['sidebar', 'floating'];
const layouts = ['split', 'centered', 'card', 'cover'];
const senders: { name: Brand; top: string }[] = [{ name: 'stripe', top: '24%' }, { name: 'paddle', top: '50%' }, { name: 'github', top: '76%' }];

type Fact = { title: string; text?: string; items?: { logo: Brand; label: string }[] };
const facts: Fact[] = [
    { title: 'Stack', items: [{ logo: 'laravel', label: 'Laravel 13' }, { logo: 'inertia', label: 'Inertia 3' }, { logo: 'vue', label: 'Vue 3' }, { logo: 'typescript', label: 'TypeScript' }, { logo: 'tailwind', label: 'Tailwind CSS 4' }] },
    { title: 'Tests and checks', text: 'Pest, PHPStan and Pint' },
    { title: 'Database', items: [{ logo: 'sqlite', label: 'SQLite to start' }] },
    { title: 'You need', items: [{ logo: 'php', label: 'PHP 8.3' }, { logo: 'composer', label: 'Composer' }, { logo: 'node', label: 'Node 20.19 or newer' }] },
    { title: 'Price', text: 'Free, under the MIT licence' },
];

/** Closes the dialog and goes to a guide, once the dialog has let go of the page. The docs close first, when they are open. */
const wanted = ref<GuideId>();

function follow(id: GuideId): void {
    wanted.value = id;
    open.value = false;
}

async function afterClose(event: Event): Promise<void> {
    if (!wanted.value) {
        return;
    }

    event.preventDefault();

    if (readingDocs.value) {
        await router.push(home);

        return;
    }

    guide.value = wanted.value;
    wanted.value = undefined;
    await nextTick();
    setup.value?.focus({ preventScroll: true });
    setup.value?.scrollIntoView();
}

const h2 = 'text-[2.125rem] leading-tight font-semibold tracking-[-0.035em] max-md:text-[1.75rem]';

usePageHead({
    title: 'SaaS app starter kit',
    description: 'A working Laravel and Vue app with sign-in, projects and settings. Add teams, Stripe or Paddle payments and an owner admin, then make it with one command.',
    path: home,
    trail: [{ title: 'Starter kits', href: '/starter-kits' }],
});
</script>

<template>
    <div>
        <SiteGlow
            v-if="behind"
            class="inset-x-0 top-0 h-190 opacity-90 mask-[linear-gradient(to_bottom,#000_25%,rgb(0_0_0/.5)_55%,transparent)]"
            :bands="[{ left: -6, width: 26, opacity: 0.15 }, { left: 32, width: 18, opacity: 0.1 }, { left: 62, width: 30, opacity: 0.2 }]"
        />
        <div v-if="behind" class="container-page pt-10 pb-32 max-md:pt-5">
            <XBreadcrumb :items="[{ title: 'Starter kits', href: '/starter-kits' }, { title: 'SaaS app' }]" />
            <div class="mt-7 grid items-start gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,1fr)_18.75rem]">
                <div class="flex min-w-0 flex-col gap-22">
                    <section class="flex flex-col gap-9">
                        <div>
                            <h1 class="text-[3.75rem] leading-[1.1] font-semibold tracking-[-0.045em] max-md:text-[2.625rem]">SaaS app</h1>
                            <p class="mt-4 max-w-160 text-lg leading-[1.55] text-muted-foreground max-md:text-[1.0625rem]">A working app with sign-in, projects, settings and a history of what changed. Add teams, payments and an owner admin if you need them.</p>
                            <div class="mt-5.5 flex flex-col gap-2.5 xl:hidden">
                                <XButton block @click="open = true">Use this kit</XButton>
                                <XButton as-child block severity="secondary"><RouterLink :to="`${home}/docs`"><BookOpen class="size-4" :stroke-width="1.5" />Documentation</RouterLink></XButton>
                            </div>
                        </div>
                        <KitDemo :screens="demoScreens" folder="saas" app="The SaaS app" />
                    </section>

                    <section class="flex flex-col gap-6">
                        <h2 id="always" :class="h2">In every app</h2>
                        <!-- Swiped sideways on phones. Focusable, so the arrow keys can scroll it. -->
                        <div role="group" aria-labelledby="always" tabindex="0" class="grid gap-4 md:grid-cols-3 max-md:flex max-md:snap-x max-md:overflow-x-auto max-md:pb-2.5 max-md:*:w-[82%] max-md:*:shrink-0 max-md:*:snap-start">
                            <KitFeature v-for="item in always" :key="item.title" :title="item.title" :text="item.text"><KitPicture :src="`saas/feature-${item.picture}`" /></KitFeature>
                            <KitFeature title="Every screen, finished" text="Phones, dark mode, empty pages and error pages are done too.">
                                <div class="absolute inset-0 flex justify-center gap-3.5 px-5 pt-4.5">
                                    <div class="w-[38%] self-start overflow-hidden rounded-t-xl border border-border"><KitPicture src="saas/projects-phone" shade="light" v-bind="phoneSize" /></div>
                                    <div class="mt-5.5 w-[38%] self-start overflow-hidden rounded-t-xl border border-border"><KitPicture src="saas/overview-phone" shade="dark" v-bind="phoneSize" /></div>
                                </div>
                            </KitFeature>
                        </div>
                    </section>

                    <section class="flex flex-col gap-6">
                        <h2 :class="h2">Yours to choose</h2>
                        <div class="grid gap-5 md:grid-cols-2">
                            <KitFeature title="Teams" text="Workspaces with members, roles and invites by email."><KitPicture src="saas/feature-teams" /></KitFeature>
                            <KitFeature title="Payments" text="Plans, add-ons and invoices, with Stripe or Paddle." :logos="['stripe', 'paddle']"><div class="w-[106%]"><KitPicture src="saas/feature-payments" /></div></KitFeature>
                            <KitFeature title="Owner admin" text="Your own area to see users, teams and payments, and to help people."><KitPicture src="saas/feature-owner-admin" /></KitFeature>
                            <KitFeature title="Social sign-in" text="Google and GitHub, next to email and password." :logos="['google', 'github']"><KitPicture src="saas/feature-social" /></KitFeature>
                            <KitFeature title="Webhooks" text="Take events from other services, and handle them on the queue.">
                                <div class="absolute inset-0" aria-hidden="true">
                                    <svg viewBox="0 0 480 300" class="absolute inset-0 size-full stroke-muted-foreground" fill="none" stroke-width="1.5" stroke-dasharray="4 5"><path d="M130 72C230 72 230 150 330 150M130 150H330M130 228C230 228 230 150 330 150" /></svg>
                                    <BrandLogo v-for="sender in senders" :key="sender.name" :name="sender.name" tile class="absolute left-[21%] size-13 -translate-1/2 max-md:size-11" :style="{ top: sender.top }" />
                                    <span class="absolute top-1/2 left-[76%] flex size-21 -translate-1/2 items-center justify-center rounded-[1.375rem] bg-foreground text-[2.125rem] font-semibold text-background max-md:size-17">H</span>
                                </div>
                            </KitFeature>
                            <KitFeature title="Four sign-in pages" text="Split, centered, card or full screen.">
                                <div class="absolute inset-0 grid grid-cols-2 content-center gap-3 p-4.5">
                                    <div v-for="layout in layouts" :key="layout" class="overflow-hidden rounded-md border border-border"><KitPicture :src="`saas/layout-${layout}`" /></div>
                                </div>
                            </KitFeature>
                            <KitFeature title="Two dashboards" text="A full-height side menu, or a floating one on a tinted page with its own overview." class="md:col-span-2 md:[&>div:first-child]:aspect-32/11">
                                <div class="absolute inset-0 grid grid-cols-2 content-center gap-3 p-4.5 md:gap-5 md:px-5.5">
                                    <div v-for="dashboard in dashboards" :key="dashboard" class="overflow-hidden rounded-md border border-border"><KitPicture :src="`saas/dashboard-${dashboard}`" /></div>
                                </div>
                            </KitFeature>
                        </div>
                    </section>

                    <section id="setup" ref="setup" tabindex="-1" aria-labelledby="setup-title" class="flex scroll-mt-8 flex-col gap-6 outline-none">
                        <h2 id="setup-title" :class="h2">Set it up</h2>
                        <KitGuides v-model="guide" :guides="guides" />
                    </section>
                </div>

                <aside aria-label="About this kit" class="rounded-card border border-border bg-card xl:sticky xl:top-8">
                    <div class="flex flex-col gap-2.5 border-b border-border p-5 max-xl:hidden">
                        <XButton block @click="open = true">Use this kit</XButton>
                        <XButton as-child block severity="secondary"><RouterLink :to="`${home}/docs`"><BookOpen class="size-4" :stroke-width="1.5" />Documentation</RouterLink></XButton>
                    </div>
                    <dl class="flex flex-col divide-y divide-border">
                        <div v-for="fact in facts" :key="fact.title" class="flex flex-col gap-1 px-5 py-3.5">
                            <dt class="text-[0.8125rem] text-muted-foreground">{{ fact.title }}</dt>
                            <dd class="text-sm font-medium">
                                {{ fact.text }}
                                <ul v-if="fact.items" class="mt-1 flex flex-col gap-2.5"><li v-for="item in fact.items" :key="item.label" class="flex items-center gap-2.5"><BrandLogo :name="item.logo" class="size-4.5" />{{ item.label }}</li></ul>
                            </dd>
                        </div>
                    </dl>
                </aside>
            </div>
        </div>
        <KitDocs title="SaaS app" :home="home" :groups="kitDocs.saas!" @use="open = true" @close-auto-focus="afterClose" />
        <SaasDialog v-model:open="open" v-model:picks="picks" @guide="follow" @close-auto-focus="afterClose" />
    </div>
</template>
