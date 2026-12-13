<script setup lang="ts">
import { CircleHelp, FileText, LayoutDashboard, Settings, TrendingUp, Users, Wallet } from '@dunarc/icons';
import { ref } from 'vue';
import { XAppLogo } from '@/components/x/app-logo';
import { XAvatar } from '@/components/x/avatar';
import { XBreadcrumb } from '@/components/x/breadcrumb';
import { XCard } from '@/components/x/card';
import { XBarChart, XDonutChart, XLineChart } from '@/components/x/chart';
import { XCommandPalette, XSearchTrigger } from '@/components/x/command';
import { XConfirmHost } from '@/components/x/confirm';
import { XEmptyOverlay } from '@/components/x/empty-overlay';
import { XKpiPeriodTile } from '@/components/x/kpi-period-tile';
import { XKpiTile } from '@/components/x/kpi-tile';
import { XGridContainer } from '@/components/x/grid-container';
import { formatMoney } from '@/components/x/money';
import { XSidebar, type XNavGroup } from '@/components/x/sidebar';
import { XSkeleton } from '@/components/x/skeleton';
import { XThemeToggle } from '@/components/x/theme-toggle';
import { XToaster } from '@/components/x/toast';
import { XHeading } from '@/components/x/typography';
import { defaultTheme, themeRules } from '../../../../packages/cli/src/theme';
import { months } from './data';
import InvoiceTable from './InvoiceTable.vue';
import { people as cast } from '../components/media';

document.head.appendChild(document.createElement('style')).textContent = themeRules({ ...defaultTheme, preset: location.search.includes('gold') ? 'gold' : location.search.includes('red') ? 'red' : 'neutral' });

const groups: XNavGroup[] = [
    { items: [{ label: 'Dashboard', href: '/?dashboard', icon: LayoutDashboard }, { label: 'Invoices', href: '/invoices', icon: FileText, badge: 4 }, { label: 'Customers', href: '/customers', icon: Users }] },
    { label: 'Account', items: [{ label: 'Settings', icon: Settings, children: [{ label: 'Profile', href: '/settings/profile' }, { label: 'Team', href: '/settings/team' }] }, { label: 'Help', href: 'https://example.com', icon: CircleHelp, external: true }] },
];

const searching = ref(false);
const period = ref('month');
const amounts: Record<string, number> = { today: 42000, month: 1248000 };
const compact = (value: number) => formatMoney(value, 'USD', true);
</script>

<template>
    <XSidebar :groups="groups" current="/">
        <template #logo="{ collapsed }"><XAppLogo v-if="!collapsed" href="/" /><span v-else class="text-lg font-semibold">Y</span></template>
        <template #header>
            <XBreadcrumb class="hidden sm:block" :items="[{ title: 'Home', href: '/' }, { title: 'Dashboard' }]" />
            <XSearchTrigger class="ml-auto h-10 max-w-64" @click="searching = true" />
        </template>
        <template #footer="{ collapsed }">
            <div class="flex flex-col gap-3"><XThemeToggle v-if="!collapsed" block /><div class="flex items-center gap-3 px-2"><XAvatar name="Ada Okafor" :src="cast.ada.src" size="sm" :decorative="!collapsed" /><span v-if="!collapsed" class="truncate text-sm font-medium">Ada Okafor</span></div></div>
        </template>

        <div class="mx-auto flex max-w-7xl flex-col gap-6">
            <XHeading size="h1">Dashboard</XHeading>
            <XGridContainer :columns="4" column-gap="16px" row-gap="16px">
                <XKpiPeriodTile v-model:period="period" variant="hero" href="/sales" :icon="Wallet" :value="formatMoney(amounts[period]!, 'USD')" :periods="[{ value: 'today', label: 'Sales today' }, { value: 'month', label: 'Sales this month' }]" />
                <XKpiTile label="Customers" :value="128" :icon="Users" :trend="{ direction: 'up', label: '12% from last month' }" />
                <XKpiTile label="Refunds" :value="3" :trend="{ direction: 'up', label: '2 more', good: false }" hint="this week" />
                <XKpiTile label="Average payment time" value="9 days" :trend="{ direction: 'flat', label: 'No change' }" />
            </XGridContainer>
            <div class="grid gap-6 lg:grid-cols-3 *:min-w-0">
                <XCard class="lg:col-span-2" title="Revenue" description="Paid invoices, by month"><XLineChart area :height="300" label="Revenue by month" x="month" :data="months" :series="[{ key: 'paid', label: 'Paid' }]" :format="(value) => formatMoney(value, 'USD')" :format-axis="compact" /></XCard>
                <XCard title="Sources"><XDonutChart label="Customers by source" :items="[{ label: 'Search', value: 58 }, { label: 'Referral', value: 34 }, { label: 'Events', value: 21 }, { label: 'Social', value: 15 }]" /></XCard>
                <XCard title="Invoices by state"><XBarChart stacked label="Invoices by state" x="month" :data="months" :series="[{ key: 'paid', label: 'Paid' }, { key: 'due', label: 'Due' }, { key: 'refunded', label: 'Refunded' }]" :format="compact" :format-axis="compact" /></XCard>
                <XCard title="Paid and due"><XBarChart label="Paid and due" x="month" :data="months.slice(-5)" :series="[{ key: 'paid', label: 'Paid' }, { key: 'due', label: 'Due' }]" :format="compact" :format-axis="compact" /></XCard>
                <XCard title="Forecast"><XEmptyOverlay :icon="TrendingUp" title="No forecast yet" description="It appears after three months of sales."><div class="grid gap-3"><XSkeleton v-for="row in 6" :key="row" shape="block" class="h-9" /></div></XEmptyOverlay></XCard>
            </div>
            <InvoiceTable />
        </div>
    </XSidebar>
    <XCommandPalette v-model:open="searching" :items="[{ value: 'invoices', label: 'Invoices', group: 'Pages', icon: FileText, href: '/invoices' }, { value: 'customers', label: 'Customers', group: 'Pages', icon: Users }, { value: 'new', label: 'New invoice', group: 'Actions', description: 'Create and send an invoice', shortcut: ['N'] }]" />
    <XToaster />
    <XConfirmHost />
</template>
