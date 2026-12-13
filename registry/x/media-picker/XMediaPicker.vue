<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XMediaFile, XMediaLibraryAdapter } from '@/components/x/media-library';
import type { XMediaItem } from './types';
import XMediaTile from './XMediaTile.vue';
import XIcon from '@/components/x/lib/XIcon.vue';

/** Loaded the first time it opens, so a picker without `library` never loads it. */
const XMediaChooser = defineAsyncComponent(() => import('@/components/x/media-library/XMediaChooser.vue'));

/** The chosen images. Use v-model:items, or pass `items` and handle the events yourself. */
const items = defineModel<XMediaItem[]>('items', { default: () => [] });

const props = withDefaults(
    defineProps<{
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
        /** Pictures zoom in a little on hover. A number sets how far, such as 1.5. Off unless you ask for it. */
        zoom?: boolean | number;
        /** From defineMediaLibrary(). The add tile then opens the media library chooser itself. */
        library?: XMediaLibraryAdapter;
        /** What the chooser lists and accepts. */
        accept?: string;
        /** Largest upload in the chooser, in megabytes. */
        maxSize?: number;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'gallery', max: 8, pickLabel: 'Choose images', zoom: false, accept: 'image/*' },
);

const emit = defineEmits<{
    /** Open your media library, then add the choice to `items`. Not sent when `library` is given. */
    pick: [];
    /** Files chosen in the chooser, when `library` is given. They are added to `items` too. */
    add: [files: XMediaFile[]];
    /** The logo was cleared. */
    clear: [];
    remove: [id: XMediaItem['id']];
    primary: [id: XMediaItem['id']];
}>();

const logo = computed(() => items.value[0]);
const remaining = computed(() => Math.max(0, props.max - items.value.length));
const choosing = ref(false);

function pick(): void {
    if (props.library) {
        choosing.value = true;
    } else {
        emit('pick');
    }
}

function add(files: XMediaFile[]): void {
    const added = files.map((file) => ({ id: file.id, name: file.title || file.name, url: file.thumbUrl ?? file.url }));

    items.value = props.variant === 'logo' ? added.slice(0, 1) : [...items.value, ...added].slice(0, props.max);
    emit('add', files);
}

function remove(id: XMediaItem['id']): void {
    items.value = items.value.filter((item) => item.id !== id);
    emit('remove', id);
}

function makePrimary(id: XMediaItem['id']): void {
    items.value = items.value.map((item) => ({ ...item, isPrimary: item.id === id }));
    emit('primary', id);
}

function clear(): void {
    items.value = [];
    emit('clear');
}

/** The featured layout shows the main image first, wherever it is in the list. */
const ordered = computed(() => {
    const main = items.value.find((item) => item.isPrimary);

    return props.variant === 'featured' && main ? [main, ...items.value.filter((item) => item !== main)] : items.value;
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
                        <XButton size="sm" severity="neutral" scheme="outline" :disabled="disabled" @click="pick">{{ logo ? 'Change' : pickLabel }}</XButton>
                        <XButton v-if="logo" size="sm" severity="danger" scheme="ghost" :disabled="disabled" @click="clear">Remove</XButton>
                    </div>
                </div>
            </template>
            <template v-else>
                <XMediaTile
                    v-for="(item, index) in ordered"
                    :key="item.id"
                    :item="item"
                    :disabled="disabled"
                    :zoom="zoom === false ? false : zoom === true ? 1.3 : zoom"
                    :class="cn('aspect-square', variant === 'featured' && index === 0 && 'col-span-2 row-span-2')"
                    @primary="makePrimary(item.id)"
                    @remove="remove(item.id)"
                />
                <!-- Always the size of an image, so its text adapts to the space. -->
                <button
                    v-if="remaining > 0"
                    type="button"
                    :disabled="disabled"
                    :class="cn(addClass, variant === 'featured' && !items.length ? 'col-span-full min-h-40' : 'aspect-square min-h-0 overflow-hidden')"
                    @click="pick"
                >
                    <XIcon tone name="images" class="size-5 shrink-0 text-muted-foreground @min-[7rem]:mb-1" />
                    <span class="line-clamp-2 text-xs font-medium @min-[7rem]:text-sm">{{ pickLabel }}</span>
                    <span class="text-xs text-muted-foreground @max-[4.5rem]:sr-only">{{ remaining }} remaining</span>
                </button>
            </template>
        </div>
        <XMediaChooser
            v-if="library"
            v-model:open="choosing"
            :library="library"
            :accept="accept"
            :max-size="maxSize"
            :max="variant === 'logo' ? 1 : remaining"
            :exclude="variant === 'logo' ? [] : items.map((item) => item.id)"
            @pick="add"
        />
    </XField>
</template>
