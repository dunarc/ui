<script setup lang="ts">
import { ArrowRight, ChevronLeft, ChevronRight } from '@dunarc/icons';
import uses from 'virtual:icon-uses';
import { computed } from 'vue';
import { XBadge } from '@/components/x/badge';
import { XBottomSheet } from '@/components/x/bottom-sheet';
import { XButton } from '@/components/x/button';
import { XCode } from '@/components/x/code-block';
import { groupOf, iconHref, look, svgCode, svgFileName, vueCode, type IconInfo } from './data';
import IconActions from './IconActions.vue';
import IconGlyph from './IconGlyph.vue';

const open = defineModel<boolean>('open', { required: true });

const props = defineProps<{ icon: IconInfo }>();

const emit = defineEmits<{ step: [by: number] }>();

const files = computed(() => [
    { filename: `${props.icon.name}.vue`, code: vueCode(props.icon, look), lang: 'vue' as const },
    { filename: svgFileName(props.icon, look), code: svgCode(props.icon, look), lang: 'html' as const },
]);

/** The components that draw it, as the icon map lists them. */
const usedIn = computed(() => {
    const where = [...new Set((uses[props.icon.name] ?? []).flatMap((use) => use.where.replace(/, and more$/, '').split(', ').map((part) => part.replace(/ \(.*\)$/, ''))))];

    return where.length > 4 ? `${where.slice(0, 4).join(', ')} and more` : where.join(', ').replace(/, ([^,]*)$/, ' and $1');
});

const sizes = [16, 20, 24, 32, 48];
</script>

<template>
    <XBottomSheet v-model:open="open" :title="icon.name" size="lg">
        <div class="grid gap-6 pt-1 md:grid-cols-[12rem_minmax(0,1fr)] lg:grid-cols-[13rem_minmax(0,1fr)_12.5rem]">
            <div class="flex aspect-square items-center justify-center rounded-card border border-border bg-background icon-grid max-md:aspect-[2/1]" :style="{ color: look.color || undefined }">
                <IconGlyph :icon="icon" :duotone="look.duotone" :stroke="look.stroke" :color="look.color" class="size-30 max-md:size-24" />
            </div>

            <div class="flex min-w-0 flex-col gap-4">
                <div class="flex flex-wrap items-center gap-2">
                    <XBadge>{{ groupOf(icon).label }}</XBadge>
                    <XBadge tone="success">Free</XBadge>
                    <span v-for="tag in icon.tags.slice(0, 5)" :key="tag" class="rounded-pill bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">{{ tag }}</span>
                </div>
                <div class="flex items-end gap-5" :style="{ color: look.color || undefined }">
                    <div v-for="size in sizes" :key="size" class="flex flex-col items-center gap-1.5">
                        <IconGlyph :icon="icon" :duotone="look.duotone" :stroke="look.stroke" :color="look.color" :style="{ width: `${size}px`, height: `${size}px` }" />
                        <span class="font-mono text-xs text-muted-foreground">{{ size }}</span>
                    </div>
                </div>
                <p v-if="usedIn" class="text-sm text-muted-foreground">Used inside {{ usedIn }}.</p>
                <XCode :files="files" :line-numbers="false" />
            </div>

            <div class="flex flex-col gap-2 md:col-span-2 lg:col-span-1">
                <IconActions :icon="icon" />
                <XButton as-child severity="secondary" scheme="ghost">
                    <RouterLink :to="iconHref(icon)">Open the {{ icon.name }} page<ArrowRight class="size-4" /></RouterLink>
                </XButton>
                <div class="mt-auto flex justify-end gap-1 pt-2">
                    <XButton icon severity="neutral" scheme="ghost" aria-label="Previous icon" @click="emit('step', -1)"><ChevronLeft class="size-4.5" /></XButton>
                    <XButton icon severity="neutral" scheme="ghost" aria-label="Next icon" @click="emit('step', 1)"><ChevronRight class="size-4.5" /></XButton>
                </div>
            </div>
        </div>
    </XBottomSheet>
</template>
