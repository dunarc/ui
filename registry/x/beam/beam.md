# XBeam

A line between two elements with light travelling along it, to show how things connect, such as the apps that feed an assistant, or a payment moving from your app to the bank.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const app = ref<HTMLElement>();
const bank = ref<HTMLElement>();
</script>

<template>
    <div ref="box" class="relative flex justify-between p-10">
        <span ref="app" class="z-1 rounded-full border-2 border-border bg-card p-3">App</span>
        <span ref="bank" class="z-1 rounded-full border-2 border-border bg-card p-3">Bank</span>
        <XBeam :container="box" :from="app" :to="bank" />
    </div>
</template>
```

The beam draws itself inside `container`, from the middle of `from` to the middle of `to`, and follows them when the layout changes. When the ends are at different heights, the line leaves `from` level and curves into `to`. Make the container `relative`, and give the ends a background and `z-1` so the line passes behind them.

The light is a band of two colours, orange at the front and purple behind, that rushes out and slows as it arrives. It runs again and again, every five seconds.

## One way

```vue
<script setup lang="ts">
import { Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const person = ref<HTMLElement>();
const ai = ref<HTMLElement>();

const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="person" :class="node"><User class="size-5" /></span>
        <span ref="ai" :class="node"><Sparkles class="size-5 text-primary-ink" /></span>
        <XBeam :container="box" :from="person" :to="ai" :duration="3" />
    </div>
</template>
```

## Both ways

Two beams between the same pair can pass each other. Move their ends apart with the offsets, bend them opposite ways, and send one back with `reverse`:

```vue
<script setup lang="ts">
import { Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const person = ref<HTMLElement>();
const ai = ref<HTMLElement>();

const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="person" :class="node"><User class="size-5" /></span>
        <span ref="ai" :class="node"><Sparkles class="size-5 text-primary-ink" /></span>
        <XBeam :container="box" :from="person" :to="ai" :start-y-offset="10" :end-y-offset="10" :curvature="-20" />
        <XBeam :container="box" :from="person" :to="ai" :start-y-offset="-10" :end-y-offset="-10" :curvature="20" reverse />
    </div>
</template>
```

## Many into one

Collect beams from a list of elements with a `ref` on the `v-for`, then draw one beam from each:

```vue
<script setup lang="ts">
import { Calendar, Database, FileText, Folder, Mail, Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const ai = ref<HTMLElement>();
const person = ref<HTMLElement>();
const sources = ref<HTMLElement[]>([]);

const icons = [Folder, FileText, Calendar, Mail, Database];
const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex h-100 w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <div class="flex flex-col justify-center gap-2">
            <span v-for="(icon, index) in icons" :key="index" ref="sources" :class="node"><component :is="icon" class="size-5" /></span>
        </div>
        <span ref="ai" :class="[node, 'size-16']"><Sparkles class="size-6 text-primary-ink" /></span>
        <span ref="person" :class="node"><User class="size-5" /></span>
        <XBeam v-for="(source, index) in sources" :key="index" :container="box" :from="source" :to="ai" />
        <XBeam :container="box" :from="ai" :to="person" />
    </div>
</template>
```

## One into many

The curve starts level with `from`. To curve into each output, as here, draw the beam from the output to the middle and send the light outwards with `reverse`:

```vue
<script setup lang="ts">
import { Bell, Calendar, FileText, Mail, Messages, Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const person = ref<HTMLElement>();
const ai = ref<HTMLElement>();
const outputs = ref<HTMLElement[]>([]);

const icons = [Mail, Messages, Bell, Calendar, FileText];
const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex h-100 w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="person" :class="node"><User class="size-5" /></span>
        <span ref="ai" :class="[node, 'size-16']"><Sparkles class="size-6 text-primary-ink" /></span>
        <div class="flex flex-col justify-center gap-2">
            <span v-for="(icon, index) in icons" :key="index" ref="outputs" :class="node"><component :is="icon" class="size-5" /></span>
        </div>
        <XBeam :container="box" :from="person" :to="ai" :duration="3" />
        <XBeam v-for="(output, index) in outputs" :key="index" :container="box" :from="output" :to="ai" :duration="3" reverse />
    </div>
</template>
```

## Straight lines

Beams curve like a cable by default: they leave `from` level and bend into `to`. Add `straight` for straight lines. `curvature` still bends a straight line around its middle:

```vue
<script setup lang="ts">
import { Calendar, Database, FileText, Folder, Mail, Sparkles, User } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const ai = ref<HTMLElement>();
const person = ref<HTMLElement>();
const sources = ref<HTMLElement[]>([]);

const icons = [Folder, FileText, Calendar, Mail, Database];
const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex h-100 w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <div class="flex flex-col justify-center gap-2">
            <span v-for="(icon, index) in icons" :key="index" ref="sources" :class="node"><component :is="icon" class="size-5" /></span>
        </div>
        <span ref="ai" :class="[node, 'size-16']"><Sparkles class="size-6 text-primary-ink" /></span>
        <span ref="person" :class="node"><User class="size-5" /></span>
        <XBeam v-for="(source, index) in sources" :key="index" :container="box" :from="source" :to="ai" straight />
        <XBeam :container="box" :from="ai" :to="person" />
    </div>
</template>
```

## In turn

With `delay`, each beam starts a little after the one before, so the light moves through the diagram step by step. Give every beam the same `duration` and `repeat-delay`, so they keep the same rhythm and the steps stay in order:

```vue
<script setup lang="ts">
import { Laptop, Server, User, Wallet } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const customer = ref<HTMLElement>();
const app = ref<HTMLElement>();
const server = ref<HTMLElement>();
const bank = ref<HTMLElement>();

const step = 'z-1 flex flex-col items-center gap-2 text-xs text-muted-foreground';
const circle = 'flex size-12 items-center justify-center rounded-full border-2 border-border bg-card text-foreground';
</script>

<template>
    <div ref="box" class="relative grid w-full max-w-xl grid-cols-4 justify-items-center py-10">
        <span :class="step"><span ref="customer" :class="circle"><User class="size-5" /></span>Customer</span>
        <span :class="step"><span ref="app" :class="circle"><Laptop class="size-5" /></span>Your app</span>
        <span :class="step"><span ref="server" :class="circle"><Server class="size-5" /></span>Server</span>
        <span :class="step"><span ref="bank" :class="circle"><Wallet class="size-5" /></span>Bank</span>
        <XBeam :container="box" :from="customer" :to="app" :duration="1.5" :repeat-delay="1.5" />
        <XBeam :container="box" :from="app" :to="server" :duration="1.5" :delay="0.6" :repeat-delay="1.5" />
        <XBeam :container="box" :from="server" :to="bank" :duration="1.5" :delay="1.2" :repeat-delay="1.5" />
    </div>
</template>
```

Put the `ref` on the circle, not on the step with its label, so the line meets the middle of the circle. Describe a diagram like this in words too, such as "The customer pays in your app, your server sends the payment on, and the bank receives it."

## Colours

`color-from` is the front of the light and `color-to` the tail. `path-color`, `path-opacity` and `path-width` change the line it travels:

```vue
<script setup lang="ts">
import { CreditCard, Wallet } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const card = ref<HTMLElement>();
const wallet = ref<HTMLElement>();

const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="card" :class="node"><CreditCard class="size-5" /></span>
        <span ref="wallet" :class="node"><Wallet class="size-5" /></span>
        <XBeam :container="box" :from="card" :to="wallet" color-from="var(--success-ink)" color-to="var(--chart-1)" path-color="var(--success-ink)" :path-opacity="0.15" :path-width="3" :duration="2.5" />
    </div>
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `container` | The box both ends are in | Required |
| `from`, `to` | The two ends: elements or components, from template refs | Required |
| `curvature` | Bends the line up, in pixels. Negative bends it down | `0` |
| `straight` | A straight line instead of the natural curve | `false` |
| `reverse` | The light runs from `to` to `from` | `false` |
| `duration` | Seconds for the light to travel the line | `5` |
| `delay` | Seconds before it first starts | `0` |
| `repeat` | How many times the light runs | Forever |
| `repeat-delay` | Seconds between runs | `0` |
| `color-from` | The front of the light | `var(--chart-2)` |
| `color-to` | The tail of the light | `var(--chart-7)` |
| `path-color` | The line | `var(--muted-foreground)` |
| `path-opacity` | How strong the line is, from 0 to 1 | `0.2` |
| `path-width` | The line, in pixels | `2` |
| `start-x-offset`, `start-y-offset` | Moves the start away from the middle of `from`, in pixels | `0` |
| `end-x-offset`, `end-y-offset` | Moves the end away from the middle of `to`, in pixels | `0` |
| `class` | Classes for the drawing | |

## Accessibility

The lines are hidden from screen readers. Describe the diagram in text, for example "Your app sends payments to the bank through our server."

## Motion

The light's speed follows the project's `motion` setting, and it stops while the diagram is scrolled out of view. With `motion: 'none'`, or when the visitor asks for reduced motion, the lines stay and the light is not shown.
