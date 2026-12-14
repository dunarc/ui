<script setup lang="ts">
import { ArrowDownLeft, ArrowUpRight, Coffee, FileText, Package, Plus } from '@dunarc/icons';
import { ref } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCard } from '@/components/x/card';
import { XDatePicker } from '@/components/x/date-picker';
import { XLoader, type XLoaderVariant } from '@/components/x/loaders';
import { XMoneyInput } from '@/components/x/money-input';
import { XProgress } from '@/components/x/progress';
import { XSelect } from '@/components/x/select';
import { XSelectButton } from '@/components/x/select-button';
import { XSwitch } from '@/components/x/switch';
import type { XNavIndicator } from '@/components/x/nav-menu';
import type { XThemeReveal } from '@/components/x/theme-toggle';
import PreviewChart from './PreviewChart.vue';
import PreviewMenu from './PreviewMenu.vue';
import PreviewWall from './PreviewWall.vue';
import { people as cast } from '../components/media';

defineProps<{ loader: XLoaderVariant; iconStyle: 'line' | 'duotone'; navIndicator: XNavIndicator; themeReveal: XThemeReveal }>();

const months = { Jul: 50, Aug: 69, Sep: 59, Oct: 83, Nov: 73, Dec: 100 };
const period = ref('month');
const periods = [{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }];

const team = ref([
    { ...cast.ada, role: 'Finance', on: true },
    { ...cast.grace, role: 'Operations', on: true },
    { ...cast.chioma, role: 'Research', on: false },
]);

const customer = ref('northwind');
const customers = [{ value: 'northwind', label: 'Northwind Traders' }, { value: 'acme', label: 'Acme Ltd' }, { value: 'harbour', label: 'Blue Harbour' }];
const amount = ref<number | null>(248000);
const due = ref('2026-12-24');
const reminder = ref(true);

const payments = [
    { name: 'Acme Ltd', when: 'Today, 09:41', amount: '+$1,250.00', status: 'Paid', ink: 'text-success-ink', icon: ArrowDownLeft },
    { name: 'Coffee and lunch', when: 'Yesterday', amount: '-$38.20', status: 'Paid', ink: 'text-success-ink', icon: Coffee },
    { name: 'Lagos Print House', when: '4 December', amount: '+$2,310.00', status: 'Overdue', ink: 'text-destructive-ink', icon: FileText },
    { name: 'Blue Harbour', when: '2 December', amount: '+$96.50', status: 'Pending', ink: 'text-warning-ink', icon: Package },
];
const goals = [{ name: 'New office', saved: '$42,000', target: '$60,000', percent: 70 }, { name: 'Equipment', saved: '$8,500', target: '$25,000', percent: 34 }];
const updates = [{ ...cast.grace, text: 'Approved your invoice', action: 'Open' }, { ...cast.ada, text: 'Left a comment', action: 'Reply' }];

const numberClass = 'text-[2.375rem] leading-tight font-semibold tracking-[-0.035em] [font-family:var(--heading-family,inherit)]';
</script>

<template>
    <PreviewWall>
        <div>
            <XCard title="Revenue">
                <template #actions><XBadge tone="success"><ArrowUpRight class="size-3" :stroke-width="2" aria-hidden="true" />18%</XBadge></template>
                <p :class="numberClass">$48,200</p>
                <p class="text-[0.8125rem] text-muted-foreground">$7,350 more than last month</p>
                <div class="mt-5 mb-4 flex h-42 items-end gap-2.5" role="img" aria-label="Revenue for each month from July to December">
                    <div v-for="(height, month) in months" :key="month" class="flex h-full flex-1 flex-col gap-2 text-center"><span class="flex flex-1 items-end"><span :class="['w-full rounded-sm', month === 'Dec' ? 'bg-chart' : 'bg-chart/30']" :style="{ height: `${height}%` }" /></span><span class="text-xs text-muted-foreground">{{ month }}</span></div>
                </div>
                <XSelectButton v-model="period" block size="sm" aria-label="Period" :options="periods" />
            </XCard>
            <XCard title="Team access" description="Choose who can send invoices.">
                <ul class="mb-5 flex flex-col gap-4">
                    <li v-for="person in team" :key="person.name" class="flex items-center gap-3 text-sm">
                        <XAvatar decorative :name="person.name" :src="person.src" /><span class="flex min-w-0 flex-1 flex-col"><span class="truncate font-medium">{{ person.name }}</span><span class="text-[0.8125rem] text-muted-foreground">{{ person.role }}</span></span><XSwitch v-model="person.on" :aria-label="`${person.name} can send invoices`" />
                    </li>
                </ul>
                <XButton block severity="secondary"><template #leading><Plus class="size-4" :stroke-width="1.5" /></template>Invite someone</XButton>
            </XCard>
            <XCard title="Visitors today"><p :class="[numberClass, 'mb-3']">1,284</p><PreviewChart class="h-24" /></XCard>
        </div>

        <div>
            <XCard title="New invoice" description="The customer gets it by email.">
                <div class="flex flex-col gap-4">
                    <XSelect v-model="customer" label="Customer" :options="customers" />
                    <XMoneyInput v-model="amount" label="Amount" currency="USD" />
                    <XDatePicker v-model="due" label="Due date" />
                    <XSwitch v-model="reminder" reverse label="Send a reminder" />
                    <div class="flex gap-2.5 *:flex-1 *:px-2"><XButton severity="secondary">Save draft</XButton><XButton>Send invoice</XButton></div>
                </div>
            </XCard>
            <XCard title="Storage">
                <p class="mb-3 flex justify-between text-[0.8125rem] text-muted-foreground">68 GB of 100 GB used<span class="font-medium text-foreground">68%</span></p>
                <XProgress label="Storage used" :value="68" class="mb-5" />
                <XButton block severity="neutral">Add more space</XButton>
            </XCard>
            <XCard>
                <ul class="flex flex-col divide-y divide-border *:py-3.5 *:first:pt-0 *:last:pb-0">
                    <li v-for="update in updates" :key="update.name" class="flex items-center gap-3 text-sm"><XAvatar decorative :name="update.name" :src="update.src" /><span class="flex min-w-0 flex-1 flex-col"><span class="truncate font-medium">{{ update.name }}</span><span class="truncate text-[0.8125rem] text-muted-foreground">{{ update.text }}</span></span><XButton size="xs" severity="neutral">{{ update.action }}</XButton></li>
                </ul>
            </XCard>
        </div>

        <div>
            <section class="flex flex-col rounded-card bg-primary p-6 text-primary-foreground">
                <p class="text-sm font-medium">Balance</p>
                <p :class="[numberClass, 'mt-2']">$24,830.50</p>
                <p class="mb-5 text-[0.8125rem]">Next payout on Friday</p>
                <div class="flex gap-2.5 *:flex-1"><XButton class="bg-primary-foreground text-primary hover:bg-primary-foreground/90">Withdraw</XButton><XButton class="border-primary-foreground/35 hover:bg-primary-foreground/10">Top up</XButton></div>
            </section>
            <XCard title="Recent payments">
                <ul class="flex flex-col divide-y divide-border *:py-3 *:first:pt-0 *:last:pb-0">
                    <li v-for="payment in payments" :key="payment.name" class="flex items-center gap-3 text-sm">
                        <span class="flex size-9.5 shrink-0 items-center justify-center rounded-md bg-muted"><component :is="payment.icon" class="size-4.5" :stroke-width="1.5" :duotone="iconStyle === 'duotone'" aria-hidden="true" /></span>
                        <span class="flex min-w-0 flex-1 flex-col"><span class="truncate font-medium">{{ payment.name }}</span><span class="text-[0.8125rem] text-muted-foreground">{{ payment.when }}</span></span>
                        <span class="flex flex-col items-end"><span class="font-medium tabular-nums">{{ payment.amount }}</span><span :class="['text-xs', payment.ink]">{{ payment.status }}</span></span>
                    </li>
                </ul>
            </XCard>
            <XCard><p class="flex items-center gap-3 text-sm"><XLoader size="sm" :variant="loader" class="text-primary-ink" /><span class="flex-1">Syncing with your bank</span><span class="text-[0.8125rem] text-muted-foreground">4 of 9</span></p></XCard>
            <XCard title="Need help?" description="Our team replies within one hour."><XButton block severity="secondary">Start a chat</XButton></XCard>
        </div>

        <div>
            <XCard title="Goals" description="Set for this year">
                <div class="flex flex-col gap-3">
                    <div v-for="goal in goals" :key="goal.name" class="flex flex-col gap-2.5 rounded-lg bg-muted p-3.5 text-[0.8125rem] text-muted-foreground"><p class="flex justify-between"><span class="text-sm font-medium text-foreground">{{ goal.name }}</span>{{ goal.percent }}%</p><XProgress class="bg-border" :label="goal.name" :value="goal.percent" /><p class="flex justify-between"><span>{{ goal.saved }}</span>{{ goal.target }}</p></div>
                </div>
            </XCard>
            <XCard title="Growth"><PreviewChart class="h-38" /></XCard>
            <PreviewMenu :indicator="navIndicator" :reveal="themeReveal" />
        </div>
    </PreviewWall>
</template>
