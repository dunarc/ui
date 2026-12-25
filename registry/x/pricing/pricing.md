# XPlanCards, XPlanPeriod, XPlanCompare

Plan cards with a Monthly and Yearly switch, and a table that compares the plans. On a billing page, give the cards the customer's current plan: it is outlined, and each button says what it does, such as "Upgrade to Business", "Move to Starter" or "Switch to monthly".

```vue
<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XPlanCards, XPlanCompare, XPlanPeriod, type XBillingPeriod, type XPlan, type XPlanCompareGroup, type XPlanCurrent } from '@/components/x/pricing';

const props = defineProps<{ plans: XPlan[]; compare: XPlanCompareGroup[]; current: XPlanCurrent; seats: number }>();

const period = ref<XBillingPeriod>(props.current.period);
const busy = ref<string | null>(null);

function choose(plan: XPlan, period: XBillingPeriod): void {
    router.post('/billing/checkout', { plan: plan.id, period, seats: props.seats }, {
        onStart: () => (busy.value = plan.id),
        onFinish: () => (busy.value = null),
    });
}
</script>

<template>
    <XPlanPeriod v-model="period" :plans="plans" />
    <XPlanCards :plans="plans" :period="period" :current="current" :seats="seats" :busy="busy" @choose="choose" />
    <XPlanCompare :plans="plans" :groups="compare" :highlight="current.plan" />
</template>
```

Prices are what one payment costs, in minor units such as cents or kobo, as your payment provider stores them: `{ month: 2900, year: 28800 }` is $29 a month, or $288 a year. Cards show the yearly price spread over twelve months, $24, with the year's total under it and the monthly cost crossed out. Whole amounts drop their ".00".

## XPlanCards

| Prop | Purpose | Default |
| --- | --- | --- |
| `plans` | The plans, cheapest first. Upgrade and Move go by this order | |
| `period` | `month` or `year`: which prices to show | `year` |
| `current` | The customer's plan, `{ plan, period }`. Leave it out on a public pricing page | |
| `seats` | Works out totals, such as "$2,880 a year for 10 seats", on plans priced per seat | |
| `currency` | Three letters, such as `NGN` | The region's currency |
| `busy` | The id of the plan being changed to: its button shows a spinner | |
| `labels` | Changes some or all of the words. `{plan}`, `{total}` and `{seats}` are filled in | |

Pressing a button emits `choose` with the plan and the period. A plan with an `href` has a link instead. Set `currency` and `labels` for every set of cards with `pricing` in `config.ts`.

## Plans

| Field | Purpose |
| --- | --- |
| `id`, `name` | Tell plans apart, and name them |
| `description` | A sentence on who the plan is for |
| `price` | `{ month, year }` in minor units. Leave out a period the plan does not have |
| `priceText` | Shown in place of a price, such as "Custom" |
| `perSeat` | The price is for each seat |
| `summary` | Replaces the line under the price, such as "Up to 3 members and 5 projects" |
| `badge`, `featured` | A label beside the name, such as "Most popular", and the filled button |
| `featuresTitle`, `features` | The list at the bottom. A feature written as `{ text, included: false }` shows with a dash |
| `action`, `href` | The button's own text, and a link for it. On the current plan, an action turns its button on, such as "Change to 10 seats" |
| `unavailable` | Turns the button off and says why, such as "Remove 5 members first" |

The names, prices, buttons and lists line up across the cards, however long each part is. On narrow screens the cards stack.

## XPlanPeriod

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | `month` or `year` | `year` |
| `plans` | Works out the saving | |
| `label` | Names the choice for screen readers | `How often to pay` |
| `monthly-text`, `yearly-text` | The two choices | `Monthly`, `Yearly` |
| `save-text` | Beside Yearly. `{percent}` is filled in. Empty to leave it out | `Save up to {percent}%` |

Given the plans, the switch works out the most that paying yearly saves on any of them, and shows it beside Yearly.

## XPlanCompare

| Prop | Purpose | Default |
| --- | --- | --- |
| `plans` | The columns: `{ id, name }` | |
| `groups` | `{ label, rows }`, and each row is `{ label, hint, values }` with a value for each plan id | |
| `highlight` | A plan's id, to tint its column | |
| `label` | Names the table for screen readers | `Compare plans` |
| `feature-text` | The heading of the first column | `Feature` |
| `included-text`, `excluded-text` | What screen readers hear for a tick and a dash | `Included`, `Not included` |

The words of the switch and of the table can be set for the whole app with `pricing` in `config.ts` too.

## On a pricing page

Leave out `current`, and give each plan an `href` to your sign-up page. The `featured` plan gets the filled button.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XPlanCards, XPlanPeriod, type XBillingPeriod, type XPlan } from '@/components/x/pricing';

const plans: XPlan[] = [
    { id: 'solo', name: 'Solo', description: 'For one person.', price: { month: 900, year: 8400 }, href: '/register?plan=solo', features: ['One workspace', 'Email help'] },
    {
        id: 'team',
        name: 'Team',
        description: 'For a growing team.',
        price: { month: 1900, year: 18000 },
        perSeat: true,
        badge: 'Most popular',
        featured: true,
        href: '/register?plan=team',
        features: ['Unlimited workspaces', 'Roles and guests', 'Help within a day'],
    },
    { id: 'company', name: 'Company', description: 'For many teams.', priceText: 'Custom', summary: 'Priced for your size', action: 'Talk to us', href: '/contact', features: ['Single sign-on', 'A named person for help'] },
];

const period = ref<XBillingPeriod>('year');
</script>

<template>
    <div class="flex w-full max-w-5xl flex-col items-center gap-6">
        <XPlanPeriod v-model="period" :plans="plans" />
        <XPlanCards :plans="plans" :period="period" />
    </div>
</template>
```

## Comparing plans

XPlanCompare lists features in groups, with a column for each plan. `true` shows a tick, `false` a dash, and text shows as it is. On a phone the table scrolls sideways, and the feature names stay in view.

```vue
<script setup lang="ts">
import { XPlanCompare, type XPlanCompareGroup } from '@/components/x/pricing';

const plans = [
    { id: 'starter', name: 'Starter' },
    { id: 'pro', name: 'Pro' },
];

const groups: XPlanCompareGroup[] = [
    {
        label: 'Projects',
        rows: [
            { label: 'Projects', values: { starter: '5', pro: 'Unlimited' } },
            { label: 'Milestones', values: { starter: false, pro: true } },
            { label: 'Import from a CSV file', hint: 'With a template to start from', values: { starter: false, pro: true } },
        ],
    },
];
</script>

<template>
    <XPlanCompare :plans="plans" :groups="groups" highlight="pro" class="max-w-xl" />
</template>
```

## Prices in naira

Give a currency and the prices follow it. Kobo are minor units, so ₦15,000 is `1500000`.

```vue
<script setup lang="ts">
import { XPlanCards, type XPlan } from '@/components/x/pricing';

const plans: XPlan[] = [
    { id: 'basic', name: 'Basic', price: { month: 1500000 }, features: ['5 staff', 'Weekly reports'] },
    { id: 'plus', name: 'Plus', price: { month: 4500000 }, featured: true, features: ['25 staff', 'Daily reports', 'Phone support'] },
];
</script>

<template>
    <XPlanCards :plans="plans" period="month" currency="NGN" class="max-w-3xl" />
</template>
```

## Accessibility

Each card is a section named by its plan. A crossed-out price is read as "instead of" the old one, and a feature with a dash says "Not included". The switch is a radio group: the arrow keys move between Monthly and Yearly. The compare table has a caption, column and row headings, and group headings, so screen readers say which plan and feature each cell belongs to. When it scrolls sideways, it can be focused and scrolled with the arrow keys.
