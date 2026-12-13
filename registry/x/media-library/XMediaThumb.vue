<script setup lang="ts">
import { computed, ref } from 'vue';
import XPdfThumb from '@/components/x/asset-gallery/XPdfThumb.vue';
import { cn } from '@/components/x/lib/utils';
import { extensionOf, mediaKind } from './media';
import type { XMediaKind } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/** Only to look at: the tile or row around it names the file. */
const props = defineProps<{
    file: { name: string; url?: string | null; thumbUrl?: string | null; mime?: string; kind?: XMediaKind };
    /** A small square, such as in a list row. PDFs show an icon instead of their first page. */
    compact?: boolean;
}>();

const kind = computed(() => mediaKind(props.file));
const picture = computed(() => props.file.thumbUrl ?? (kind.value === 'image' ? props.file.url : null));
const broken = ref(false);
const extension = computed(() => extensionOf(props.file.name).toUpperCase());

/** Bars of a made-up waveform, the same for the same file. */
const bars = computed(() => {
    let seed = [...props.file.name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);

    return Array.from({ length: props.compact ? 5 : 16 }, () => {
        seed = (seed * 9301 + 49297) % 233280;

        return 25 + Math.round((seed / 233280) * 75);
    });
});

const pageTone: Partial<Record<XMediaKind, string>> = { pdf: 'bg-destructive text-destructive-foreground', word: 'bg-info text-info-foreground', excel: 'bg-success text-success-foreground' };
</script>

<template>
    <span :class="cn('x-media-thumb relative flex size-full items-center justify-center overflow-hidden bg-muted text-muted-foreground', compact ? 'rounded-md' : '')" aria-hidden="true">
        <img v-if="picture && !broken" :src="picture" alt="" loading="lazy" decoding="async" class="size-full object-cover" @error="broken = true" />
        <video v-else-if="kind === 'video' && file.url && !compact" :src="`${file.url}#t=0.1`" preload="metadata" muted playsinline tabindex="-1" class="pointer-events-none size-full object-cover" />
        <XIcon v-else-if="kind === 'video'" tone name="video" :class="compact ? 'size-4' : 'size-7'" />
        <span v-else-if="kind === 'audio'" class="flex h-1/2 items-center" :class="compact ? 'gap-px px-1.5' : 'gap-[6%] px-[12%]'">
            <i v-for="(height, index) in bars" :key="index" class="block rounded-full bg-current opacity-60" :class="compact ? 'w-0.5' : 'w-1'" :style="{ height: `${height}%` }" />
        </span>
        <template v-else-if="kind === 'pdf' && file.url && !compact">
            <XPdfThumb :url="file.url" />
        </template>
        <!-- Word, Excel and other files: a page with its type. -->
        <span v-else-if="!compact" class="relative flex aspect-[3/4] h-3/5 flex-col gap-[7%] rounded-sm border border-border bg-card p-[10%]">
            <i v-for="line in 6" :key="line" class="block h-[5%] rounded-full bg-border" :class="line === 6 && 'w-2/3'" />
            <span v-if="extension" :class="cn('absolute bottom-[8%] left-[-12%] rounded px-1.5 py-0.5 text-[0.625rem] leading-none font-semibold', pageTone[kind] ?? 'bg-foreground text-background')">{{ extension }}</span>
        </span>
        <XIcon v-else :name="kind === 'image' ? 'image' : 'fileText'" class="size-4" />
    </span>
</template>
