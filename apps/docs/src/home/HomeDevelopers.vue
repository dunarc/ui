<script setup lang="ts">
import { ref, watch } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XButton, type XButtonSeverity } from '@/components/x/button';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XSelectButton } from '@/components/x/select-button';
import { XSwitch } from '@/components/x/switch';
import { installPath, installs } from '../docs/installs';
import { templates } from '../docs/start';
import { components } from '../site/catalog';
import { frameworkIcons, tileClass } from '../site/frameworkTile';
import BentoTile from './BentoTile.vue';

const all = ref(true);
const amounts = [{ value: false, label: 'Add the button' }, { value: true, label: `Add all ${components.length}` }];

const script = ref(true);
const paid = ref(false);

// Without JavaScript the page is back to what the server sent.
watch(script, () => (paid.value = false));

const severity = ref<XButtonSeverity>('danger');
const severities: Record<XButtonSeverity, { text: string; label: string }> = {
    primary: { text: 'the main action', label: 'Save changes' },
    secondary: { text: 'a supporting action', label: 'Preview' },
    danger: { text: 'cannot be undone', label: 'Delete invoice' },
    neutral: { text: 'a quiet action', label: 'Cancel' },
};
</script>

<template>
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        <BentoTile class="lg:col-span-5" title="Works with your framework" text="Set up any of them with one command, in a new project or one you already have.">
            <div class="grid flex-1 grid-cols-2 gap-2.5">
                <RouterLink v-for="name in templates" :key="name" :to="installPath(name)" :class="cn(tileClass, 'min-h-28 border-border bg-background hover:border-border-strong')"><component :is="frameworkIcons[name]" class="size-8.5" aria-hidden="true" />{{ installs[name] }}</RouterLink>
            </div>
        </BentoTile>

        <BentoTile class="lg:col-span-7" title="You ship only what you use" text="Add every component to the project. The JavaScript on your page stays the same size.">
            <div class="flex flex-1 items-end justify-between gap-8 max-sm:flex-col-reverse max-sm:items-stretch max-sm:gap-6">
                <div class="flex flex-col items-start gap-5">
                    <div>
                        <p class="text-[4rem] leading-none font-semibold tracking-tighter whitespace-nowrap">38 kB</p>
                        <p class="mt-2.5 max-w-58 text-[0.8125rem] text-muted-foreground">JavaScript for a page with one button, zipped. Vue is included.</p>
                    </div>
                    <XSelectButton v-model="all" :options="amounts" aria-label="Components in the project" class="border-border bg-background max-sm:*:px-3 *:aria-hidden:bg-primary **:data-[state=on]:bg-primary **:data-[state=on]:text-primary-foreground" />
                </div>
                <div class="flex flex-col gap-4">
                    <div class="grid grid-cols-[repeat(auto-fill,minmax(1.125rem,1fr))] gap-1.5 sm:grid-cols-[repeat(12,1.375rem)] sm:gap-1.75" aria-hidden="true">
                        <span v-for="component in components" :key="component.name" :class="['aspect-square rounded-[0.4375rem] border transition-colors duration-300', component.name === 'button' ? 'border-foreground bg-foreground' : all ? 'border-transparent bg-foreground/20' : 'border-border']" />
                    </div>
                    <p class="flex flex-wrap gap-x-4.5 gap-y-2 text-[0.8125rem] text-muted-foreground *:flex *:items-center *:gap-2">
                        <span><i class="size-3 rounded-[0.25rem] bg-foreground" />On your page</span><span><i class="size-3 rounded-[0.25rem] bg-foreground/20" />In your project</span>
                    </p>
                </div>
            </div>
        </BentoTile>

        <BentoTile class="lg:col-span-7" title="Ready for server rendering" text="Components render to HTML on the server, so your content shows before any JavaScript loads. Switch it off to see.">
            <div class="flex flex-1 flex-col overflow-hidden rounded-[1.125rem] border border-border bg-background">
                <div class="flex min-h-13 items-center justify-between gap-3 border-b border-border px-4">
                    <span class="min-w-0 truncate font-mono text-[0.8125rem] text-muted-foreground">my-app.com</span>
                    <XSwitch v-model="script" reverse label="JavaScript" class="shrink-0 font-medium" />
                </div>
                <div class="grid flex-1 items-center gap-5 p-5 max-sm:p-4 sm:grid-cols-2">
                    <pre class="font-mono whitespace-pre-wrap text-xs leading-[1.9] text-muted-foreground *:text-foreground">&lt;h4&gt;<span>Invoice 1042</span>&lt;/h4&gt;
&lt;span&gt;<span>Due</span>&lt;/span&gt;
&lt;p&gt;<span>$2,480.00</span>&lt;/p&gt;
&lt;button&gt;<span>Mark as paid</span>&lt;/button&gt;</pre>
                    <div class="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
                        <div class="flex items-center justify-between gap-3"><h4 class="font-semibold">Invoice 1042</h4><XBadge :tone="paid ? 'success' : 'warning'">{{ paid ? 'Paid' : 'Due' }}</XBadge></div>
                        <p class="text-[1.75rem] leading-tight font-semibold tracking-tighter">$2,480.00</p>
                        <XButton block @click="paid = script && !paid">{{ paid ? 'Undo' : 'Mark as paid' }}</XButton>
                        <p role="status" class="text-[0.8125rem] text-muted-foreground">{{ script ? 'The button works now.' : 'Everything is still here.' }}</p>
                    </div>
                </div>
            </div>
        </BentoTile>

        <BentoTile class="lg:col-span-5" title="Typed everywhere" text="Your editor suggests every value, and catches a typo before you run anything.">
            <div class="rounded-[1.125rem] border border-border bg-background p-4 font-mono text-[0.8125rem]">
                <p><span class="text-info-ink">&lt;XButton</span> <span class="text-warning-ink">severity</span>=<span class="text-success-ink">"{{ severity }}<span class="mx-px inline-block h-[1.15em] w-px animate-pulse bg-foreground align-[-0.2em]" />"</span><span class="text-info-ink">&gt;</span></p>
                <div role="group" aria-label="Values of severity" class="mt-2.5 flex flex-col rounded-[0.875rem] border border-border bg-card p-1.25 shadow-menu">
                    <button v-for="(option, value) in severities" :key="value" type="button" :aria-pressed="severity === value" :class="cn('flex min-h-9 items-center justify-between gap-2.5 rounded-[0.625rem] px-2.5 transition-colors hover:bg-muted aria-pressed:bg-muted', focusClass, 'focus-visible:-outline-offset-2')" @click="severity = value">
                        {{ value }}<span class="font-sans text-xs text-muted-foreground max-sm:hidden">{{ option.text }}</span>
                    </button>
                </div>
            </div>
            <div class="flex flex-1 items-center justify-center"><XButton :severity="severity">{{ severities[severity].label }}</XButton></div>
        </BentoTile>
    </div>
</template>
