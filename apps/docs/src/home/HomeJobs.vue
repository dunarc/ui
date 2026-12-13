<script setup lang="ts">
import { ArrowRight, Bell, Compass, FileText, Menu, PanelRight, Search, Table } from '@dunarc/icons';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XKbd } from '@/components/x/kbd';
import { XSwitch } from '@/components/x/switch';
import JobCard from './JobCard.vue';
import MiniBars from './MiniBars.vue';
import MiniDonut from './MiniDonut.vue';
import MiniLine from './MiniLine.vue';
import { people as cast } from '../components/media';
</script>

<template>
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <JobCard title="Dashboards" text="Sidebar, number tiles, charts and gauges." href="/components#data-display">
            <span class="text-[1.1875rem] font-semibold">$48.2k</span><span><MiniLine class="h-12.5!" /></span><span><MiniDonut class="size-18!" /></span>
            <span><MiniBars class="h-12.5! w-4/5 gap-1!" /></span><span><XBadge tone="success">+12%</XBadge></span><span><PanelRight class="size-6.5" :stroke-width="1.5" /></span>
        </JobCard>
        <JobCard title="Forms" text="Inputs, phone, money, dates and validation." href="/components#form-fields">
            <span><span class="w-full rounded-md border border-border bg-card px-3 py-2 text-xs">ada@…</span></span><span><XSwitch :model-value="true" aria-label="Example" /></span><span><XCheckbox :model-value="true" aria-label="Example" /></span>
            <span class="tracking-[0.35em]">481•••</span><span><XButton size="sm">Save</XButton></span><span>₦125,000</span>
        </JobCard>
        <JobCard title="Tables and lists" text="Search, filters, sorting and bulk actions." href="/components/table">
            <span><Table class="size-6.5" :stroke-width="1.5" /></span><span><XBadge tone="success">Paid</XBadge></span><span><XBadge tone="danger">Overdue</XBadge></span>
            <span><Search class="size-5.5" :stroke-width="1.5" /></span><span><XCheckbox :model-value="true" aria-label="Example" /><XCheckbox :model-value="true" aria-label="Example" /></span><span>1 2 3 … 9</span>
        </JobCard>
        <JobCard title="Panels and menus" text="Drawers, sheets, dialogs, menus and toasts." href="/components#overlays">
            <span><PanelRight class="size-6.5" :stroke-width="1.5" /></span><span><Bell class="size-6" :stroke-width="1.5" /></span><span><XButton size="xs" severity="secondary">Cancel</XButton></span>
            <span><XKbd>Esc</XKbd></span><span class="items-end! pb-0!"><span class="h-11 w-7/10 rounded-t-lg bg-muted" /></span><span><XButton size="xs" severity="danger">Delete</XButton></span>
        </JobCard>
        <JobCard title="Navigation" text="Tabs, breadcrumbs, steps, search and pages." href="/components#navigation">
            <span>Home / Team</span><span class="gap-1!"><XKbd>⌘</XKbd><XKbd>K</XKbd></span><span><Compass class="size-6" :stroke-width="1.5" /></span>
            <span>Step 2 of 4</span><span><Menu class="size-6" :stroke-width="1.5" /></span><span><ArrowRight class="size-5.5" :stroke-width="1.5" /></span>
        </JobCard>
        <JobCard title="People and details" text="Avatars, statuses, money, dates and files." href="/components#data-display">
            <span><XAvatar size="sm" colorful decorative name="Ada Okafor" :src="cast.ada.src" /></span><span class="gap-0.5!"><XAvatar size="sm" colorful decorative name="Grace Nwosu" :src="cast.grace.src" /><XAvatar size="sm" colorful decorative name="Chioma Eze" :src="cast.chioma.src" /></span><span>$1,250.00</span>
            <span>6 Dec 2026</span><span><XBadge tone="success">Live</XBadge></span><span><FileText class="size-6" :stroke-width="1.5" /></span>
        </JobCard>
    </div>
</template>
