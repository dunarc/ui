<script setup lang="ts">
import { CalendarDate, type DateValue } from '@internationalized/date';
import { FileText, Inbox, Send } from '@dunarc/icons';
import type { DateRange } from 'reka-ui';
import { computed, h, ref, shallowRef, type Component, type FunctionalComponent } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import XDateCalendar from '@/components/x/date-picker/XDateCalendar.vue';
import { XEmptyState } from '@/components/x/empty-state';
import { XInput } from '@/components/x/input';
import type { XLoaderVariant } from '@/components/x/loaders';
import { XOtpInput } from '@/components/x/otp-input';
import { XPhoneInput } from '@/components/x/phone-input';
import { XProgress } from '@/components/x/progress';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSwitch } from '@/components/x/switch';
import type { XNavIndicator } from '@/components/x/nav-menu';
import type { XThemeReveal } from '@/components/x/theme-toggle';
import PreviewChart from './PreviewChart.vue';
import PreviewMenu from './PreviewMenu.vue';
import PreviewWall from './PreviewWall.vue';
import { people as cast } from '../components/media';

const props = defineProps<{ loader: XLoaderVariant; iconStyle: 'line' | 'duotone'; navIndicator: XNavIndicator; themeReveal: XThemeReveal }>();

/** The empty state reads the icon style from config.ts, so the preview hands it an icon that is already duotone. */
const duotoneInbox: FunctionalComponent = (_, { attrs }) => h(Inbox, { ...attrs, duotone: true });
const inbox = computed<Component>(() => (props.iconStyle === 'duotone' ? duotoneInbox : Inbox));

const otp = ref('482');
const plan = ref('yearly');
const plans = [{ value: 'monthly', label: 'Monthly, $12', description: 'Cancel at any time' }, { value: 'yearly', label: 'Yearly, $120', description: 'Two months free' }];

const month = shallowRef<DateValue>(new CalendarDate(2026, 12, 1));
const stay = shallowRef<DateRange>({ start: new CalendarDate(2026, 12, 9), end: new CalendarDate(2026, 12, 12) });

const email = ref('');
const name = ref('Ada Okafor');
const phone = ref('+2348012345678');
const alerts = ref({ email: true, text: false });
const people = [{ ...cast.grace, text: 'Shared a file with you', action: 'Open' }, { ...cast.chioma, text: 'Joined your team', action: 'View' }];

const numberClass = 'text-[2.375rem] leading-tight font-semibold tracking-[-0.035em] [font-family:var(--heading-family,inherit)]';
const fileClass = 'flex items-center gap-3 rounded-lg bg-muted p-3 text-sm [&>svg]:size-4.5 [&>svg]:shrink-0';
</script>

<template>
    <PreviewWall>
        <div>
            <XCard title="Check your email" description="Enter the code we sent to ada@example.com.">
                <XOtpInput v-model="otp" aria-label="Code" class="mb-4" />
                <XButton block loading :loader="loader">Checking the code</XButton>
                <p class="mt-4 text-center text-[0.8125rem] text-muted-foreground">Send a new code in 0:24</p>
            </XCard>
            <XCard title="Choose a plan"><XRadioCards v-model="plan" :columns="1" aria-label="Plan" :options="plans" class="mb-4" /><XButton block>Continue</XButton></XCard>
            <XCard title="Reviews"><p :class="numberClass">4.9</p><p class="mb-4 text-[0.8125rem] text-muted-foreground">From 320 customers this year</p><XProgress label="Happy customers" :value="94" /></XCard>
        </div>

        <div>
            <XCard title="Choose your dates">
                <div class="flex justify-center"><div><XDateCalendar v-model:month="month" range :value="stay" @pick="stay = $event as DateRange" /></div></div>
                <XButton block class="mt-4">Book</XButton>
            </XCard>
            <XCard><XEmptyState variant="compact" :icon="inbox" title="No messages yet" description="When a customer writes to you, the message shows here."><template #action><XButton severity="secondary"><template #leading><Send class="size-4" :stroke-width="1.5" /></template>Write a message</XButton></template></XEmptyState></XCard>
            <XCard title="Invite a teammate" description="They get an email with a link."><XInput v-model="email" type="email" aria-label="Email address" placeholder="Email address" autocomplete="off" class="mb-3" /><XButton block>Send invite</XButton></XCard>
        </div>

        <div>
            <XCard title="Visitors">
                <template #actions><XBadge>Last 30 days</XBadge></template>
                <p :class="numberClass">12,904</p>
                <p class="mb-4 text-[0.8125rem] text-muted-foreground">2,180 more than in November</p>
                <PreviewChart class="h-35" />
            </XCard>
            <XCard title="Upload files">
                <div class="flex flex-col gap-3">
                    <div :class="fileClass"><FileText :stroke-width="1.5" :duotone="iconStyle === 'duotone'" aria-hidden="true" /><div class="flex flex-1 flex-col gap-2"><p class="flex justify-between font-medium">contract.pdf<span class="font-normal text-muted-foreground">72%</span></p><XProgress size="sm" class="bg-border" label="Uploading contract.pdf" :value="72" /></div></div>
                    <div :class="fileClass"><FileText :stroke-width="1.5" :duotone="iconStyle === 'duotone'" aria-hidden="true" /><p class="flex flex-1 flex-col font-medium">logo.svg<span class="text-[0.8125rem] font-normal text-muted-foreground">24 KB</span></p><XBadge tone="success">Done</XBadge></div>
                </div>
            </XCard>
            <XCard>
                <ul class="flex flex-col divide-y divide-border *:py-3.5 *:first:pt-0 *:last:pb-0">
                    <li v-for="person in people" :key="person.name" class="flex items-center gap-3 text-sm"><XAvatar decorative :name="person.name" :src="person.src" /><span class="flex min-w-0 flex-1 flex-col"><span class="truncate font-medium">{{ person.name }}</span><span class="truncate text-[0.8125rem] text-muted-foreground">{{ person.text }}</span></span><XButton size="xs" severity="neutral">{{ person.action }}</XButton></li>
                </ul>
            </XCard>
        </div>

        <div>
            <XCard title="Your profile"><div class="flex flex-col gap-4"><XInput v-model="name" label="Full name" autocomplete="off" /><XPhoneInput v-model="phone" label="Phone" /><XButton block>Save changes</XButton></div></XCard>
            <XCard title="Alerts"><div class="flex flex-col gap-4"><XSwitch v-model="alerts.email" reverse label="Email" /><XSwitch v-model="alerts.text" reverse label="Text message" /></div></XCard>
            <PreviewMenu :indicator="navIndicator" :reveal="themeReveal" />
        </div>
    </PreviewWall>
</template>
