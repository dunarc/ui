<script setup lang="ts">
import { Bell, ChartBar, Code, Copy, Database, Download, Heart, Home, Inbox, Laptop, Pencil, Plus, Rocket, Server, Settings, Share, Sparkles, Star, Trash, Users, Wallet } from '@dunarc/icons';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { XAccordion } from '@/components/x/accordion';
import { XAssetGallery, type XAsset } from '@/components/x/asset-gallery';
import { XBeam } from '@/components/x/beam';
import { XBorderBeam } from '@/components/x/border-beam';
import { XButton } from '@/components/x/button';
import { XChatReasoning } from '@/components/x/chat-reasoning';
import { XCheckbox } from '@/components/x/checkbox';
import { XChip } from '@/components/x/chip';
import { XClickEffect } from '@/components/x/click-effect';
import { XCommandPalette, type XCommandItem } from '@/components/x/command';
import { useXConfetti } from '@/components/x/confetti';
import { XDialog } from '@/components/x/dialog';
import { XDrawer } from '@/components/x/drawer';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuSeparator, XDropdownMenuSub } from '@/components/x/dropdown-menu';
import { XGauge } from '@/components/x/gauge';
import { XGlare } from '@/components/x/glare';
import { XImageZoom } from '@/components/x/image-zoom';
import { XKpiTile } from '@/components/x/kpi-tile';
import { XEyeTracker } from '@/components/x/eye-tracker';
import { XMagnetic } from '@/components/x/magnetic';
import { XMoney } from '@/components/x/money';
import { XNumberField } from '@/components/x/number-field';
import { XNumberTicker } from '@/components/x/number-ticker';
import { XPopover } from '@/components/x/popover';
import { XProgress } from '@/components/x/progress';
import { XRadioGroup } from '@/components/x/radio-group';
import { XReveal } from '@/components/x/reveal';
import { XSelectButton } from '@/components/x/select-button';
import { XShimmerText } from '@/components/x/shimmer-text';
import { XShineBorder } from '@/components/x/shine-border';
import { XSidebarNav, type XNavGroup } from '@/components/x/sidebar';
import { XSwitch } from '@/components/x/switch';
import { XTabs } from '@/components/x/tabs';
import { XThemeToggle, type XThemeReveal } from '@/components/x/theme-toggle';
import { XTilt } from '@/components/x/tilt';
import { XTooltip } from '@/components/x/tooltip';
import { XTypingText } from '@/components/x/typing-text';
import type { XMotion } from '@/components/x/lib/define-config';
import { foodPhotos, homePhotos, placePhotos } from '../components/media';

/* The controls: the motion setting, as config.ts would set it, and a slower clock to study each move. */
const motion = ref<XMotion>('subtle');
const speed = ref(1);
const reducedByDevice = ref(false);

watch(motion, (value) => (document.documentElement.dataset.motion = value), { immediate: true });
watch(speed, (value) => document.documentElement.style.setProperty('--x-motion-scale', String(value)), { immediate: true });
onMounted(() => (reducedByDevice.value = matchMedia('(prefers-reduced-motion: reduce)').matches));

// Effects that read the timings once, as they start, are drawn again when a control changes.
const replay = ref(0);
const runKey = computed(() => `${motion.value}-${speed.value}-${replay.value}`);

const motions = [
    { value: 'none', label: 'None' },
    { value: 'subtle', label: 'Subtle' },
    { value: 'full', label: 'Full' },
];
const speeds = [
    { value: 1, label: '1×' },
    { value: 2, label: '½' },
];

/* Press */
const saving = ref(false);
const saved = ref(false);

function save(): void {
    saving.value = true;
    setTimeout(() => {
        saving.value = false;
        saved.value = true;
        setTimeout(() => (saved.value = false), 1600);
    }, 900);
}
const chips = ref(['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt']);

/* Highlight */
const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'invoices', label: 'Invoices', count: 12 },
    { value: 'customers', label: 'Customers' },
    { value: 'settings', label: 'Settings' },
];
const pillTab = ref('overview');
const underlineTab = ref('overview');
const ghostTab = ref('overview');
const period = ref('month');
const periods = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
];
const view = ref('grid');
const views = [
    { value: 'list', label: 'List', icon: Inbox, iconOnly: true },
    { value: 'grid', label: 'Grid', icon: ChartBar, iconOnly: true },
    { value: 'board', label: 'Board', icon: Database, iconOnly: true },
];
const paletteOpen = ref(false);
const commands: XCommandItem[] = [
    { value: 'new-invoice', label: 'New invoice', group: 'Create', icon: Plus },
    { value: 'new-customer', label: 'New customer', group: 'Create', icon: Users },
    { value: 'dashboard', label: 'Dashboard', group: 'Go to', icon: Home },
    { value: 'payments', label: 'Payments', group: 'Go to', icon: Wallet },
    { value: 'settings', label: 'Settings', group: 'Go to', icon: Settings },
    { value: 'notifications', label: 'Notifications', group: 'Go to', icon: Bell },
];
const route = useRoute();
const nav: XNavGroup[] = [
    {
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: Home },
            { label: 'Inbox', href: '/inbox', icon: Inbox, badge: 4 },
            { label: 'Customers', href: '/customers', icon: Users },
        ],
    },
    {
        label: 'Money',
        items: [
            { label: 'Payments', href: '/payments', icon: Wallet },
            { label: 'Reports', href: '/reports', icon: ChartBar },
            { label: 'Settings', href: '/settings', icon: Settings },
        ],
    },
];

/* Theme reveal */
const reveal = ref<XThemeReveal>('circle');
const reveals = [
    { value: 'circle', label: 'Circle' },
    { value: 'slide', label: 'Slide' },
    { value: 'fade', label: 'Fade' },
    { value: 'none', label: 'None' },
];

/* Numbers */
const revenue = ref(1_284_550);
const orders = ref(842);
const uptime = ref(72);
const quantity = ref<number | null>(12);
const progress = ref(35);

function shuffleNumbers(): void {
    revenue.value = Math.round(revenue.value * (0.8 + Math.random() * 0.5));
    orders.value = Math.round(orders.value * (0.7 + Math.random() * 0.7));
    uptime.value = Math.round(20 + Math.random() * 80);
    progress.value = Math.round(5 + Math.random() * 95);
}

const ordersText = computed(() => new Intl.NumberFormat('en').format(orders.value));

/* Image zoom */
const photos = [placePhotos.lagosIsland, homePhotos.livingRoom, foodPhotos.fruitMarket, placePhotos.train];
const assets = ref<XAsset[]>([
    { id: 1, name: 'Lagos Island.webp', url: photos[0]!, size: '206 KB' },
    { id: 2, name: 'Living room.webp', url: photos[1]!, size: '148 KB' },
    { id: 3, name: 'Fruit market.webp', url: photos[2]!, size: '288 KB' },
    { id: 4, name: 'Train.webp', url: photos[3]!, size: '171 KB' },
]);

/* Shimmer */
const thinking = ref(true);

/* Small moments */
const agree = ref(true);
const notify = ref(false);
const plan = ref('team');
const accordion = ref('shipping');

/* Overlays */
const dialogOpen = ref(false);
const drawerOpen = ref(false);

/* Effects */
const { fire, fireFrom } = useXConfetti();
const diagram = ref<HTMLElement>();
const laptop = ref<HTMLElement>();
const server = ref<HTMLElement>();
const database = ref<HTMLElement>();
const cloud = ref<HTMLElement>();
const clickVariant = ref<'ring' | 'burst'>('ring');
const cards = [
    { title: 'Invoices', text: 'Send, track and get paid.', icon: Wallet },
    { title: 'Customers', text: 'Everyone you sell to.', icon: Users },
    { title: 'Reports', text: 'See how the month went.', icon: ChartBar },
];
</script>

<template>
    <div class="min-h-dvh bg-background text-foreground">
        <header class="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
            <div class="mx-auto flex max-w-6xl flex-wrap items-end gap-x-6 gap-y-3 px-4 py-3 md:px-8">
                <div class="mr-auto">
                    <h1 class="text-lg font-semibold">Motion</h1>
                    <p class="text-xs text-muted-foreground">Local preview, not part of the site. Try each level, then slow it down.</p>
                </div>
                <div class="flex flex-wrap items-end gap-4">
                    <div class="w-fit"><XSelectButton v-model="motion" :options="motions" label="Motion" size="sm" /></div>
                    <div class="w-fit"><XSelectButton v-model="speed" :options="speeds" label="Slow motion" size="sm" /></div>
                    <XThemeToggle variant="button" :reveal="reveal" />
                </div>
            </div>
            <p v-if="reducedByDevice" role="alert" class="bg-warning px-4 py-2 text-center text-sm text-warning-foreground">
                This device asks for reduced motion, so every level shows as None. Turn reduced motion off in the system settings to judge the feel.
            </p>
        </header>

        <main class="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-2 md:px-8">
            <!-- Press -->
            <section class="motion-card md:col-span-2">
                <h2>Press</h2>
                <p>Press and hold, then let go: down quickly, back with a spring. Links do not move.</p>
                <div class="flex flex-wrap items-center gap-3">
                    <XButton>Primary</XButton>
                    <XButton severity="secondary">Secondary</XButton>
                    <XButton severity="danger" scheme="outline">Delete</XButton>
                    <XButton severity="neutral" scheme="ghost">Ghost</XButton>
                    <XButton scheme="link">Link</XButton>
                    <XButton icon severity="secondary" aria-label="Copy"><Copy class="size-4" /></XButton>
                    <XButton icon severity="secondary" aria-label="Share"><Share class="size-4" /></XButton>
                    <XButton shape="pill" :loading="saving" :success="saved" @click="save">Save</XButton>
                </div>
                <div class="flex flex-wrap gap-2">
                    <XChip v-for="city in chips" :key="city" :label="city" removable @remove="chips = chips.filter((name) => name !== city)" />
                    <XButton v-if="chips.length < 5" size="xs" severity="neutral" scheme="ghost" @click="chips = ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt']">Bring them back</XButton>
                </div>
            </section>

            <!-- Highlight -->
            <section class="motion-card md:col-span-2">
                <h2>Highlight</h2>
                <p>The background glides to the chosen tab or option. In menus and the command palette it follows the pointer and the arrow keys.</p>
                <div class="grid gap-6 lg:grid-cols-2">
                    <div class="flex flex-col gap-5">
                        <XTabs v-model="pillTab" :items="tabs" label="Pill tabs" />
                        <XTabs v-model="underlineTab" :items="tabs" label="Underline tabs" variant="underline" />
                        <XTabs v-model="ghostTab" :items="tabs" label="Ghost tabs" variant="ghost" />
                        <div class="flex flex-wrap items-end gap-4">
                            <XSelectButton v-model="period" :options="periods" label="Period" />
                            <XSelectButton v-model="view" :options="views" label="View" />
                            <XThemeToggle :reveal="reveal" />
                        </div>
                        <div class="flex flex-wrap gap-3">
                            <XDropdownMenu align="start">
                                <template #trigger><XButton severity="secondary">Open a menu</XButton></template>
                                <XDropdownMenuItem :icon="Pencil">Rename</XDropdownMenuItem>
                                <XDropdownMenuItem :icon="Copy">Duplicate</XDropdownMenuItem>
                                <XDropdownMenuItem :icon="Download">Download</XDropdownMenuItem>
                                <XDropdownMenuSub label="Share" :icon="Share">
                                    <XDropdownMenuItem>Copy link</XDropdownMenuItem>
                                    <XDropdownMenuItem>Email</XDropdownMenuItem>
                                    <XDropdownMenuItem>Message</XDropdownMenuItem>
                                </XDropdownMenuSub>
                                <XDropdownMenuSeparator />
                                <XDropdownMenuItem :icon="Trash" danger>Delete</XDropdownMenuItem>
                            </XDropdownMenu>
                            <XButton severity="secondary" @click="paletteOpen = true">Open the command palette</XButton>
                            <XCommandPalette v-model:open="paletteOpen" :items="commands" :shortcut="false" />
                        </div>
                    </div>
                    <div class="rounded-card border border-border p-3">
                        <p class="mb-2 px-3 text-xs text-muted-foreground">Sidebar: choose a page.</p>
                        <XSidebarNav :groups="nav" :current="route.path === '/' ? '/dashboard' : route.path" label="Example menu" />
                    </div>
                </div>
            </section>

            <!-- Theme reveal -->
            <section class="motion-card">
                <h2>Theme reveal</h2>
                <p>The new colours spread from the button in a circle, or slide in from the left. The single button's sun and moon swap with a turn.</p>
                <div class="flex flex-wrap items-center gap-4">
                    <XThemeToggle variant="button" :reveal="reveal" />
                    <XThemeToggle :reveal="reveal" />
                </div>
                <XSelectButton v-model="reveal" :options="reveals" label="Reveal" size="sm" />
            </section>

            <!-- Shimmer -->
            <section class="motion-card">
                <h2>Shimmer text</h2>
                <p>A glint runs across while the AI works. It stops with motion off.</p>
                <XChatReasoning :streaming="thinking" :duration="thinking ? undefined : 4" text="The customer asked for a refund on order 1042. The order shipped on Monday, so it is inside the 30-day window." />
                <p class="text-sm"><XShimmerText :active="thinking">Writing a reply…</XShimmerText></p>
                <XSwitch v-model="thinking" label="Working" />
            </section>

            <!-- Numbers -->
            <section class="motion-card md:col-span-2">
                <h2>Number ticker</h2>
                <p>Digits roll to their new value. Commas and symbols stay put. The number field rolls when the + and − buttons are used.</p>
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <XKpiTile label="Revenue" :icon="Wallet">
                        <template #value><XMoney :value="revenue" currency="NGN" /></template>
                    </XKpiTile>
                    <XKpiTile label="Orders" :value="ordersText" :icon="Inbox" :trend="{ direction: 'up', label: '8% from last week' }" />
                    <div class="flex items-center justify-center rounded-card border border-card-border p-4"><XGauge :value="uptime" label="Server load" /></div>
                    <div class="flex flex-col justify-center gap-4 rounded-card border border-card-border p-4">
                        <XNumberField v-model="quantity" label="Quantity" :min="0" />
                        <XProgress :value="progress" label="Upload" />
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    <XButton @click="shuffleNumbers">New numbers</XButton>
                    <span class="text-sm text-muted-foreground">Plain ticker: <XNumberTicker :value="orders * 1.5" :format="{ maximumFractionDigits: 1 }" class="font-medium text-foreground" /></span>
                </div>
            </section>

            <!-- Image zoom -->
            <section class="motion-card md:col-span-2">
                <h2>Image zoom</h2>
                <p>Move the pointer over a picture: it zooms in where the pointer is. The gallery is quiet; the zoom on its own goes further, on hover or on click.</p>
                <XAssetGallery :items="assets" size="sm" zoom />
                <div class="grid gap-4 sm:grid-cols-2">
                    <XImageZoom :src="photos[0]" alt="Lagos Island from the air" class="aspect-video rounded-card" />
                    <XImageZoom :src="photos[2]" alt="Fruit and vegetables at a market" trigger="click" :zoom="2.5" class="aspect-video rounded-card" />
                </div>
            </section>

            <!-- Small moments -->
            <section class="motion-card">
                <h2>Small moments</h2>
                <p>The tick draws itself, the switch springs, the dot grows in, the chevron turns with the panel.</p>
                <div class="flex flex-col gap-4">
                    <XCheckbox v-model="agree" label="Email me the invoice" />
                    <XSwitch v-model="notify" label="Notify the customer" />
                    <XRadioGroup
                        v-model="plan"
                        label="Plan"
                        inline
                        :options="[
                            { value: 'solo', label: 'Solo' },
                            { value: 'team', label: 'Team' },
                            { value: 'company', label: 'Company' },
                        ]"
                    />
                    <XAccordion
                        v-model="accordion"
                        :items="[
                            { value: 'shipping', title: 'When does it ship?', content: 'Orders placed before 2pm leave the same day.' },
                            { value: 'returns', title: 'Can I return it?', content: 'Yes, within 30 days, in its box.' },
                        ]"
                    />
                </div>
            </section>

            <!-- Overlays -->
            <section class="motion-card">
                <h2>Overlays</h2>
                <p>Panels open on the motion timings. With Full, the dialog opens with a spring. With None, they only fade.</p>
                <div class="flex flex-wrap gap-3">
                    <XDialog v-model:open="dialogOpen" title="Send invoice" description="Invoice 1042 goes to Acme Ltd.">
                        <template #trigger><XButton severity="secondary">Dialog</XButton></template>
                        <p class="text-sm text-muted-foreground">They get a link to pay online.</p>
                        <template #footer>
                            <XButton severity="secondary" @click="dialogOpen = false">Cancel</XButton>
                            <XButton @click="dialogOpen = false">Send</XButton>
                        </template>
                    </XDialog>
                    <XButton severity="secondary" @click="drawerOpen = true">Drawer</XButton>
                    <XDrawer v-model:open="drawerOpen" title="Customer">
                        <p class="text-sm text-muted-foreground">Acme Ltd, hello@acme.com</p>
                    </XDrawer>
                    <XPopover label="Rename">
                        <template #trigger><XButton severity="secondary">Popover</XButton></template>
                        <p class="text-sm">Popovers grow from their button.</p>
                    </XPopover>
                    <XTooltip text="Tooltips nudge in from their side">
                        <XButton severity="secondary">Tooltip</XButton>
                    </XTooltip>
                </div>
            </section>

            <!-- Effects -->
            <h2 class="text-2xl font-semibold md:col-span-2">Effects</h2>
            <p class="-mt-4 text-sm text-muted-foreground md:col-span-2">Opt-in components. Each one stops under None and reduced motion.</p>

            <section class="motion-card">
                <h2>Shine border, border beam, glare</h2>
                <p>A light runs round the first border, a beam travels the second. Hover the third.</p>
                <div class="grid gap-4 sm:grid-cols-3">
                    <XShineBorder class="bg-card p-4">
                        <Sparkles class="mb-2 size-5" />
                        <p class="text-sm font-medium">Pro plan</p>
                        <p class="text-xs text-muted-foreground">Shine border</p>
                    </XShineBorder>
                    <XBorderBeam class="border border-border bg-card p-4">
                        <Rocket class="mb-2 size-5" />
                        <p class="text-sm font-medium">Deploying</p>
                        <p class="text-xs text-muted-foreground">Border beam</p>
                    </XBorderBeam>
                    <XGlare class="border border-transparent bg-primary p-4 text-primary-foreground">
                        <Star class="mb-2 size-5" />
                        <p class="text-sm font-medium">Upgrade</p>
                        <p class="text-xs opacity-80">Glare</p>
                    </XGlare>
                </div>
            </section>

            <section class="motion-card">
                <h2>Beam</h2>
                <p>Light travels the lines between elements.</p>
                <div ref="diagram" class="relative flex items-center justify-between rounded-card border border-border px-6 py-10">
                    <span ref="laptop" class="relative z-1 flex size-12 items-center justify-center rounded-full border border-border bg-card"><Laptop class="size-5" /></span>
                    <span class="flex flex-col gap-8">
                        <span ref="server" class="relative z-1 flex size-12 items-center justify-center rounded-full border border-border bg-card"><Server class="size-5" /></span>
                        <span ref="cloud" class="relative z-1 flex size-12 items-center justify-center rounded-full border border-border bg-card"><Code class="size-5" /></span>
                    </span>
                    <span ref="database" class="relative z-1 flex size-12 items-center justify-center rounded-full border border-border bg-card"><Database class="size-5" /></span>
                    <XBeam :container="diagram" :from="laptop" :to="server" :curvature="20" />
                    <XBeam :container="diagram" :from="laptop" :to="cloud" :curvature="-20" :delay="0.6" />
                    <XBeam :container="diagram" :from="server" :to="database" :curvature="20" :delay="1.2" />
                    <XBeam :container="diagram" :from="cloud" :to="database" :curvature="-20" :delay="1.8" reverse />
                </div>
            </section>

            <section class="motion-card">
                <h2>Tilt and magnetic</h2>
                <p>The card leans toward the pointer. The buttons are pulled toward a pointer that comes near.</p>
                <div class="flex flex-wrap items-center gap-8">
                    <XTilt class="w-56 rounded-card border border-border bg-card p-5">
                        <Wallet class="mb-3 size-6" />
                        <p class="font-medium">Business card</p>
                        <p class="text-sm text-muted-foreground">Lean me.</p>
                    </XTilt>
                    <div class="flex gap-4">
                        <XMagnetic><XButton icon severity="secondary" aria-label="Like"><Heart class="size-4" /></XButton></XMagnetic>
                        <XMagnetic :strength="0.45"><XButton shape="pill">Get started</XButton></XMagnetic>
                    </div>
                </div>
            </section>

            <section class="motion-card">
                <h2>Eye tracker</h2>
                <p>The eyes follow the pointer. On a sign-in page they shut for the password.</p>
                <div class="flex flex-wrap items-end gap-5">
                    <XEyeTracker class="w-20" />
                    <XEyeTracker shape="flower" color="#f2b53a" eye-color="#0d0d0d" class="w-20" />
                    <XEyeTracker shape="arch" color="#2f6fd6" eye-color="#fff" class="w-20" />
                </div>
            </section>

            <section class="motion-card">
                <h2>Click effect and confetti</h2>
                <p>Click anywhere in the box. Confetti uses the chart colours.</p>
                <XClickEffect :variant="clickVariant" class="flex h-28 items-center justify-center rounded-card border border-dashed border-border-strong text-sm text-muted-foreground select-none">
                    Click here
                </XClickEffect>
                <div class="flex flex-wrap items-center gap-3">
                    <XSelectButton v-model="clickVariant" :options="[{ value: 'ring', label: 'Ring' }, { value: 'burst', label: 'Burst' }]" label="Click effect" size="sm" />
                    <XButton @click="fireFrom($event.currentTarget as Element)">Paid!</XButton>
                    <XButton severity="secondary" @click="fire()">Whole screen</XButton>
                </div>
            </section>

            <section class="motion-card md:col-span-2">
                <div class="flex items-center justify-between gap-3">
                    <h2>Reveal and typing text</h2>
                    <XButton size="sm" severity="secondary" @click="replay++">Play again</XButton>
                </div>
                <p>Cards come in as they scroll into view, one after another. The heading types itself out.</p>
                <p :key="`typing-${runKey}`" class="text-xl font-semibold">
                    <XTypingText :text="['Send invoices in seconds.', 'Get paid on time.', 'Know where the money is.']" loop />
                </p>
                <div :key="`reveal-${runKey}`" class="grid gap-4 sm:grid-cols-3">
                    <XReveal v-for="(card, index) in cards" :key="card.title" :delay="index * 0.12" class="rounded-card border border-border bg-card p-5">
                        <component :is="card.icon" class="mb-3 size-5" />
                        <p class="font-medium">{{ card.title }}</p>
                        <p class="text-sm text-muted-foreground">{{ card.text }}</p>
                    </XReveal>
                </div>
            </section>
        </main>
    </div>
</template>

<style>
.motion-card {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
    padding: 1.25rem;
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) * 1.5);
    background: var(--card);
}

.motion-card > h2,
.motion-card h2 {
    font-weight: 600;
}

.motion-card > p:first-of-type {
    margin-top: -0.75rem;
    font-size: 0.875rem;
    color: var(--muted-foreground);
}
</style>
