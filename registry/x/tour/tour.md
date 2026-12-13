# XTour, XTourHint

Walks people through a page one element at a time. The page dims, a cutout shows the element, and a card explains it. Put one XTour in your layout with its steps, then start it from anywhere:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { title: 'Welcome to Kola Books', text: 'A quick look around. It takes a minute.' },
    { target: '#new-invoice', title: 'Create an invoice', text: 'Start here when a customer owes you.' },
    { target: '#search', title: 'Find anything', text: 'Invoices, people and settings.', placement: 'bottom' },
];

const { start } = useXTour();
</script>

<template>
    <XTour id="welcome" :steps="steps" />
    <XButton @click="start('welcome')">Take the tour</XButton>
</template>
```

XTour sits once in the layout, so it stays while pages change. With the same tour in two layouts, only one of them shows it.

## Steps

A step points at its element with `target`: a selector, an element, or a function that returns one, such as `() => search.value` for a template ref. The card goes on the side with the most room, or on the side `placement` asks for when it fits.

```vue
<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const search = useTemplateRef<{ $el: HTMLElement }>('search');

const steps: XTourStep[] = [
    { target: '#books-new', title: 'Create an invoice', text: 'Start here when a customer owes you.' },
    { target: () => search.value?.$el, title: 'Find anything', text: 'Invoices, people and settings.', placement: 'bottom' },
    { target: '#books-export', title: 'Export', text: 'A spreadsheet of this month, for your accountant.' },
];

const { start } = useXTour();
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-4 rounded-card border border-border bg-card p-4">
        <div class="flex flex-wrap items-center gap-2">
            <XButton id="books-new" size="sm">New invoice</XButton>
            <XInput ref="search" placeholder="Search" aria-label="Search" class="min-w-0 flex-1" />
            <XButton id="books-export" size="sm" severity="secondary">Export</XButton>
        </div>
        <XButton severity="secondary" size="sm" class="self-start" @click="start('books')">Start this tour</XButton>
    </div>
    <XTour id="books" :steps="steps" />
</template>
```

The cutout keeps the element's own corners, with 8 pixels of room around it. A step can change that with `padding` and `radius`. If an element is not there yet, the tour waits up to 3 seconds for it, then skips the step and sends `missing`.

## Starting a tour

`useXTour()` works from any component, so the button and the tour can live far apart.

```ts
const tour = useXTour();

tour.start('welcome'); // from the first step
tour.start('welcome', 2); // from the third
tour.next();
tour.back();
tour.go(4);
tour.stop();
tour.active.value; // 'welcome' while it runs, otherwise null
tour.index.value; // the step it is on, from 0
```

`v-model:open` and `v-model:index` on XTour do the same from the template.

## A welcome step

A step without `target` shows in the middle of the screen, like a small dialog, with the whole page dimmed. It suits a first hello and a last goodbye.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { title: 'Welcome, Ngozi', text: 'Your shop is ready. Here are the two things most people do first.' },
    { target: '#shop-product', title: 'Add a product', text: 'A name, a price and a photo is enough to start selling.' },
    { title: 'You are all set', text: 'You can take this tour again from the help menu.' },
];

const { start } = useXTour();
</script>

<template>
    <XButton id="shop-product" @click="start('shop')">Add a product</XButton>
    <XTour id="shop" :steps="steps" />
</template>
```

## Pictures and video

A step can show a picture with `image`, or a short clip with `video` and `poster`. Clips play muted, on a loop and inline, with a button to pause them. With reduced motion, or with the motion setting at `none`, only the poster shows, with a play button.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    {
        title: 'Invoices, start to finish',
        text: 'A minute on the screens you will use most.',
        video: [
            { src: '/media/tour/glide.av1.mp4', type: 'video/mp4; codecs=av01.0.08M.08' },
            { src: '/media/tour/glide.mp4', type: 'video/mp4' },
        ],
        poster: '/media/tour/glide.jpg',
    },
    {
        title: 'Tips where you need them',
        text: 'Dots mark what is new. Press one to read about it.',
        image: { src: '/media/tour/hints.jpg', alt: 'An orders table with a tip open beside the Status filter' },
    },
];

const { start } = useXTour();
</script>

<template>
    <XButton @click="start('whats-new')">See what is new</XButton>
    <XTour id="whats-new" :steps="steps" />
</template>
```

List the AV1 file first: browsers that play it get a much smaller file, and the others take the MP4.

## Card width and blur

A card beside an element is 20rem wide, and a card in the middle of the screen, such as a welcome, is 30rem. `width` and `center-width` change them for the whole tour, in pixels or any CSS width, and `width` on a step changes that step alone. On phones the card always docks across the bottom. `blur` softens the dimmed page too, by 8 pixels, or by the number you give:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { title: 'Welcome to your stock room', text: 'Everything on your shelves, what is running low, and what to order next.', width: '36rem' },
    { target: '#stock-add', title: 'Add stock', text: 'Count what arrived, and the shelves update for everyone.' },
];

const { start } = useXTour();
</script>

<template>
    <XButton id="stock-add" @click="start('stock')">Add stock</XButton>
    <XTour id="stock" :steps="steps" :width="288" blur />
</template>
```

To size or blur every tour in your app, set them once in `config.ts`:

```ts
export const xConfig = defineXConfig({
    components: {
        tour: { width: '22rem', centerWidth: '32rem', blur: true },
    },
});
```

## Waiting for a click

Clicks on the highlighted element are blocked, so a stray click never leaves the page mid-tour. `interactive` lets people use the element during its step. `advanceOn: 'click'` also waits for that click before it moves on, and hides Next.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { target: '#team-invite', title: 'Invite your team', text: 'Click Invite to carry on.', advanceOn: 'click' },
    { target: '#team-roles', title: 'Roles', text: 'Choose what each person can see.' },
];

const { start } = useXTour();
</script>

<template>
    <div class="flex flex-wrap gap-2">
        <XButton id="team-invite">Invite</XButton>
        <XButton id="team-roles" severity="secondary">Roles</XButton>
        <XButton severity="secondary" @click="start('team')">Start this tour</XButton>
    </div>
    <XTour id="team" :steps="steps" />
</template>
```

A step can also open a menu first with `before`, and close it again with `after`. The tour waits for both, and the menu stays open while the card is showing.

```ts
const menuOpen = ref(false);

const steps: XTourStep[] = [
    {
        target: '.x-dropdown-menu',
        title: 'Share it',
        text: 'Send a link, or invite people by email.',
        before: async () => {
            menuOpen.value = true;
            await nextTick();
        },
        after: () => (menuOpen.value = false),
    },
];
```

## Across pages

A step with `page` lives on another address. When the tour reaches it, it calls `navigate`, then waits for the step's element on the new page. Give it your router:

```vue
<script setup lang="ts">
import { useRouter } from 'vue-router';
import { XTour, type XTourStep } from '@/components/x/tour';

const router = useRouter();

const steps: XTourStep[] = [
    { target: '#new-invoice', title: 'Create an invoice', text: 'Start here when a customer owes you.' },
    { target: '#month', page: '/reports', title: 'Reports', text: 'Your month at a glance.' },
];
</script>

<template>
    <XTour id="welcome" :steps="steps" :navigate="router.push" />
</template>
```

With Inertia, wrap a visit in a promise: `:navigate="(url) => new Promise((done) => router.visit(url, { onFinish: done }))"`. With Nuxt, pass `navigateTo`. Without `navigate`, the browser loads the page, and the tour carries on there: the step it is on is kept in `sessionStorage`, so plain links between server-rendered pages work too.

## Showing it once

`once` remembers in `localStorage` that the tour was finished, skipped or closed, so `start()` does nothing the next time. Press Start twice below: the second time nothing happens, until "Show it again" forgets it.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [{ target: '#once-inbox', title: 'Your inbox', text: 'New orders land here first.' }];
const { start, reset } = useXTour();

function again(): void {
    reset('inbox');
    start('inbox');
}
</script>

<template>
    <div class="flex flex-wrap gap-2">
        <XButton id="once-inbox" severity="secondary">Inbox</XButton>
        <XButton severity="secondary" @click="start('inbox')">Start</XButton>
        <XButton severity="secondary" @click="again">Show it again</XButton>
    </div>
    <XTour id="inbox" :steps="steps" once />
</template>
```

It suits a tour that starts by itself on someone's first visit, with `onMounted(() => start('inbox'))`. `useXTour().seen('inbox')` tells you whether it was seen.

## With Laravel

`once` remembers per browser. To remember per person, on every device, keep the tours each user has seen on the `users` table:

```php
// database/migrations/2026_12_13_000000_add_tours_seen_to_users.php
Schema::table('users', function (Blueprint $table) {
    $table->json('tours_seen')->nullable();
});

// app/Models/User.php
protected function casts(): array
{
    return ['tours_seen' => 'array'];
}

// app/Http/Controllers/TourController.php
class TourController extends Controller
{
    public function seen(Request $request, string $tour)
    {
        $user = $request->user();
        $user->update(['tours_seen' => array_values(array_unique([...($user->tours_seen ?? []), $tour]))]);

        return back();
    }
}

// routes/web.php
Route::post('/tours/{tour}/seen', [TourController::class, 'seen'])->middleware('auth');
```

Share the list through `HandleInertiaRequests`, as `'auth.user.tours_seen' => $request->user()?->tours_seen ?? []`, then start the tour when its id is missing and save it when it ends:

```vue
<script setup lang="ts">
import { router, usePage } from '@inertiajs/vue3';
import { onMounted } from 'vue';
import { useXTour, XTour } from '@/components/x/tour';
import { steps } from './steps';

const page = usePage<{ auth: { user: { tours_seen: string[] } } }>();
const { start } = useXTour();

const save = () => router.post('/tours/welcome/seen', {}, { preserveState: true, preserveScroll: true });

onMounted(() => {
    if (!page.props.auth.user.tours_seen.includes('welcome')) {
        start('welcome');
    }
});
</script>

<template>
    <XTour id="welcome" :steps="steps" @finish="save" @skip="save" @close="save" />
</template>
```

## Hints

XTourHint puts a small pulsing dot on a corner of an element. It is a button, and clicking it opens a tip with "Got it". Hints need no tour around them.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XTourHint } from '@/components/x/tour';

const orders = [
    { name: 'Amaka Obi', items: '3 items', total: '₦24,500', status: 'Paid' },
    { name: 'Tunde Bakare', items: '1 item', total: '₦8,200', status: 'Waiting' },
    { name: 'Zainab Musa', items: '5 items', total: '₦61,000', status: 'Paid' },
];
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3 rounded-card border border-border bg-card p-4 text-sm">
        <div class="flex flex-wrap items-center gap-2">
            <p class="me-auto text-base font-semibold">Orders</p>
            <XInput id="orders-search" size="sm" placeholder="Search" aria-label="Search orders" class="w-36" />
            <XButton id="orders-filters" size="sm" severity="secondary">Filters</XButton>
            <XButton id="orders-export" size="sm" severity="secondary">Export</XButton>
        </div>
        <div v-for="order in orders" :key="order.name" class="flex items-center gap-3 border-t border-border pt-3">
            <span class="flex-1 font-medium">{{ order.name }}</span>
            <span class="text-muted-foreground max-sm:hidden">{{ order.items }}</span>
            <span class="tabular-nums">{{ order.total }}</span>
        </div>
    </div>
    <XTourHint target="#orders-search" title="Search" text="Find an order by name or number." group="orders" />
    <XTourHint target="#orders-filters" title="Filters" text="Narrow the list by status or date." group="orders" />
    <XTourHint target="#orders-export" title="Export" text="A spreadsheet of the orders you see." group="orders" />
</template>
```

`position` picks the corner: `top-right` (the default), `top-left`, `bottom-right` or `bottom-left`. With `id` and `once`, "Got it" hides that hint for good on this browser. Hints with the same `group` can be shown or hidden together with `useXTour().hints('orders', false)`.

## Your own labels

Every word can be changed through `labels`, such as for another language. Pass only the words you change:

```vue
<XTour
    id="welcome"
    :steps="steps"
    :labels="{
        next: 'Suivant',
        back: 'Retour',
        skip: 'Passer',
        done: 'Terminé',
        close: 'Quitter la visite',
        progress: (step, total) => `${step} sur ${total}`,
        announce: (step, total, title) => `Étape ${step} sur ${total} : ${title}`,
    }"
/>
```

`xTourLabels` lists them all, and XTourHint takes `gotIt` and `hint` the same way.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `id` | Required. Names the tour for `useXTour().start(id)` | |
| `steps` | Required. The steps, in order | |
| `once` | Remembers that it was seen, so `start()` does nothing next time | `false` |
| `spotlight` | `dim` darkens the page round the element. `none` only draws a ring and leaves the page usable | `dim` |
| `progress` | `text` ("2 of 5"), `dots` or `bar` | `text` |
| `width` | Width of a card beside an element, in pixels or a CSS width | `20rem` |
| `center-width` | Width of a card in the middle of the screen, such as a welcome | `30rem` |
| `blur` | Blurs the dimmed page too. `true` is 8 pixels, or give the pixels | `false` |
| `navigate` | Goes to a step's `page`, such as `router.push` | a page load |
| `dismissible` | Esc and the close button end the tour | `true` |
| `timeout` | How long to wait for a step's element, in milliseconds | `3000` |
| `labels` | Your own words. See `xTourLabels` | |
| `v-model:open`, `v-model:index` | Start, stop or move the tour from the template | |

Each step is `{ title, text?, target?, placement?, image?, video?, poster?, page?, interactive?, advanceOn?, before?, after?, padding?, radius?, width?, id? }`.

XTourHint takes `target`, `title`, `text`, `position`, `id`, `once`, `group` and `labels`.

Set the defaults for every tour in `config.ts`, with `components: { tour: { spotlight: 'dim', progress: 'dots', width: '22rem', centerWidth: '32rem', blur: true } }`. Any prop you set on an XTour wins over them.

## Events and slots

| Name | Purpose |
| --- | --- |
| `start` event | The tour started |
| `step` event | A step showed. Gets its index and the step |
| `finish` event | Done was pressed on the last step |
| `skip` event | Skip was pressed. Gets the index it was on |
| `close` event | Esc, the close button or `stop()` ended it |
| `missing` event | A step's element never appeared, so the step was skipped |
| `step` slot | Your own content for every step, in place of the title and text. A picture or clip stays above it. Gets `{ step, index, total, next, back, stop }` |
| `step-<id>` slot | Your own content for the step with that `id` |

A slot replaces the picture, title and text. The buttons stay below it.

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const steps: XTourStep[] = [
    { target: '#plan-upgrade', title: 'Pro plan' },
    { id: 'thanks', title: 'Thank you' },
];

const { start } = useXTour();
</script>

<template>
    <XButton id="plan-upgrade" @click="start('plan')">Upgrade</XButton>
    <XTour id="plan" :steps="steps">
        <template #step="{ step }">
            <p class="text-[0.9375rem] font-semibold">{{ step.title }}</p>
            <ul class="mt-2 list-disc ps-5 text-muted-foreground">
                <li>Unlimited invoices</li>
                <li>Five team members</li>
            </ul>
        </template>
        <template #step-thanks>
            <p class="text-[0.9375rem] font-semibold">Thank you, Tunde</p>
            <p class="mt-1 text-muted-foreground">Your receipt is on its way to your email.</p>
        </template>
    </XTour>
</template>
```

## Keyboard

| Key | What it does |
| --- | --- |
| `→` | The next step |
| `←` | The step before |
| `Esc` | Ends the tour, unless `dismissible` is false |
| `Tab` | Moves between the card's buttons. On an interactive step it can also reach the page |

## Accessibility

The card is a dialog named by the step's title and described by its text, but it does not block the page. Focus moves into it on each step and goes back where it was when the tour ends. A polite live region reads "Step 2 of 5: Create an invoice" as each step opens. The dimmed layer is hidden from screen readers.

The cutout glides from one element to the next, and the card pops in, with the `motion` setting in `config.ts`. With reduced motion or `motion: 'none'` they jump, clips do not start by themselves, and hint dots stop pulsing.
