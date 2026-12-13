<script setup lang="ts">
import { XLoader, type XLoaderVariant } from '@/components/x/loaders';
import { bases, fontFamily, textOn, type Base, type PrimaryText } from '../../../../packages/cli/src/theme';
import type { Setting } from './design';

/** A small picture of one choice. */
const props = defineProps<{ setting: Setting; value: string | number; /** Shown behind the text color. */ brand?: string; /** Corners of the box that stands for a style or height. */ radius?: number }>();

const grey = (base: string): string => `hsl(${bases[base as Base][0]} ${bases[base as Base][1]}% 52%)`;
const box = 'box-border border-[1.5px] border-current';
</script>

<template>
    <span class="flex size-5.5 shrink-0 items-center justify-center" aria-hidden="true">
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
        <span v-else :class="['h-3 w-5', box]" :style="{ borderRadius: `${Math.min(6, (props.radius ?? 0) * 0.4)}px` }" />
    </span>
</template>
