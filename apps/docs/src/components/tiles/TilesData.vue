<script setup lang="ts">
import { ChevronDown, ChevronsLeftRight, CircleCheck, FileText, ImageIcon, Lock, Pause, Play } from '@dunarc/icons';
import { XAvatar, XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XFlag } from '@/components/x/countries';
import { XKbd, XKbdGroup } from '@/components/x/kbd';
import MiniBars from '../../home/MiniBars.vue';
import { people as cast, foodPhotos, homePhotos, placePhotos, shopPhotos } from '../media';

defineProps<{ name: string }>();

const people = [cast.ada, cast.grace, cast.tunde];
const rows = [['Acme Ltd', 'Paid', 'success'], ['Northwind', 'Sent', 'info'], ['Blue Harbour', 'Overdue', 'danger']] as const;
</script>

<template>
    <span v-if="name === 'accordion'" class="w-3/4 text-start text-[0.8125rem]"><span class="flex items-center justify-between border-b border-border py-2.5 font-medium">Can I get a refund?<ChevronDown class="size-4 rotate-180" :stroke-width="1.5" /></span><span class="block py-2.5 text-muted-foreground">Yes, within 14 days.</span></span>
    <span v-else-if="name === 'address-card'" class="flex items-start gap-3 text-start"><XFlag code="NG" class="mt-1" /><span>12 Marina Road<br /><span class="text-muted-foreground">Lagos, Nigeria</span></span></span>
    <span v-else-if="name === 'asset-gallery'" class="flex gap-2.5 *:flex *:size-16 *:items-center *:justify-center *:rounded-lg *:border *:border-border *:bg-card"><span><ImageIcon class="size-5" :stroke-width="1.5" /></span><span><FileText class="size-5" :stroke-width="1.5" /></span></span>
    <XAvatarGroup v-else-if="name === 'avatar'" :people="people" />
    <span v-else-if="name === 'card'" class="flex w-3/5 flex-col gap-2.5 rounded-card border border-border bg-card p-4"><span class="text-start font-semibold">Team</span><span class="h-2 rounded-pill bg-border" /><span class="h-2 w-2/3 rounded-pill bg-border" /></span>
    <span v-else-if="name === 'chart'" class="block w-3/5"><MiniBars /></span>
    <span v-else-if="name === 'date-time'">6 Dec, 2026 at 9:30 AM</span>
    <span v-else-if="name === 'audio-player'" class="flex w-4/5 items-center gap-3 rounded-card border border-border bg-card p-3"><span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><Pause class="size-4" :stroke-width="1.5" /></span><span class="flex h-8 flex-1 items-center gap-[3px] *:flex-1 *:rounded-pill"><i v-for="(bar, index) in [40, 65, 50, 90, 70, 100, 55, 80, 45, 70, 95, 60, 35, 75, 50, 30]" :key="index" :class="index < 7 ? 'bg-foreground' : 'bg-border-strong'" :style="{ height: `${bar}%` }" /></span></span>
    <span v-else-if="name === 'playlist'" class="flex w-4/5 flex-col rounded-card border border-border bg-card p-1.5 text-start text-[0.8125rem] *:flex *:items-center *:gap-2.5 *:rounded-md *:px-2.5 *:py-1.5"><span><CircleCheck class="size-4" :stroke-width="1.5" />What you need</span><span class="bg-muted font-medium"><Play class="size-4" :stroke-width="1.5" />Photograph a home</span><span class="text-muted-foreground"><Lock class="size-4" :stroke-width="1.5" />Your first job</span></span>
    <span v-else-if="name === 'video-player'" class="relative h-28 w-4/5 overflow-hidden rounded-lg"><img :src="homePhotos.kitchen" alt="" class="size-full object-cover" /><span class="absolute top-1/2 left-1/2 flex size-10 -translate-1/2 items-center justify-center rounded-full bg-white text-black"><Play class="size-4.5" :stroke-width="1.5" /></span><span class="absolute inset-x-3 bottom-3 flex gap-0.5 *:h-1 *:rounded-pill"><span class="flex-2 bg-white" /><span class="flex-3 bg-white/45" /><span class="flex-2 bg-white/45" /></span></span>
    <span v-else-if="name === 'image-compare'" class="relative h-28 w-4/5 overflow-hidden rounded-lg"><img :src="homePhotos.livingRoom" alt="" class="size-full object-cover" /><img :src="homePhotos.livingRoomBefore" alt="" class="absolute inset-0 size-full object-cover [clip-path:inset(0_50%_0_0)]" /><span class="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white" /><span class="absolute top-1/2 left-1/2 flex size-7 -translate-1/2 items-center justify-center rounded-full bg-white text-black"><ChevronsLeftRight class="size-3.5" :stroke-width="1.5" /></span></span>
    <XKbdGroup v-else-if="name === 'kbd'"><XKbd>Ctrl</XKbd> + <XKbd>B</XKbd></XKbdGroup>
    <span v-else-if="name === 'kpi-period-tile'" class="text-start"><span class="flex items-center gap-1 text-muted-foreground">Sales today<ChevronDown class="size-3.5" :stroke-width="1.5" /></span><span class="text-[2rem] font-semibold tracking-tight">$420</span></span>
    <span v-else-if="name === 'kpi-tile'" class="rounded-card bg-primary px-5 py-4 text-start text-primary-foreground"><span class="block text-[0.8125rem]">Revenue</span><span class="text-2xl font-semibold tracking-tight">$12,480</span></span>
    <span v-else-if="name === 'media-library'" class="grid grid-cols-3 gap-2 *:size-14 *:overflow-hidden *:rounded-lg"><img v-for="src in [homePhotos.livingRoom, shopPhotos.watch, foodPhotos.jollof, placePhotos.lagosIsland, homePhotos.kitchen]" :key="src" :src="src" alt="" class="object-cover" /><span class="flex items-center justify-center border border-dashed border-border-strong bg-card"><ImageIcon class="size-5" :stroke-width="1.5" /></span></span>
    <span v-else-if="name === 'money'" class="text-[1.75rem] font-semibold tracking-tight">$1,250.00</span>
    <span v-else-if="name === 'person-preview'" class="flex items-center gap-3 rounded-card border border-border bg-card p-3.5 text-start"><XAvatar decorative colorful size="sm" name="Grace Nwosu" :src="cast.grace.src" /><span>Grace Nwosu<span class="block text-xs text-muted-foreground">Operations</span></span></span>
    <span v-else-if="name === 'simple-table'" class="w-3/4 text-[0.8125rem]"><span v-for="[item, total] in [['Design', '$2,400'], ['Hosting', '$180'], ['Support', '$320']]" :key="item" class="flex justify-between border-b border-border py-2"><span>{{ item }}</span>{{ total }}</span></span>
    <span v-else-if="name === 'terminal'" class="w-4/5 rounded-lg border border-border bg-card px-4 py-3 text-start font-mono text-xs leading-relaxed"><span class="block"><span class="text-success-ink">$</span> npm run deploy</span><span class="block text-muted-foreground">Uploading 46 files</span><span class="block text-success-ink">✓ Live at example.com</span></span>
    <span v-else-if="name === 'table'" class="w-4/5 text-[0.8125rem]"><span v-for="[customer, status, tone] in rows" :key="customer" class="flex items-center justify-between border-b border-border py-2"><span>{{ customer }}</span><XBadge :tone="tone">{{ status }}</XBadge></span></span>
</template>
