<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XMediaItem } from './types';
import XMediaTile from './XMediaTile.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        items?: XMediaItem[];
        /** Equal tiles, one large main image with the rest beside it, or a single logo. */
        variant?: 'gallery' | 'featured' | 'logo';
        /** Most images allowed. A logo is always one. */
        max?: number;
        pickLabel?: string;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { items: () => [], variant: 'gallery', max: 8, pickLabel: 'Choose images' },
);

const emit = defineEmits<{
    /** Open your media library, then add the choice to `items`. */
    pick: [];
    /** The logo was cleared. */
    clear: [];
    remove: [id: XMediaItem['id']];
    primary: [id: XMediaItem['id']];
}>();

const logo = computed(() => props.items[0]);
const remaining = computed(() => Math.max(0, props.max - props.items.length));

/** The featured layout shows the main image first, wherever it is in the list. */
const ordered = computed(() => {
    const main = props.items.find((item) => item.isPrimary);

    return props.variant === 'featured' && main ? [main, ...props.items.filter((item) => item !== main)] : props.items;
});

const addClass = computed(() =>
    cn(
        '@container flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border-strong bg-card p-2 text-center transition-colors hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50',
        focusClass,
        props.error && 'border-destructive',
    ),
);
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="error" :required="required">
        <div
            :id="control.id"
            role="group"
            :aria-labelledby="control['aria-labelledby']"
            :aria-describedby="control['aria-describedby']"
            :data-invalid="error ? '' : undefined"
            :class="
                cn(
                    'x-media-picker',
                    variant === 'logo' && 'flex items-center gap-4',
                    variant === 'gallery' && 'grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3',
                    variant === 'featured' && 'grid grid-cols-2 gap-3 sm:grid-cols-4',
                    props.class,
                )
            "
        >
            <template v-if="variant === 'logo'">
                <span
                    :class="
                        cn(
                            'flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground',
                            !logo && 'border-dashed border-border-strong bg-card',
                            error && 'border-destructive',
                        )
                    "
                >
                    <img v-if="logo?.url" :src="logo.url" :alt="logo.name" class="size-full object-contain p-1.5" />
                    <XIcon tone name="image" v-else class="size-5" />
                </span>
                <div class="flex min-w-0 flex-col gap-2">
                    <span class="truncate text-sm text-muted-foreground">{{ logo?.name ?? 'No image yet' }}</span>
                    <div class="flex flex-wrap gap-2">
                        <XButton size="sm" severity="neutral" scheme="outline" :disabled="disabled" @click="emit('pick')">{{ logo ? 'Change' : pickLabel }}</XButton>
                        <XButton v-if="logo" size="sm" severity="danger" scheme="ghost" :disabled="disabled" @click="emit('clear')">Remove</XButton>
                    </div>
                </div>
            </template>
            <template v-else>
                <XMediaTile
                    v-for="(item, index) in ordered"
                    :key="item.id"
                    :item="item"
                    :disabled="disabled"
                    :class="cn('aspect-square', variant === 'featured' && index === 0 && 'col-span-2 row-span-2')"
                    @primary="emit('primary', item.id)"
                    @remove="emit('remove', item.id)"
                />
                <!-- Always the size of an image, so its text adapts to the space. -->
                <button
                    v-if="remaining > 0"
                    type="button"
                    :disabled="disabled"
                    :class="cn(addClass, variant === 'featured' && !items.length ? 'col-span-full min-h-40' : 'aspect-square min-h-0 overflow-hidden')"
                    @click="emit('pick')"
                >
                    <XIcon tone name="images" class="size-5 shrink-0 text-muted-foreground @min-[7rem]:mb-1" />
                    <span class="line-clamp-2 text-xs font-medium @min-[7rem]:text-sm">{{ pickLabel }}</span>
                    <span class="text-xs text-muted-foreground @max-[4.5rem]:sr-only">{{ remaining }} remaining</span>
                </button>
            </template>
        </div>
    </XField>
</template>
