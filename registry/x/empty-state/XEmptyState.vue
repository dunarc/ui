<script setup lang="ts">
import { computed } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import type { XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import type { XEmptyStateAvatar, XEmptyStateAvatarLayout, XEmptyStateFile, XEmptyStateFileVariant, XEmptyStateIconVariant, XEmptyStateIllustration, XEmptyStatePattern as Pattern, XEmptyStateSize } from './types';
import XEmptyStateAvatars from './XEmptyStateAvatars.vue';
import XEmptyStateFileIcon from './XEmptyStateFile.vue';
import XEmptyStateIcon from './XEmptyStateIcon.vue';
import XEmptyStateDrawing from './XEmptyStateIllustration.vue';
import XEmptyStatePattern from './XEmptyStatePattern.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        title: string;
        /** Use a heading, such as h2, when it is the title of a page or section. */
        titleAs?: string;
        description?: string;
        /** Small line above the title. */
        eyebrow?: string;
        icon?: Component;
        /** The box around the icon. */
        iconVariant?: XEmptyStateIconVariant;
        /** The colour of the icon. */
        tone?: XTone;
        /** A drawing, with the icon on it. */
        illustration?: XEmptyStateIllustration;
        /** A file, in place of the icon. */
        file?: XEmptyStateFile;
        fileVariant?: XEmptyStateFileVariant;
        /** People or apps around the icon. Only to look at, so screen readers skip them. */
        avatars?: XEmptyStateAvatar[];
        /** `rings` and `row` go around the icon, `grid` takes its place. */
        avatarLayout?: XEmptyStateAvatarLayout;
        /** Faint lines behind the icon. */
        pattern?: Pattern;
        patternSize?: XEmptyStateSize;
        /** Follows the variant when left out. */
        size?: XEmptyStateSize;
        /** default for a page, compact for a card, panel for a dashed box, widget for a small tile, fill for the full height. */
        variant?: 'default' | 'compact' | 'panel' | 'widget' | 'fill';
        align?: 'center' | 'start';
        class?: HTMLAttributes['class'];
    }>(),
    { titleAs: 'p', icon: () => xIcons.empty, iconVariant: 'box', tone: 'neutral', fileVariant: 'solid', avatarLayout: 'rings', pattern: 'none', patternSize: 'md', variant: 'default', align: 'center', ...xConfig.components.emptyState },
);

defineSlots<{
    /** In place of the icon. */
    media?: () => unknown;
    /** In place of `description`, for text with a link. */
    description?: () => unknown;
    /** One or two buttons. */
    action?: () => unknown;
}>();

const size = computed(() => props.size ?? ({ default: 'lg', fill: 'lg', compact: 'md', panel: 'md', widget: 'sm' } as const)[props.variant]);
const hasRings = computed(() => Boolean(props.avatars?.length) && props.avatarLayout === 'rings');

const variantClass = {
    default: 'px-5 py-16',
    compact: 'px-5 py-8',
    panel: 'rounded-card border border-dashed border-border-strong px-5 py-12',
    widget: 'gap-2 p-4',
    fill: 'h-full flex-1 px-5 py-8',
};
/** Room above the icon for the pattern. */
const topClass = { sm: 'pt-18', md: 'pt-30', lg: 'pt-46' };
const titleClass = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' };
</script>

<template>
    <div
        :class="
            cn(
                'x-empty-state flex max-w-full flex-col justify-center',
                size === 'lg' ? 'gap-5' : 'gap-4',
                align === 'center' ? 'items-center text-center' : 'items-start',
                variantClass[variant],
                (hasRings || pattern !== 'none') && ['isolate w-full overflow-hidden', variant !== 'fill' && topClass[hasRings ? 'md' : patternSize]],
                props.class,
            )
        "
    >
        <div class="relative flex max-w-full justify-center" :aria-hidden="$slots.media ? undefined : true">
            <XEmptyStatePattern v-if="pattern !== 'none'" :pattern="pattern" :size="patternSize" class="-z-1" />
            <slot name="media">
                <XIcon tone :icon="icon" v-if="variant === 'widget'" class="size-5 text-muted-foreground" />
                <XEmptyStateDrawing v-else-if="illustration" :type="illustration" :icon="icon" :size="size" />
                <XEmptyStateFileIcon v-else-if="file" :type="file" :variant="fileVariant" :size="size" />
                <XEmptyStateAvatars v-else-if="avatars?.length && avatarLayout !== 'rings'" :avatars="avatars" :layout="avatarLayout" :size="size"><XEmptyStateIcon :icon="icon" :variant="iconVariant" :tone="tone" :size="size" /></XEmptyStateAvatars>
                <XEmptyStateIcon v-else :icon="icon" :variant="iconVariant" :tone="tone" :size="size" />
                <XEmptyStateAvatars v-if="hasRings" class="-z-1" :avatars="avatars!" layout="rings" :size="size" />
            </slot>
        </div>
        <div class="max-w-sm">
            <p v-if="eyebrow" class="mb-1 text-xs font-medium text-muted-foreground">{{ eyebrow }}</p>
            <component :is="titleAs" :class="cn('font-semibold text-balance', titleClass[size])">{{ title }}</component>
            <p v-if="description || $slots.description" class="mt-1 text-sm text-pretty text-muted-foreground"><slot name="description">{{ description }}</slot></p>
        </div>
        <div v-if="$slots.action" :class="cn('flex flex-wrap gap-3', align === 'center' && 'justify-center')"><slot name="action" /></div>
    </div>
</template>
