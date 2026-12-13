# XGlare

A glare of light that sweeps across a card on hover, like light on glass, and slides back when the pointer leaves.

```vue
<script setup lang="ts">
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare class="bg-primary p-6 text-primary-foreground">
        <p class="font-semibold">Upgrade to Pro</p>
    </XGlare>
</template>
```

The light takes the colour of the text inside, so it shows on any surface in light and dark mode: white on a brand colour or a dark card, a soft grey sheen on a white one. It has the corners of a card, `rounded-card`, and clips what is inside to them.

## Pricing card

```vue
<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare :duration="600" class="flex w-72 flex-col gap-5 border border-border bg-card p-6">
        <div>
            <p class="text-sm font-medium text-muted-foreground">Pro</p>
            <p class="mt-1 text-3xl font-semibold">$49<span class="text-base font-normal text-muted-foreground">/month</span></p>
        </div>
        <ul class="flex flex-col gap-2 text-sm">
            <li v-for="feature in ['Unlimited projects', 'Priority support', 'Team roles']" :key="feature" class="flex items-center gap-2">
                <Check class="size-4 text-primary-ink" />
                {{ feature }}
            </li>
        </ul>
        <XButton block>Get started</XButton>
    </XGlare>
</template>
```

## Call to action

On a brand colour, a lighter glare is enough:

```vue
<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare :opacity="0.25" :duration="700" class="flex w-full max-w-lg flex-col items-center gap-4 bg-primary px-6 py-10 text-center text-primary-foreground">
        <h3 class="text-2xl font-semibold">Ready to launch your shop?</h3>
        <p class="text-sm opacity-80">Set up payments, stock and delivery in one afternoon.</p>
        <div class="flex flex-wrap justify-center gap-2">
            <XButton severity="secondary">Start for free</XButton>
            <XButton scheme="ghost" class="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">Talk to sales</XButton>
        </div>
    </XGlare>
</template>
```

## Alerts

Give each alert the colour of its tone with `color`. Match the corners with `rounded-lg`, the corners of XAlert:

```vue
<script setup lang="ts">
import { XAlert } from '@/components/x/alert';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <div class="flex w-full max-w-lg flex-col gap-3">
        <XGlare color="var(--info-ink)" :opacity="0.25" :duration="550" class="rounded-lg">
            <XAlert tone="info" title="New invoice template">Your next invoices use the new layout.</XAlert>
        </XGlare>
        <XGlare color="var(--destructive-ink)" :opacity="0.25" :duration="550" class="rounded-lg">
            <XAlert tone="danger" title="Payment failed">The card ending in 4242 was declined.</XAlert>
        </XGlare>
        <XGlare color="var(--success-ink)" :opacity="0.25" :duration="550" class="rounded-lg">
            <XAlert tone="success" title="Payout sent">$1,250.00 is on its way to your bank.</XAlert>
        </XGlare>
    </div>
</template>
```

## Colour and strength

`color` takes any CSS colour, `opacity` sets how strong it is from 0 to 1, `angle` turns it in degrees, and `size` makes the band wider and softer:

```vue
<script setup lang="ts">
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <div class="flex flex-wrap justify-center gap-4">
        <XGlare color="var(--chart-3)" :opacity="0.5" :angle="-30" :size="280" class="w-56 border border-border bg-card p-6">
            <p class="font-semibold">A coloured glare</p>
            <p class="text-sm text-muted-foreground">Stronger, flatter and wider</p>
        </XGlare>
        <XGlare color="#fff" :opacity="0.5" class="w-56 bg-neutral-950 p-6 text-white">
            <p class="font-semibold">White on black</p>
            <p class="text-sm text-white/70">In both modes</p>
        </XGlare>
    </div>
</template>
```

## Play once

With `play-once`, the light sweeps across as the pointer comes in and is back in its corner at once when it leaves, instead of sliding back. It also plays when a link or button gets keyboard focus:

```vue
<script setup lang="ts">
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare play-once :duration="500" as="button" type="button" class="block w-64 border border-border bg-card p-6 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <span class="block font-semibold">Read the release notes</span>
        <span class="block text-sm text-muted-foreground">One sweep as you arrive</span>
    </XGlare>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `color` | The colour of the light | The text colour |
| `opacity` | How strong it is, from 0 to 1 | `0.3` |
| `angle` | Its direction, in degrees | `-45` |
| `size` | How wide the band is, in percent of the box. Larger is wider and softer | `250` |
| `duration` | Milliseconds for one sweep | `650` |
| `play-once` | Sweeps in, and goes back at once instead of sliding back | `false` |
| `as` | The element, such as `a` or `li` | `div` |
| `class` | Classes for the box | |

## Accessibility

The glare is decoration and needs no text. Phones have no hover, so it only plays with a mouse or trackpad, or when the box itself gets keyboard focus.

## Motion

Its speed follows the project's `motion` setting. With `motion: 'none'`, or when the visitor asks for reduced motion, the glare is not shown.
