<script setup lang="ts">
import { Check, FileIcon, Folder } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XProgress } from '@/components/x/progress';
import { XSwitch } from '@/components/x/switch';
import { brand, brandColours } from '../site/brand';
import { components } from '../site/catalog';
import { lazyPart } from '../site/lazy';
import BentoTile from './BentoTile.vue';
import HomeHeading from './HomeHeading.vue';

// Phone numbers and Zod are large, so they load when the tile is close.
const BentoForm = lazyPart('form-tile', () => import('./BentoForm.vue'));
const BentoPanels = lazyPart('panels-tile', () => import('./BentoPanels.vue'));

const rows = [0, 1, 2].map((row) => components.filter((_, index) => index % 3 === row));
const steps = ['Read the table guide', 'Added XTable and XDrawer', 'Wrote Customers.vue'];
const tree = [
    { name: 'components/x', icon: Folder, indent: 0 },
    { name: 'drawer', icon: Folder, indent: 20 },
    { name: 'XDrawer.vue', icon: FileIcon, indent: 40, strong: true },
    { name: 'drawer.md', icon: FileIcon, indent: 40 },
    { name: 'css/x', icon: Folder, indent: 0 },
    { name: 'theme.css', icon: FileIcon, indent: 20, strong: true },
];
const on = ref(true);
const checked = ref(true);
</script>

<template>
    <section>
        <HomeHeading title="Everything a client project needs" text="Try the tiles. They are the real components, not pictures." />
        <div class="container-page grid gap-4 md:grid-cols-6">
            <div class="flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-[1.75rem] border border-border bg-card bg-linear-to-br from-foreground/5 to-transparent to-70% py-7 md:col-span-6">
                <div v-for="(row, index) in rows" :key="index" class="overflow-hidden py-0.5">
                    <div :class="['flex w-max animate-slide hover:paused focus-within:paused', index === 1 && 'direction-reverse']">
                        <ul v-for="copy in 2" :key="copy" class="flex" :inert="copy === 2">
                            <li v-for="(component, position) in row" :key="component.name" class="pe-2.5">
                                <RouterLink :to="component.href" :class="cn('inline-flex min-h-10 items-center rounded-lg bg-muted px-4 text-sm whitespace-nowrap transition-colors hover:bg-border hover:text-foreground', position % 4 !== 1 && 'text-muted-foreground', focusClass, 'focus-visible:-outline-offset-2')">{{ component.title }}</RouterLink>
                            </li>
                        </ul>
                    </div>
                </div>
                <h3 class="mt-2 text-center text-2xl font-semibold tracking-tight">Browse by name</h3>
            </div>

            <BentoTile class="md:col-span-4" title="Pick a colour. This whole page follows." text="One theme file holds your colour, font, corners and input height. Try it here.">
                <div role="group" aria-label="Brand colour" class="flex flex-wrap gap-3.5">
                    <button
                        v-for="colour in brandColours"
                        :key="colour.name"
                        type="button"
                        :aria-label="colour.name"
                        :aria-pressed="brand === colour.value"
                        :class="['size-12 rounded-pill border-3 border-card bg-foreground ring-2 ring-transparent transition-transform hover:scale-105 aria-pressed:ring-(--swatch)', focusClass]"
                        :style="{ '--swatch': colour.value || 'var(--foreground)', background: 'var(--swatch)' }"
                        @click="brand = colour.value"
                    />
                </div>
                <!-- Light behind the panel, in the chosen colour. -->
                <div class="pointer-events-none absolute inset-0 -z-10 *:absolute *:rounded-full *:bg-(--glow) *:blur-[90px] *:transition-colors *:duration-700" aria-hidden="true">
                    <div class="-bottom-1/4 -left-[8%] h-4/5 w-1/2 opacity-16 dark:opacity-22" />
                    <div class="-top-1/5 -right-[6%] h-3/5 w-2/5 opacity-7 dark:opacity-10" />
                </div>
                <!-- Runs off the corner of the card, like a window. -->
                <div class="ms-[8%] mt-auto -me-7 -mb-7 flex flex-wrap items-center gap-3 rounded-ss-[1.25rem] border-s border-t border-border bg-background p-6 pe-0 max-sm:-me-5 max-sm:-mb-5">
                    <span class="mb-1 flex w-full gap-1.5" aria-hidden="true"><span v-for="dot in 3" :key="dot" class="size-2.5 rounded-pill bg-border" /></span>
                    <XButton>Save changes</XButton><XButton severity="secondary">Cancel</XButton><XSwitch v-model="on" aria-label="Example switch" /><XCheckbox v-model="checked" aria-label="Example checkbox" /><XProgress class="min-w-40 flex-1" label="Example progress" :value="62" />
                </div>
            </BentoTile>

            <BentoTile title="Your AI tool already knows it" text="A skill teaches any AI tool the components, and an MCP server lets it look them up.">
                <div class="flex flex-col gap-2.5 text-sm">
                    <p class="self-end rounded-lg bg-primary px-3.5 py-3 leading-snug text-primary-foreground">Add a customers page with search and filters</p>
                    <p v-for="step in steps" :key="step" class="flex items-center gap-2 text-foreground/80"><Check class="size-4 text-success-ink" :stroke-width="1.5" aria-hidden="true" />{{ step }}</p>
                </div>
            </BentoTile>

            <BentoTile id="form-tile" class="md:row-span-2" title="Forms that check themselves" text="Your Zod rules run first. Laravel’s errors show in the same place."><BentoForm /></BentoTile>

            <BentoTile title="The code is yours" text="Components are copied into your project. Open one and change it.">
                <ul class="font-mono text-[0.8125rem] leading-[2.1] text-muted-foreground">
                    <li v-for="item in tree" :key="item.name" :class="['flex items-center gap-2', item.strong && 'text-foreground']" :style="{ paddingInlineStart: `${item.indent}px` }"><component :is="item.icon" class="size-3.75" :stroke-width="1.5" aria-hidden="true" />{{ item.name }}</li>
                </ul>
            </BentoTile>

            <BentoTile title="Updates keep your edits" text="New versions are merged into the files you changed.">
                <div class="font-mono text-[0.8125rem] leading-loose text-muted-foreground"><p class="text-foreground">$ npx dunarc update</p><p class="text-success-ink">+ 9 files updated</p><p class="text-info-ink">~ 2 merged with your edits</p><p>theme.css not touched</p></div>
            </BentoTile>

            <BentoTile id="panels-tile" title="Panels for every screen" text="Drawer, bottom sheet, dialog and toast. All work by keyboard."><BentoPanels /></BentoTile>

            <BentoTile title="Laravel included" text="Phone rules, money and status helpers in PHP are added for you.">
                <pre class="rounded-lg bg-background p-4 font-mono text-[0.8125rem] leading-[1.9] whitespace-pre-wrap text-foreground/80"><span class="text-muted-foreground">// CustomerRequest.php</span>
'phone' => [
    'required',
    new PhoneNumber('NG'),
]</pre>
            </BentoTile>
        </div>
    </section>
</template>
