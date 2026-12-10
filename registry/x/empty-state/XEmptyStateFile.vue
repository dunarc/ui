<script setup lang="ts">
import type { Component } from 'vue';
import { cn } from '@/components/x/lib/utils';
import type { XEmptyStateFile, XEmptyStateFileVariant, XEmptyStateSize } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

defineProps<{ type: XEmptyStateFile; variant: XEmptyStateFileVariant; size: XEmptyStateSize }>();

const icons: Partial<Record<XEmptyStateFile, Component>> = { folder: xIcons.folder, image: xIcons.image, video: xIcons.video, audio: xIcons.audio, code: xIcons.code };
const primary = ['fill-primary text-primary-foreground', 'text-primary-ink'];
const info = ['fill-info text-info-foreground', 'text-info-ink'];
const success = ['fill-success text-success-foreground', 'text-success-ink'];
const warning = ['fill-warning text-warning-foreground', 'text-warning-ink'];
const danger = ['fill-destructive text-destructive-foreground', 'text-destructive-ink'];
/** On a solid page, then on a white one. */
const colors: Record<XEmptyStateFile, string[]> = { folder: primary, image: info, video: danger, audio: warning, code: primary, pdf: danger, doc: info, xls: success, csv: success, ppt: warning, txt: primary, zip: warning };
const sizeClass = { sm: 'size-20', md: 'size-24', lg: 'size-28' };
</script>

<template>
    <span :class="['flex shrink-0 items-center justify-center rounded-pill bg-muted', sizeClass[size]]">
        <span :class="cn('relative flex h-1/2 w-2/5 items-end justify-center', variant === 'solid' ? colors[type][0] : ['fill-card stroke-border-strong', variant === 'gray' ? 'text-muted-foreground' : colors[type][1]])">
            <svg viewBox="0 0 40 48" class="absolute inset-0 size-full [fill:inherit] [stroke:inherit] [stroke-linejoin:round]">
                <path d="M6 .500H27L39.500 13V42a5.500 5.500 0 0 1-5.500 5.500H6A5.500 5.500 0 0 1 .500 42V6A5.500 5.500 0 0 1 6 .500Z" />
                <path d="M27 .500V9a4 4 0 0 0 4 4H39.500Z" :class="variant === 'solid' ? 'fill-current opacity-35 stroke-none' : 'fill-muted'" />
            </svg>
            <XIcon :icon="icons[type]" v-if="icons[type]" class="relative mb-[22%] size-[42%] fill-none" :stroke-extra="0.5" />
            <span v-else class="relative mb-[18%] text-[0.6875rem] leading-none font-bold uppercase">{{ type }}</span>
        </span>
    </span>
</template>
