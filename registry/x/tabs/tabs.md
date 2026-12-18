# XTabs

Sections of one page, shown one at a time.

```vue
<script setup lang="ts">
import { XTabs } from '@/components/x/tabs';

const items = [{ value: 'details', label: 'Details' }, { value: 'files', label: 'Files', count: 3 }];
</script>

<template>
    <XTabs v-model="tab" :items="items" label="Customer" variant="underline">
        <template #details><CustomerDetails /></template>
        <template #files><CustomerFiles /></template>
    </XTabs>
</template>
```

Each item gets a slot named after its `value`. `label` is required, because it names the row of tabs for screen readers. To filter a list rather than switch sections, use XSelectButton.

## Pill, underline and ghost

`variant` picks the look. Pill is the default and sits well at the top of a card. Underline suits a page header, and ghost suits a quieter spot, such as a sidebar.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('overview');
const variants = ['pill', 'underline', 'ghost'] as const;
const items = [
    { value: 'overview', label: 'Overview' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'files', label: 'Files' },
];
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-8">
        <XTabs v-for="variant in variants" :key="variant" v-model="tab" :items="items" :label="`Account, ${variant}`" :variant="variant">
            <template #overview>Paid on time for 14 months.</template>
            <template #invoices>Two invoices are due this week.</template>
            <template #files>The contract and two receipts.</template>
        </XTabs>
    </div>
</template>
```

## Icons and counts

An `icon` goes before the label and a `count` after it. Screen readers hear the count with the label, such as "Invoices 12". Give a `countTone` to fill the count with a colour when it asks for attention, such as unread mentions.

```vue
<script setup lang="ts">
import { Receipt, StickyNote, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');
const items = [
    { value: 'details', label: 'Details', icon: User },
    { value: 'invoices', label: 'Invoices', icon: Receipt, count: 12 },
    { value: 'notes', label: 'Notes', icon: StickyNote, count: 3, countTone: 'primary' as const },
];
</script>

<template>
    <XTabs v-model="tab" class="w-full max-w-md" :items="items" label="Customer" variant="underline">
        <template #details>Ada Okafor, a customer since 2024.</template>
        <template #invoices>Twelve invoices, all paid.</template>
        <template #notes>Three notes from the sales team.</template>
    </XTabs>
</template>
```

## Full width

With `block` the tabs share the width of the row. It suits a card, or a phone where every tab has to fit.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const period = ref('week');
const items = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
];
</script>

<template>
    <XTabs v-model="period" class="w-full max-w-sm" :items="items" label="Period" block>
        <template #day>₦120,000 in sales today.</template>
        <template #week>₦840,000 in sales this week.</template>
        <template #month>₦3.6M in sales this month.</template>
        <template #year>₦41M in sales this year.</template>
    </XTabs>
</template>
```

## Vertical

`orientation="vertical"` puts the tabs in a column with the content beside it, which suits a settings page. The Up and Down arrows move between tabs. On phones the column sits above the content. With `variant="underline"` the line runs down the left edge instead of along the bottom.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('profile');
const items = [
    { value: 'profile', label: 'Profile' },
    { value: 'team', label: 'Team' },
    { value: 'billing', label: 'Billing' },
    { value: 'notifications', label: 'Notifications' },
];
</script>

<template>
    <XTabs v-model="tab" class="w-full max-w-xl" :items="items" label="Settings" orientation="vertical" variant="ghost">
        <template #profile>Your name, photo and the email we write to.</template>
        <template #team>Who can see this workspace, and what they can change.</template>
        <template #billing>Your plan, your cards and past invoices.</template>
        <template #notifications>Which emails we send you, and how often.</template>
    </XTabs>
</template>
```

## A tab that is not ready

A `disabled` tab cannot be chosen. Give it a `hint` to say why. It shows in a tooltip when the pointer rests on the tab, and screen readers hear it with the tab's name. A tab that can be chosen can have a `hint` too, and then it also shows on keyboard focus.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('orders');
const items = [
    { value: 'orders', label: 'Orders' },
    { value: 'products', label: 'Products' },
    { value: 'payouts', label: 'Payouts', disabled: true, hint: 'Add a bank account first' },
];
</script>

<template>
    <XTabs v-model="tab" :items="items" label="Shop">
        <template #orders>Five orders are waiting to be packed.</template>
        <template #products>48 products are on sale.</template>
        <template #payouts>Payouts arrive every Friday.</template>
    </XTabs>
</template>
```

## In a card

Put underline tabs at the top of a flush XCard, with `list-class` for the row's padding and background. The content then needs its own padding.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XCard } from '@/components/x/card';
import { XTabs } from '@/components/x/tabs';

const tab = ref('preview');
const items = [
    { value: 'preview', label: 'Preview' },
    { value: 'payments', label: 'Payments' },
    { value: 'history', label: 'History' },
];
</script>

<template>
    <XCard class="w-full max-w-md" flush>
        <XTabs v-model="tab" :items="items" label="Invoice" variant="underline" list-class="bg-muted/50 px-5" class="[&_[role=tabpanel]]:p-5">
            <template #preview>Invoice 0042 for ₦250,000, due on 30 June.</template>
            <template #payments>₦100,000 paid by bank transfer on 12 June.</template>
            <template #history>Sent on 1 June, opened on 2 June.</template>
        </XTabs>
    </XCard>
</template>
```

## Many tabs on phones

When the tabs do not fit, the row scrolls sideways, and the chosen tab scrolls into view, even when it is chosen from somewhere else. Try the arrow keys here:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');
const items = ['Details', 'Invoices', 'Notes', 'Files', 'Orders', 'Payments', 'Activity'].map((label) => ({ value: label.toLowerCase(), label }));
</script>

<template>
    <div class="w-full max-w-72">
        <XTabs v-model="tab" :items="items" label="Customer" variant="underline">
            <template v-for="item in items" :key="item.value" #[item.value]>{{ item.label }} for Ada Okafor.</template>
        </XTabs>
    </div>
</template>
```

With more than about five tabs, a row that scrolls hides most of them. On phones, hide the row with `list-class` and let XSheetNav show the choices in a bottom sheet:

```html
<XSheetNav v-model="tab" class="md:hidden" title="Customer" :items="items" />
<XTabs v-model="tab" list-class="hidden md:flex" label="Customer" :items="items" />
```

## Keep the tab in the address

With the tab in the query string, such as `?tab=invoices`, a refresh or a shared link opens the same tab. Read it once the page has loaded, and replace the address when the tab changes, so the Back button still leaves the page:

```vue
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { XTabs } from '@/components/x/tabs';

const tab = ref('details');
const items = [
    { value: 'details', label: 'Details' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'notes', label: 'Notes' },
];

onMounted(() => {
    const asked = new URLSearchParams(window.location.search).get('tab');

    if (items.some((item) => item.value === asked)) {
        tab.value = asked!;
    }
});

watch(tab, (value) => {
    const url = new URL(window.location.href);

    url.searchParams.set('tab', value);
    history.replaceState(history.state, '', url);
});
</script>

<template>
    <XTabs v-model="tab" :items="items" label="Customer">
        <template #details>Ada Okafor, a customer since 2024.</template>
        <template #invoices>Twelve invoices, all paid.</template>
        <template #notes>Three notes from the sales team.</template>
    </XTabs>
</template>
```

With Laravel and Inertia, the controller reads the tab, so the server can also load only what that tab needs:

```php
public function show(Request $request, Customer $customer)
{
    $tab = in_array($request->query('tab'), ['details', 'invoices', 'notes']) ? $request->query('tab') : 'details';

    return Inertia::render('Customers/Show', [
        'customer' => $customer,
        'tab' => $tab,
    ]);
}
```

The page changes the address with `router.replace`, which keeps the page as it is and does not ask the server again:

```vue
<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';

const props = defineProps<{ customer: Customer; tab: string }>();
const tab = ref(props.tab);

watch(tab, (value) => router.replace({ url: `${window.location.pathname}?tab=${value}`, preserveState: true, preserveScroll: true }));
</script>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `items` | `{ value, label, icon?, count?, countTone?, disabled?, hint? }[]`. Each gets a slot named after its value | |
| `v-model` | The chosen tab's value | The first tab |
| `label` | Required. Names the row for screen readers | |
| `variant` | `pill`, `underline` or `ghost` | `pill` |
| `orientation` | `horizontal`, or `vertical` for a column beside the content | `horizontal` |
| `block` | Tabs share the full width | `false` |
| `list-class` | Classes for the row, such as `hidden md:flex` | |

The default `variant` can be changed for the whole project in `config.ts`.

## Accessibility

The row is a tab list named by `label`, and each tab says whether it is chosen. Tab moves into the row and then to the content. Inside the row, the Left and Right arrows move between tabs, or Up and Down when it is vertical, and Home and End go to the first and last. The arrows skip a disabled tab. A `hint` is linked to its tab, so screen readers read it after the tab's name.

## Motion

The highlight glides to the chosen tab, in every variant. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one row of tabs still, put it inside an element with `data-motion="none"`.
