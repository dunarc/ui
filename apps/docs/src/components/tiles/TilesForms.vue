<script setup lang="ts">
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Close, ImageIcon, LayoutGrid, Minus, PenLine, Plus, Square, Upload, User } from '@dunarc/icons';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XFlag } from '@/components/x/countries';
import { XSwitch } from '@/components/x/switch';
import TileField from './TileField.vue';
import { people as cast } from '../media';

defineProps<{ name: string }>();

const radio = 'flex size-5 shrink-0 items-center justify-center rounded-pill border border-border-strong';
</script>

<template>
    <span v-if="name === 'autocomplete'" class="flex w-3/5 flex-col gap-1.5 text-start text-[0.8125rem]"><span class="flex h-9 items-center rounded-lg border border-border bg-card px-3">La</span><span class="flex flex-col rounded-lg border border-border bg-card p-1"><span class="rounded-md bg-muted px-2.5 py-1.5"><b class="font-semibold">La</b>gos</span><span class="px-2.5 py-1.5"><b class="font-semibold">La</b>usanne</span></span></span>
    <span v-else-if="name === 'avatar-field'" class="flex items-center gap-3.5"><XAvatar decorative colorful size="lg" name="Ada Okafor" :src="cast.ada.src" /><XButton size="xs" severity="secondary">Change</XButton></span>
    <XButton v-else-if="name === 'button'">Save changes</XButton>
    <span v-else-if="name === 'button-group'" class="flex rounded-lg border border-border bg-card font-medium *:px-3.5 *:py-2.5"><span>Day</span><span class="border-x border-border">Week</span><span>Month</span></span>
    <span v-else-if="name === 'checkbox'" class="flex items-center gap-2.5"><XCheckbox :model-value="true" aria-label="Example" />I agree</span>
    <span v-else-if="name === 'emoji-picker'" class="grid grid-cols-5 rounded-card border border-border bg-card p-2 text-xl *:flex *:size-9 *:items-center *:justify-center *:rounded-md"><span v-for="emoji in ['😀', '😍', '🥳', '🤔', '😎', '👋', '👏', '🙏', '🎉', '🔥']" :key="emoji" :class="emoji === '🥳' && 'bg-muted'">{{ emoji }}</span></span>
    <TileField v-else-if="name === 'color-picker'" label="Color" value="#0F766E"><span class="size-5 rounded-sm bg-[#0f766e]" /></TileField>
    <span v-else-if="name === 'combobox'" class="w-3/5 rounded-card border border-border bg-card p-1.5 text-start text-[0.8125rem]"><span class="block px-2.5 py-1.5 text-muted-foreground">Search</span><span class="block rounded-md bg-muted px-2.5 py-1.5">Sales</span><span class="block px-2.5 py-1.5">Support</span></span>
    <span v-else-if="name === 'countries'" class="flex gap-3"><XFlag v-for="code in ['NG', 'GB', 'JP']" :key="code" :code="code" class="h-6 w-9" /></span>
    <TileField v-else-if="name === 'country-select'" label="Country" value="Nigeria"><XFlag code="NG" /></TileField>
    <LayoutGrid v-else-if="name === 'date-picker'" class="size-7.5" :stroke-width="1.5" />
    <span v-else-if="name === 'field'" class="flex w-4/5 flex-col gap-2 text-start text-[0.8125rem]"><span class="font-medium">Label</span><span class="h-9 rounded-lg border border-dashed border-border-strong" /><span class="text-muted-foreground">Hint</span></span>
    <span v-else-if="name === 'file-picker'" class="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-border-strong px-8 py-5"><Upload class="size-5" :stroke-width="1.5" />Drop files here</span>
    <span v-else-if="name === 'form'" class="flex w-3/5 flex-col gap-2.5"><span class="h-8 rounded-md border border-border bg-card" /><span class="h-8 rounded-md border border-border bg-card" /><XButton size="xs" block>Save</XButton></span>
    <TileField v-else-if="name === 'input'" label="Email" value="ada@example.com" />
    <TileField v-else-if="name === 'mask-input'" label="Card number"><span class="tabular-nums">4242 42<span class="text-muted-foreground">__ ____</span></span></TileField>
    <span v-else-if="name === 'media-picker'" class="flex gap-2.5"><span v-for="tone in ['bg-chart-1', 'bg-chart-3', 'bg-chart-4']" :key="tone" :class="['flex size-14 items-center justify-center rounded-lg text-white', tone]"><ImageIcon class="size-5" :stroke-width="1.5" /></span></span>
    <TileField v-else-if="name === 'money-input'" label="Price" value="$1,250.00" />
    <span v-else-if="name === 'number-field'" class="flex h-11.5 items-center gap-6 rounded-lg border border-border bg-card px-3.5"><Minus class="size-4" :stroke-width="1.5" />2<Plus class="size-4" :stroke-width="1.5" /></span>
    <span v-else-if="name === 'otp-input'" class="flex gap-1.5"><span v-for="digit in '4812'" :key="digit" class="flex h-10 w-8.5 items-center justify-center rounded-[0.625rem] border border-border bg-card">{{ digit }}</span></span>
    <span v-else-if="name === 'password'" class="flex w-4/5 flex-col gap-2.5 text-start"><span class="flex h-11.5 items-center rounded-lg border border-border bg-card px-3.5 tracking-[0.2em]">••••••••••</span><span class="flex gap-1"><span v-for="bar in 4" :key="bar" :class="['h-1 flex-1 rounded-pill', bar < 4 ? 'bg-info-ink' : 'bg-muted']" /></span></span>
    <TileField v-else-if="name === 'phone-input'" label="Phone" value="+234 801 234 5678" />
    <span v-else-if="name === 'radio-cards'" class="flex gap-2.5"><span class="flex flex-col gap-2 rounded-lg border border-primary-ink bg-card p-3.5 text-start"><User class="size-4.5" :stroke-width="1.5" />Personal</span><span class="flex flex-col gap-2 rounded-lg border border-border bg-card p-3.5 text-start"><LayoutGrid class="size-4.5" :stroke-width="1.5" />Business</span></span>
    <span v-else-if="name === 'radio-group'" class="flex flex-col gap-3"><span class="flex items-center gap-2.5"><span :class="[radio, 'border-primary bg-primary']"><span class="size-2 rounded-pill bg-primary-foreground" /></span>Yearly</span><span class="flex items-center gap-2.5"><span :class="radio" />Monthly</span></span>
    <TileField v-else-if="name === 'select'" label="Status"><span class="flex-1">Open</span><ChevronDown class="size-4" :stroke-width="1.5" /></TileField>
    <span v-else-if="name === 'select-button'" class="flex rounded-lg bg-muted p-1 text-[0.8125rem] font-medium"><span class="rounded-md bg-card px-3.5 py-2">7 days</span><span class="px-3.5 py-2 text-muted-foreground">30 days</span></span>
    <span v-else-if="name === 'slider'" class="relative h-1.5 w-3/5 rounded-pill bg-border"><span class="absolute inset-y-0 start-0 w-3/5 rounded-pill bg-primary-ink" /><span class="absolute start-3/5 top-1/2 size-5 -translate-1/2 rounded-pill border-2 border-primary-ink bg-background" /></span>
    <XSwitch v-else-if="name === 'switch'" :model-value="true" aria-label="Example" />
    <span v-else-if="name === 'signature-pad'" class="relative flex h-24 w-4/5 items-center justify-center rounded-lg border border-border bg-card"><span class="absolute inset-x-4 bottom-6 border-b border-dashed border-border-strong" /><img src="/signature.svg" alt="" class="relative h-14 dark:invert" /></span>
    <span v-else-if="name === 'textarea'" class="h-22 w-4/5 rounded-lg border border-border bg-card p-3.5 text-start text-muted-foreground">Write a note</span>
    <TileField v-else-if="name === 'user-select'" label="Manager" value="Ada Okafor"><XAvatar decorative colorful size="xs" name="Ada Okafor" :src="cast.ada.src" /></TileField>
    <span v-else-if="name === 'value-stepper'" class="flex items-center gap-4"><ChevronLeft class="size-4" :stroke-width="1.5" />December 2026<ChevronRight class="size-4" :stroke-width="1.5" /></span>
    <span v-else-if="name === 'image-markup'" class="flex w-4/5 flex-col overflow-hidden rounded-lg border border-border bg-card">
        <span class="relative flex h-20 items-end gap-2 bg-muted px-4 pb-2.5"><span v-for="(height, index) in [40, 60, 50, 85, 55]" :key="index" class="flex-1 rounded-t-sm bg-border-strong" :style="{ height: `${height}%` }" /><span class="absolute top-2 left-[52%] h-11 w-16 rounded-[50%] border-2 border-[#ef4444]" /></span>
        <span class="flex items-center gap-1 px-2 py-1.5"><span class="flex size-7 items-center justify-center rounded-md bg-foreground text-background"><PenLine class="size-3.5" :stroke-width="1.5" /></span><span class="flex size-7 items-center justify-center"><ArrowUpRight class="size-3.5" :stroke-width="1.5" /></span><span class="flex size-7 items-center justify-center"><Square class="size-3.5" :stroke-width="1.5" /></span><span class="ms-auto me-1 size-4 rounded-full bg-[#ef4444]" /></span>
    </span>
    <span v-else-if="name === 'voice-input'" class="flex w-4/5 items-center gap-3 rounded-pill border border-border bg-card p-1.5 ps-3.5"><Close class="size-4 text-muted-foreground" :stroke-width="1.5" /><span class="flex h-8 flex-1 items-center justify-center gap-0.75"><span v-for="(height, index) in [6, 12, 20, 10, 26, 16, 30, 22, 12, 28, 18, 8, 24, 14, 20, 10]" :key="index" class="w-0.75 rounded-full bg-foreground" :style="{ height: `${height}px` }" /></span><span class="text-xs text-muted-foreground tabular-nums">0:07</span><span class="flex size-8 items-center justify-center rounded-pill bg-primary text-primary-foreground"><Check class="size-4" :stroke-width="1.75" /></span></span>
</template>
