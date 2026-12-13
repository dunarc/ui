<script setup lang="ts">
import { Upload } from '@dunarc/icons';
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import type { XTone } from '@/components/x/lib/tone';
import { XOtpInput } from '@/components/x/otp-input';
import { XProgress } from '@/components/x/progress';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSwitch } from '@/components/x/switch';
import HomeCard from './HomeCard.vue';
import MiniBars from './MiniBars.vue';
import MiniCalendar from './MiniCalendar.vue';
import MiniDonut from './MiniDonut.vue';
import MiniLine from './MiniLine.vue';
import { people as cast } from '../components/media';

const invoices: { number: string; customer: string; status: string; tone: XTone; total: string }[] = [
    { number: 'INV-1034', customer: 'Acme Ltd', status: 'Paid', tone: 'success', total: '$125.00' },
    { number: 'INV-1033', customer: 'Northwind Traders', status: 'Sent', tone: 'info', total: '$840.00' },
    { number: 'INV-1032', customer: 'Lagos Print House', status: 'Overdue', tone: 'danger', total: '$2,310.00' },
    { number: 'INV-1031', customer: 'Blue Harbour', status: 'Draft', tone: 'neutral', total: '$96.50' },
];
const team = [
    { ...cast.ada, role: 'Engineering', on: true },
    { ...cast.grace, role: 'Operations', on: true },
    { ...cast.chioma, role: 'Research', on: false },
];
const plans = [
    { value: 'monthly', label: 'Monthly', description: 'Cancel at any time' },
    { value: 'yearly', label: 'Yearly', description: 'Two months free' },
];

const wall = useTemplateRef<HTMLElement>('wall');

/** --tilt goes from 1 to 0 as the wall scrolls up, which straightens it. */
function straighten(): void {
    const { top } = wall.value!.getBoundingClientRect();
    const start = top + window.scrollY;

    wall.value!.style.setProperty('--tilt', String(Math.max(0, Math.min(1, (top - 90) / Math.max(1, start - 90)))));
}

onMounted(() => {
    straighten();
    window.addEventListener('scroll', straighten, { passive: true });
    window.addEventListener('resize', straighten);
});

onBeforeUnmount(() => {
    window.removeEventListener('scroll', straighten);
    window.removeEventListener('resize', straighten);
});
</script>

<!-- Real components, but only to look at: inert keeps them out of the tab order and away from screen readers. -->
<template>
    <div
        ref="wall"
        inert
        class="mt-16 h-[clamp(35rem,57vw,51.25rem)] overflow-hidden [perspective:1700px] [--tilt:1] select-none motion-reduce:[--tilt:0]! mask-[linear-gradient(to_bottom,transparent,rgb(0_0_0/.08)_6%,rgb(0_0_0/.3)_13%,rgb(0_0_0/.65)_21%,#000_30%,#000_64%,transparent)]"
    >
        <div class="relative left-1/2 -ml-195 grid w-390 origin-[50%_38%] transform-[rotateX(calc(var(--tilt)*40deg))_rotateZ(calc(var(--tilt)*-20deg))_scale(calc(1+var(--tilt)*.12))] grid-cols-4 items-start gap-5 *:flex *:translate-y-[calc(var(--tilt)*var(--shift))] *:flex-col *:gap-5">
            <div class="[--shift:-90px]">
                <HomeCard title="Revenue"><template #aside><XBadge tone="success">+12%</XBadge></template><p class="text-3xl font-semibold tracking-tight">$12,480.00</p><MiniLine /></HomeCard>
                <HomeCard title="Sign in"><XInput label="Email" model-value="ada@example.com" autocomplete="off" /><XInput label="Password" model-value="••••••••••" autocomplete="off" /><XButton block>Sign in</XButton></HomeCard>
                <HomeCard><MiniCalendar /></HomeCard>
            </div>
            <div class="[--shift:30px]">
                <HomeCard title="Invoices">
                    <template #aside><XButton size="sm">New invoice</XButton></template>
                    <div class="text-[0.8125rem]">
                        <div v-for="invoice in invoices" :key="invoice.number" class="grid min-h-11.5 grid-cols-[4.5rem_minmax(0,1fr)_auto_5rem] items-center gap-3 border-t border-border"><span class="text-muted-foreground">{{ invoice.number }}</span><span class="truncate">{{ invoice.customer }}</span><XBadge :tone="invoice.tone">{{ invoice.status }}</XBadge><span class="text-end tabular-nums">{{ invoice.total }}</span></div>
                    </div>
                </HomeCard>
                <HomeCard title="Sources"><div class="flex items-center gap-5 text-[0.8125rem] text-foreground/80"><MiniDonut /><ul class="flex flex-col gap-2"><li>Search 44%</li><li>Referral 26%</li><li>Events 16%</li><li>Social 10%</li></ul></div></HomeCard>
                <HomeCard title="Invite a teammate"><p class="text-[0.8125rem] text-muted-foreground">They will get an email with a link.</p><XInput label="Email" model-value="grace@example.com" autocomplete="off" /><div class="grid grid-cols-2 gap-2.5"><XButton severity="secondary">Cancel</XButton><XButton>Send invite</XButton></div></HomeCard>
            </div>
            <div class="[--shift:-50px]">
                <HomeCard title="Verify your phone"><XInput label="Phone" model-value="+234 801 234 5678" autocomplete="off" /><XOtpInput aria-label="Code" model-value="481" /></HomeCard>
                <HomeCard title="Team"><div v-for="person in team" :key="person.name" class="flex items-center gap-2.5 text-sm"><XAvatar size="sm" colorful decorative :name="person.name" :src="person.src" /><span class="flex-1">{{ person.name }}<span class="block text-xs text-muted-foreground">{{ person.role }}</span></span><XSwitch :model-value="person.on" :aria-label="person.name" /></div></HomeCard>
                <HomeCard title="Invoices by state"><MiniBars /></HomeCard>
            </div>
            <div class="[--shift:70px]">
                <div class="flex flex-col gap-2.5 rounded-card bg-primary p-5 text-primary-foreground"><span class="text-sm">Sales this month</span><span class="text-[2.125rem] leading-tight font-semibold tracking-tight">$48,200</span><span class="text-[0.8125rem]">18% up from November</span></div>
                <HomeCard><div class="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-border-strong px-3 py-6.5 text-center"><Upload class="size-5.5" :stroke-width="1.5" /><p class="text-[0.9375rem] font-semibold">Drop files here</p><p class="text-[0.8125rem] text-muted-foreground">PDF or photo, up to 5 MB</p></div><XProgress label="Upload" :value="64" /></HomeCard>
                <HomeCard title="Choose a plan"><XRadioCards aria-label="Plan" :columns="1" model-value="yearly" :options="plans" /></HomeCard>
            </div>
        </div>
    </div>
</template>
