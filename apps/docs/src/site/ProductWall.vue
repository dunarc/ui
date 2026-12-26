<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XProgress } from '@/components/x/progress';
import { XSwitch } from '@/components/x/switch';
import { people as cast } from '../components/media';

const bars = [34, 52, 44, 68, 60, 86, 100];
const bitClass = 'rounded-lg border border-border bg-card px-3 py-2.75 text-xs';
const rowClass = [bitClass, 'flex items-center justify-between gap-2'];
</script>

<!-- A tilted wall of components for the Products menu. Its columns move apart when the card is hovered. -->
<template>
    <div class="absolute inset-0 mask-b-from-60%">
        <div
            :class="[
                'absolute -top-17.5 left-3.5 flex -rotate-9 gap-2.5 *:flex *:shrink-0 *:flex-col *:gap-2.5 *:transition-transform *:duration-700',
                'group-hover:odd:*:-translate-y-3.5 group-hover:even:*:translate-y-3.5 motion-reduce:*:transform-none',
            ]"
        >
            <div class="mt-4.5 w-33">
                <div :class="bitClass">Sales<p class="text-[1.0625rem] leading-snug font-semibold tracking-tight">₦4.82m</p></div>
                <div :class="[bitClass, 'flex h-19 items-end gap-1.25']"><span v-for="height in bars" :key="height" class="flex-1 rounded-t-[4px] bg-chart-1" :style="{ height: `${height}%` }" /></div>
                <XButton block size="sm">Save changes</XButton>
            </div>
            <div class="w-37.5">
                <div :class="rowClass">Wi-Fi<XSwitch size="sm" :model-value="true" aria-label="Example" /></div>
                <div :class="rowClass">Invoice 1042<XBadge tone="success">Paid</XBadge></div>
                <div :class="bitClass">
                    <p class="mb-1.25 font-medium">December</p>
                    <div class="grid grid-cols-7 gap-0.5 text-[0.625rem]"><span v-for="day in 21" :key="day" :class="['flex h-4.25 items-center justify-center rounded-[0.375rem]', day === 11 && 'bg-primary text-primary-foreground']">{{ day + 6 }}</span></div>
                </div>
                <div :class="rowClass">Email me<XSwitch size="sm" :model-value="true" aria-label="Example" /></div>
            </div>
            <div class="mt-7.5 w-37.5">
                <div :class="rowClass"><XAvatarGroup size="xs" :people="[cast.ada, cast.tunde, cast.zainab]" /><span class="text-muted-foreground">3 editing</span></div>
                <div :class="bitClass">
                    <p class="mb-1.75">Enter the code</p>
                    <div class="flex gap-1.25"><span v-for="(digit, index) in ['4', '8', '2', '']" :key="index" :class="['flex h-7.5 w-6.5 items-center justify-center rounded-sm border font-medium', digit ? 'border-border' : 'border-foreground']">{{ digit }}</span></div>
                </div>
                <div :class="[bitClass, 'text-muted-foreground']">Search customers</div>
                <XButton block size="sm" severity="danger">Delete</XButton>
            </div>
            <div class="mt-1.5 w-30">
                <XButton block size="sm" severity="secondary">Cancel</XButton>
                <div :class="bitClass"><XProgress label="Storage" :value="64" /></div>
                <div :class="[bitClass, 'flex items-center gap-2']"><Check class="size-4" :stroke-width="1.5" />Saved</div>
                <div :class="[bitClass, 'text-muted-foreground']">Visitors<p class="text-[1.0625rem] leading-snug font-semibold tracking-tight text-foreground">12,480</p></div>
            </div>
        </div>
    </div>
</template>
