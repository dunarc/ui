<script setup lang="ts">
import { Bell } from '@dunarc/icons';
import { XLoader, type XLoaderVariant } from '@/components/x/loaders';
import { bases, fontFamily, textOn, type Base, type PrimaryText } from '../../../../packages/cli/src/theme';
import type { Setting } from './design';

/** A small picture of one choice. */
const props = defineProps<{ setting: Setting; value: string | number; /** Shown behind the text color. */ brand?: string; /** Corners of the box that stands for a style or height. */ radius?: number; /** A bigger picture, for the list of choices. */ large?: boolean }>();

const grey = (base: string): string => `hsl(${bases[base as Base][0]} ${bases[base as Base][1]}% 52%)`;
const box = 'box-border border-[1.5px] border-current';
</script>

<template>
    <!-- Menu lines in the list of choices: a small menu with a parent, three children and the current page highlighted. -->
    <span v-if="large && setting === 'navIndicator'" class="flex size-10 shrink-0 rounded-[0.625rem] bg-background ring-1 ring-border ring-inset" aria-hidden="true">
        <svg viewBox="0 0 40 40" class="size-full" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="5" y="6.5" width="5" height="5" rx="1.5" />
            <g fill="currentColor" stroke="none">
                <rect x="13" y="7.75" width="16" height="2.5" rx="1.25" />
                <rect x="13.5" y="20.5" width="22" height="9" rx="3" opacity="0.08" />
                <rect x="16" y="16.25" width="14" height="2.5" rx="1.25" opacity="0.35" />
                <rect x="16" y="23.75" width="12" height="2.5" rx="1.25" />
                <rect x="16" y="31.25" width="10" height="2.5" rx="1.25" opacity="0.35" />
            </g>
            <template v-if="value === 'line'">
                <path d="M7.5 14.5V35" opacity="0.35" />
                <path d="M7.5 21v8" />
            </template>
            <g v-else-if="value === 'dots'" fill="currentColor" stroke="none">
                <circle cx="8" cy="17.5" r="1.25" opacity="0.35" />
                <circle cx="8" cy="25" r="1.75" />
                <circle cx="8" cy="32.5" r="1.25" opacity="0.35" />
            </g>
            <template v-else-if="value === 'curve'">
                <path d="M7.5 15a2.5 2.5 0 0 0 2.5 2.5h2M7.5 25v5a2.5 2.5 0 0 0 2.5 2.5h2" opacity="0.35" />
                <path d="M7.5 14.5v8a2.5 2.5 0 0 0 2.5 2.5h2" />
            </template>
            <template v-else-if="value === 'arrow'">
                <path d="M7.5 17.5h4.5M10.5 16l1.5 1.5-1.5 1.5M7.5 25v7.5h4.5M10.5 31l1.5 1.5-1.5 1.5" opacity="0.35" />
                <path d="M7.5 14.5V25H12M10.5 23.5 12 25l-1.5 1.5" />
            </template>
            <path v-else d="M7.5 14.5v8a2.5 2.5 0 0 0 2.5 2.5h2M10.5 23.5 12 25l-1.5 1.5" />
        </svg>
    </span>
    <span v-else class="flex size-5.5 shrink-0 items-center justify-center" aria-hidden="true">
        <span v-if="['base', 'primary', 'chart'].includes(setting)" class="size-5 rounded-pill bg-foreground ring-1 ring-foreground/10 ring-inset" :style="value ? { background: setting === 'base' ? grey(String(value)) : String(value) } : {}" />
        <span v-else-if="setting === 'primaryText'" class="flex size-5 items-center justify-center rounded-pill bg-foreground text-[0.6875rem] font-semibold text-background ring-1 ring-foreground/10 ring-inset" :style="brand ? { background: brand, color: textOn(brand, value as PrimaryText) } : {}">A</span>
        <span v-else-if="setting === 'font' || setting === 'headingFont'" class="text-[1.0625rem] font-medium" :style="{ fontFamily: fontFamily(String(value)) }">Aa</span>
        <span v-else-if="setting === 'radius'" class="size-3.75 border-s-[1.5px] border-t-[1.5px] border-current" :style="{ borderTopLeftRadius: `${Number(value) * 0.6}px` }" />
        <span v-else-if="setting === 'height'" :class="['w-4.5 rounded-[4px]', box]" :style="{ height: `${(Number(value) - 24) / 2}px` }" />
        <span v-else-if="setting === 'density'" :class="['flex flex-col', value === 'compact' ? 'gap-0.5' : 'gap-1']"><i v-for="line in 3" :key="line" class="h-[1.5px] w-4 bg-current" /></span>
        <XLoader v-else-if="setting === 'loader'" size="sm" :variant="value as XLoaderVariant" />
        <!-- The path of a move: flat for none, a soft curve for subtle, and one that overshoots for full. -->
        <svg v-else-if="setting === 'motion'" viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path :d="value === 'none' ? 'M3 10h14' : value === 'full' ? 'M3 16C7 16 8 3 12 3s3 4 5 4' : 'M3 16C8 16 9 6 17 6'" />
        </svg>
        <Bell v-else-if="setting === 'iconStyle'" class="size-5" :stroke-width="1.5" :duotone="value === 'duotone'" />
        <!-- A parent and two children, the second one the current page: it and the path to it are in full ink, the rest faded, as in the menu. -->
        <svg v-else-if="setting === 'navIndicator'" viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 4h11" />
            <path d="M11 10.5h6" opacity="0.4" />
            <path d="M11 16.5h6" />
            <template v-if="value === 'line'">
                <path d="M4 7v11" opacity="0.4" />
                <path d="M4 14.5V18" />
            </template>
            <template v-else-if="value === 'dots'">
                <circle cx="4.5" cy="10.5" r="1" fill="currentColor" stroke="none" opacity="0.4" />
                <circle cx="4.5" cy="16.5" r="1.5" fill="currentColor" stroke="none" />
            </template>
            <template v-else-if="value === 'curve'">
                <path d="M4 8a2.5 2.5 0 0 0 2.5 2.5h2" opacity="0.4" />
                <path d="M4 7v7a2.5 2.5 0 0 0 2.5 2.5h2" />
            </template>
            <template v-else-if="value === 'arrow'">
                <path d="M4 10.5h4.5M7 9l1.5 1.5L7 12" opacity="0.4" />
                <path d="M4 7v9.5h4.5M7 15l1.5 1.5L7 18" />
            </template>
            <path v-else d="M4 7v7a2.5 2.5 0 0 0 2.5 2.5h2M7 15l1.5 1.5L7 18" />
        </svg>
        <!-- The new colour arriving the way the theme does: from a corner, from the left, faded in, or all at once. -->
        <svg v-else-if="setting === 'themeReveal'" viewBox="0 0 20 20" class="size-5" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="14" height="14" rx="3" />
            <path v-if="value === 'circle'" d="M3 11a8 8 0 0 1 8 6H6a3 3 0 0 1-3-3Z" fill="currentColor" stroke="none" />
            <path v-else-if="value === 'slide'" d="M6 3h4v14H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill="currentColor" stroke="none" />
            <rect v-else-if="value === 'fade'" x="3" y="3" width="14" height="14" rx="3" fill="currentColor" fill-opacity="0.35" stroke="none" />
            <rect v-else x="3" y="3" width="14" height="14" rx="3" fill="currentColor" stroke="none" />
        </svg>
        <span v-else :class="['h-3 w-5', box]" :style="{ borderRadius: `${Math.min(6, (props.radius ?? 0) * 0.4)}px` }" />
    </span>
</template>
