<script setup lang="ts">
import { Ban, Check, Copy, Key, Shield, Users, Webhook } from '@dunarc/icons';
import { CheckboxRoot } from 'reka-ui';
import { computed, h, nextTick, ref, useId, useTemplateRef, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { focusClass } from '@/components/x/lib/control';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSelectButton } from '@/components/x/select-button';
import { XSwitch } from '@/components/x/switch';
import { indentChoices, managers, type Manager } from '../create/design';
import BrandLogo from '../site/BrandLogo.vue';
import type { Brand } from '../site/brandLogos';
import { useCopied } from './copied';
import KitPicture from './KitPicture.vue';
import { billingNames, dashboardNames, featureNames, layoutNames, pickedFeatures, projectName, saasCommand, type SaasFeature, type SaasPicks } from './saas';
import type { GuideId } from './saasGuides';

const open = defineModel<boolean>('open', { required: true });
const picks = defineModel<SaasPicks>('picks', { required: true });
defineEmits<{ guide: [id: GuideId]; closeAutoFocus: [event: Event] }>();

const steps = ['Features', 'Your app', 'Command'];
const step = ref(0);
const manager = ref<Manager>('npm');
const { copied, copy } = useCopied();
const id = useId();
const body = useTemplateRef<HTMLElement>('body');

const paid = computed(() => picks.value.billing !== 'none');
const features = computed(() => [
    { name: 'teams' as const, icon: Users, text: 'Workspaces with members, roles and invites.' },
    { name: 'social' as const, icon: Key, text: 'Sign in with Google or GitHub.', logos: ['google', 'github'] as Brand[] },
    { name: 'admin' as const, icon: Shield, text: 'See your users, help them and follow growth.' },
    { name: 'webhooks' as const, icon: Webhook, text: paid.value ? 'Comes with payments.' : 'Take events from other services, and handle them on the queue.', locked: paid.value },
]);
const billings = [
    { value: 'none', label: billingNames.none, description: 'No plans and no checkout.' },
    { value: 'stripe', label: billingNames.stripe, description: 'You sell directly, and Stripe Tax can add VAT.' },
    { value: 'paddle', label: billingNames.paddle, description: 'Paddle sells for you and takes care of sales tax.' },
];
const layouts = Object.entries(layoutNames).map(([value, label]) => ({ value, label }));
const dashboards = [
    { value: 'sidebar', label: dashboardNames.sidebar, description: 'A full-height menu, with a bar along the top.' },
    { value: 'floating', label: dashboardNames.floating, description: 'A rounded menu on a tinted page.' },
];
const idChoices = [
    { value: 'increments', label: 'Numbers' },
    { value: 'uuid', label: 'UUIDv7' },
];
const managerChoices = managers.map((value) => ({ value, label: value, icon: () => h(BrandLogo, { name: value }) }));

const featureText = computed(() => pickedFeatures(picks.value).map((name) => featureNames[name]).join(', '));
const summary = computed(() => [featureText.value, paid.value && billingNames[picks.value.billing]].filter(Boolean).join(', ') || 'Nothing extra picked');
const command = computed(() => saasCommand(picks.value, manager.value));
const chosen = computed(() => [
    { title: 'Features', value: featureText.value || 'None' },
    { title: 'Payments', value: billingNames[picks.value.billing], logo: picks.value.billing === 'none' ? undefined : picks.value.billing },
    { title: 'Dashboard', value: dashboardNames[picks.value.dashboard] },
    { title: 'Sign-in pages', value: layoutNames[picks.value.layout] },
    { title: 'Demo data', value: picks.value.demo ? 'Yes' : 'No' },
]);

const isOn = (name: SaasFeature) => picks.value.features.includes(name) || (name === 'webhooks' && paid.value);

function toggle(name: SaasFeature, on: boolean): void {
    picks.value.features = on ? [...picks.value.features, name] : picks.value.features.filter((item) => item !== name);
}

/** Starts each step at its top, and moves the focus there, because the pressed button may be gone. */
async function go(to: number): Promise<void> {
    step.value = to;
    await nextTick();
    body.value?.focus({ preventScroll: true });
    body.value?.parentElement?.scrollTo({ top: 0 });
}

watch(open, (isOpen) => isOpen && (step.value = 0));

const heading = 'text-xl font-semibold tracking-tight';
const cardClass = ['flex min-w-0 flex-col gap-1 rounded-lg border border-input bg-card px-4.5 py-4 text-start transition-colors hover:border-border-strong disabled:cursor-not-allowed data-[state=checked]:border-ring data-[state=checked]:inset-ring data-[state=checked]:inset-ring-ring', focusClass];
const markClass = 'flex size-5 shrink-0 items-center justify-center border';
const markLook = (on: boolean) => (on ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong text-transparent');
const rowClass = 'flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4.5 py-2.5';
</script>

<template>
    <!-- On phones it sits at the bottom, like a sheet. -->
    <XDialog
        v-model:open="open"
        title="Make your SaaS app"
        class="max-w-200 bg-background max-sm:top-auto max-sm:bottom-0 max-sm:max-h-[94dvh] max-sm:w-full max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pt-2 [&_h2]:text-[1.375rem] [&_h2]:tracking-tight"
        @close-auto-focus="$emit('closeAutoFocus', $event)"
    >
        <template #icon><span class="absolute top-2.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-pill bg-border sm:hidden" aria-hidden="true" /></template>

        <nav aria-label="Steps" class="sticky -top-1 z-10 -mx-5 -mt-1 flex gap-2 border-b border-border bg-background px-5 pt-1 pb-2">
            <button v-for="(title, index) in steps" :key="title" type="button" :aria-current="index === step ? 'step' : undefined" :class="['min-h-11 flex-1 border-t-3 text-start text-sm font-medium transition-colors aria-[current=step]:text-foreground', index <= step ? 'border-foreground' : 'border-muted', index !== step && 'text-muted-foreground hover:text-foreground', focusClass]" @click="go(index)">{{ title }}</button>
        </nav>

        <div ref="body" tabindex="-1" role="group" :aria-label="steps[step]" class="flex flex-col gap-7.5 pt-6 pb-2 outline-none">
            <template v-if="step === 0">
                <section class="flex flex-col gap-4">
                    <h3 :id="`${id}-features`" :class="heading">Features</h3>
                    <div role="group" :aria-labelledby="`${id}-features`" class="grid gap-3 sm:grid-cols-2">
                        <CheckboxRoot v-for="feature in features" :key="feature.name" :model-value="isOn(feature.name)" :disabled="feature.locked" :aria-label="featureNames[feature.name]" :aria-describedby="`${id}-${feature.name}`" :class="cardClass" @update:model-value="toggle(feature.name, $event === true)">
                            <span class="flex w-full items-center gap-2.5">
                                <component :is="feature.icon" class="size-5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
                                <span class="text-[0.9375rem] font-semibold">{{ featureNames[feature.name] }}</span>
                                <BrandLogo v-for="logo in feature.logos" :key="logo" :name="logo" class="size-4" />
                                <span :class="[markClass, 'ms-auto rounded-[min(var(--radius),0.375rem)]', markLook(isOn(feature.name))]" aria-hidden="true"><Check class="size-3.5" /></span>
                            </span>
                            <span :id="`${id}-${feature.name}`" class="text-sm text-muted-foreground">{{ feature.text }}</span>
                        </CheckboxRoot>
                    </div>
                </section>
                <section class="flex flex-col gap-4">
                    <h3 :id="`${id}-payments`" :class="heading">Payments</h3>
                    <XRadioCards v-model="picks.billing" :options="billings" :columns="3" :aria-labelledby="`${id}-payments`">
                        <template #option="{ option, selected }">
                            <span class="flex min-w-0 flex-1 flex-col gap-2">
                                <span class="flex items-center gap-3">
                                    <span v-if="option.value === 'none'" class="flex size-10 shrink-0 items-center justify-center rounded-[28%] border border-border bg-background"><Ban class="size-5" :stroke-width="1.5" /></span>
                                    <BrandLogo v-else :name="option.value as Brand" tile class="size-10" />
                                    <span class="text-[0.9375rem] font-semibold">{{ option.label }}</span>
                                    <span :class="[markClass, 'ms-auto rounded-full', markLook(selected)]" aria-hidden="true"><Check class="size-3.5" /></span>
                                </span>
                                <span class="text-sm text-muted-foreground">{{ option.description }}</span>
                            </span>
                        </template>
                    </XRadioCards>
                </section>
            </template>

            <template v-else-if="step === 1">
                <section class="flex flex-col gap-4">
                    <h3 :id="`${id}-dashboard`" :class="heading">Dashboard</h3>
                    <XRadioCards v-model="picks.dashboard" :options="dashboards" :aria-labelledby="`${id}-dashboard`" class="grid-cols-1 sm:grid-cols-2">
                        <template #option="{ option, selected }">
                            <span class="flex min-w-0 flex-1 flex-col gap-2.5">
                                <span class="block overflow-hidden rounded-md border border-border"><KitPicture :src="`saas/dashboard-${option.value}`" /></span>
                                <span class="flex items-center justify-between gap-2"><span class="text-[0.9375rem] font-semibold">{{ option.label }}</span><span :class="[markClass, 'rounded-full', markLook(selected)]" aria-hidden="true"><Check class="size-3.5" /></span></span>
                                <span class="text-sm text-muted-foreground">{{ option.description }}</span>
                            </span>
                        </template>
                    </XRadioCards>
                </section>
                <section class="flex flex-col gap-4">
                    <h3 :id="`${id}-layout`" :class="heading">Sign-in pages</h3>
                    <XRadioCards v-model="picks.layout" :options="layouts" :aria-labelledby="`${id}-layout`" class="grid-cols-2 sm:grid-cols-4">
                        <template #option="{ option, selected }">
                            <span class="flex min-w-0 flex-1 flex-col gap-2.5">
                                <span class="block overflow-hidden rounded-md border border-border"><KitPicture :src="`saas/layout-${option.value}`" /></span>
                                <span class="flex items-center justify-between gap-2"><span class="text-[0.9375rem] font-semibold">{{ option.label }}</span><span :class="[markClass, 'rounded-full', markLook(selected)]" aria-hidden="true"><Check class="size-3.5" /></span></span>
                            </span>
                        </template>
                    </XRadioCards>
                </section>
                <section class="flex flex-col gap-4">
                    <h3 :class="heading">Your project</h3>
                    <div class="divide-y divide-border rounded-card border border-border bg-card">
                        <div :class="rowClass">
                            <label :for="`${id}-name`" class="text-sm font-medium">Name</label>
                            <div class="w-55 max-sm:w-full"><XInput :id="`${id}-name`" v-model="picks.name" class="font-mono" spellcheck="false" autocomplete="off" autocapitalize="none" @blur="picks.name = projectName(picks.name)" /></div>
                        </div>
                        <div :class="rowClass">
                            <div class="text-sm"><p :id="`${id}-ids`" class="font-medium">IDs for new records</p><p class="text-muted-foreground">Numbers count up. UUIDs can’t be guessed.</p></div>
                            <div><XSelectButton v-model="picks.ids" :options="idChoices" :aria-labelledby="`${id}-ids`" /></div>
                        </div>
                        <div :class="rowClass">
                            <p :id="`${id}-indent`" class="text-sm font-medium">Indentation</p>
                            <div><XSelectButton v-model="picks.indent" :options="indentChoices" :aria-labelledby="`${id}-indent`" /></div>
                        </div>
                        <div class="px-4.5 py-3.5"><XSwitch v-model="picks.demo" reverse label="Demo data" hint="Sample people and projects to look around with." class="[&_label]:font-medium" /></div>
                    </div>
                </section>
            </template>

            <template v-else>
                <div class="flex flex-col gap-1.5">
                    <h3 :class="heading">Run this in your terminal</h3>
                    <p class="text-sm text-muted-foreground">It asks which coding agents you use, then makes the app in a new folder.</p>
                </div>
                <div class="overflow-hidden rounded-card border border-border bg-card">
                    <div class="border-b border-border p-2"><XSelectButton v-model="manager" aria-label="Package manager" :options="managerChoices" class="max-sm:flex max-sm:w-full max-sm:[&_button]:flex-1 max-sm:[&_button]:px-1" /></div>
                    <!-- Breaks between settings, and between words on phones. These stay inline, because an inline block loses the space at the end of a line when someone selects the text. -->
                    <p class="px-5.5 py-5 font-mono text-[0.9375rem] leading-[1.75] wrap-anywhere max-sm:px-4.5 max-sm:text-[0.8125rem]"><template v-for="(part, index) in command" :key="index">{{ index ? ' ' : '' }}<span :class="index > 0 && 'sm:whitespace-nowrap'"><template v-for="(word, at) in part.split(' ')" :key="at">{{ at ? ' ' : '' }}<span :class="word.length < 28 && 'whitespace-nowrap'">{{ word }}</span></template></span></template></p>
                </div>
                <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-10 gap-y-2.5 rounded-card border border-border bg-card px-4.5 py-4 text-sm">
                    <template v-for="item in chosen" :key="item.title">
                        <dt class="text-muted-foreground">{{ item.title }}</dt>
                        <dd class="flex items-center gap-2 font-medium"><BrandLogo v-if="item.logo" :name="item.logo" tile class="size-5.5" />{{ item.value }}</dd>
                    </template>
                </dl>
                <p class="text-sm text-muted-foreground">
                    You need PHP 8.3, Composer and Node 20.19 or newer. Then follow
                    <button type="button" :class="['rounded-sm text-foreground underline underline-offset-3', focusClass]" @click="$emit('guide', picks.billing === 'none' ? 'run' : picks.billing)">{{ picks.billing === 'none' ? 'the setup guide' : `the ${billingNames[picks.billing]} setup guide` }}</button>.
                </p>
            </template>
        </div>

        <template #footer>
            <div class="-mx-5 -mb-5 flex flex-1 items-center gap-2.5 border-t border-border px-5 py-4">
                <p v-if="step < 2" class="min-w-0 flex-1 text-sm text-muted-foreground max-sm:hidden">{{ summary }}</p>
                <XButton v-if="step > 0" severity="secondary" scheme="outline" :class="['max-sm:me-auto', step === 2 && 'sm:ms-auto']" @click="go(step - 1)">Back</XButton>
                <XButton v-if="step < 2" class="max-sm:ms-auto" @click="go(step + 1)">{{ step === 1 ? 'Get the command' : 'Next' }}</XButton>
                <XButton v-else class="min-w-44" @click="copy(command.join(' '), $event)"><template #leading><component :is="copied ? Check : Copy" class="size-4" :stroke-width="1.5" /></template>{{ copied ? 'Copied' : 'Copy command' }}</XButton>
                <span role="status" class="sr-only">{{ copied ? 'Copied' : '' }}</span>
            </div>
        </template>
    </XDialog>
</template>
