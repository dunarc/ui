<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, ref, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { XDialog } from '@/components/x/dialog';
import { XField } from '@/components/x/field';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { presetFile, xAvatarPresets, type XAvatarPreset } from './presets';
import XAvatarFieldCamera from './XAvatarFieldCamera.vue';
import XAvatarFieldPicture from './XAvatarFieldPicture.vue';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

// Loaded when a photo is picked, so the cropper does not slow the page down.
const XAvatarCropper = defineAsyncComponent(() => import('./XAvatarCropper.vue'));
const XAvatarCropperStudio = defineAsyncComponent(() => import('./XAvatarCropperStudio.vue'));

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];

const props = withDefaults(
    defineProps<{
        name: string;
        /** The current photo. */
        src?: string | null;
        /** `row`, `setting`, `centered`, `drop-zone`, `logo`, `cover` or `presets`. */
        variant?: 'row' | 'setting' | 'centered' | 'drop-zone' | 'logo' | 'cover' | 'presets';
        /** Square suits a logo in the `setting` look: its picture and the crop are square. The `logo` look is always square, and the others are round. */
        shape?: 'circle' | 'square';
        /** `simple` crops in a small window; `studio` adds the picture at three sizes, a zoom slider and a quarter turn. Covers always use `simple`. */
        cropStyle?: 'simple' | 'studio';
        /** The smallest picture, in pixels across. Smaller ones are turned away, and zooming in stops there. */
        minPixels?: number;
        /** The current cover, for the `cover` variant. */
        cover?: string | null;
        /** Pictures to pick from, for the `presets` variant. Seven faces by default. */
        presets?: XAvatarPreset[];
        /** Largest photo, in megabytes. */
        maxSize?: number;
        /** An upload or removal is running. */
        loading?: boolean;
        /** 0 to 100 while uploading. Draws a ring around the photo. */
        progress?: number | null;
        /** Shows a tick for a moment after saving, such as Inertia's form.recentlySuccessful. */
        saved?: boolean;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'row', shape: 'circle', cropStyle: 'simple', maxSize: 5, minPixels: 0, label: 'Photo', presets: () => xAvatarPresets, ...xConfig.components.avatarField },
);

const emit = defineEmits<{
    /** The cropped image: a square at most 1024px wide, or a chosen preset as a PNG. */
    upload: [file: File];
    /** The person confirmed removing the photo. */
    remove: [];
    /** The cropped cover, three times as wide as it is tall, at most 1536px wide. */
    cover: [file: File];
    /** A preset was chosen. It is also sent to @upload as a file. */
    preset: [preset: XAvatarPreset];
}>();

const input = ref<HTMLInputElement>();
const cropper = ref<{ crop: () => Promise<File | undefined> }>();
const picked = ref<File>();
const target = ref<'photo' | 'cover'>('photo');
const cropping = ref(false);
const removing = ref(false);
const dragging = ref(false);
const chosen = ref<number>();
const problem = ref('');
const hintId = useId();

const isLogo = computed(() => props.variant === 'logo' || (props.variant === 'setting' && props.shape === 'square'));
const thing = computed(() => (isLogo.value ? 'logo' : 'photo'));
const message = computed(() => problem.value || props.error);
const uploading = computed(() => props.progress !== undefined && props.progress !== null);
const busy = computed(() => props.disabled || props.loading || uploading.value);

/** Setting, centered, cover and logo show their hint beside the picture instead of under it. */
const hintBeside = computed(() => ['setting', 'centered', 'cover', 'logo'].includes(props.variant));
const defaultHint = computed(() => {
    if (props.variant === 'centered' || props.variant === 'setting') {
        return `JPG, PNG or WebP, up to ${props.maxSize} MB`;
    }

    return isLogo.value ? 'Square, at least 256 pixels wide' : undefined;
});
const status = computed(() => (uploading.value ? `Uploading ${Math.round(props.progress!)}%` : props.saved ? 'Saved' : ''));
const hintText = computed(() => status.value || props.hint || defaultHint.value);
/** Said once when an upload starts and once when it is saved, not at every percent. */
const announcement = computed(() => (uploading.value ? `Uploading the ${thing.value}` : props.saved ? `The ${thing.value} is saved` : ''));
/** Setting writes the label beside the photo, and centered and cover the name, so the label above is only read, not shown. */
const labelShown = computed(() => !['setting', 'centered', 'cover'].includes(props.variant));

function pick(kind: 'photo' | 'cover'): void {
    target.value = kind;
    input.value?.click();
}

/** The narrower side of a picture, in pixels, or undefined where the browser cannot tell. */
async function narrowSide(file: File): Promise<number | undefined> {
    if (typeof createImageBitmap !== 'function') {
        return undefined;
    }

    try {
        const bitmap = await createImageBitmap(file);
        const side = Math.min(bitmap.width, bitmap.height);

        bitmap.close();

        return side;
    } catch {
        return undefined;
    }
}

async function accept(file: File | undefined): Promise<void> {
    if (!file) {
        return;
    }

    const what = target.value === 'cover' ? 'picture' : thing.value;

    if (!ACCEPT.includes(file.type)) {
        problem.value = `Choose a JPG, PNG or WebP ${what}.`;
    } else if (file.size > props.maxSize * 1024 * 1024) {
        problem.value = `Choose a ${what} smaller than ${props.maxSize} MB.`;
    } else if (props.minPixels && target.value === 'photo' && ((await narrowSide(file)) ?? Infinity) < props.minPixels) {
        problem.value = `Choose a ${what} at least ${props.minPixels} pixels across.`;
    } else {
        problem.value = '';
        picked.value = file;
        cropping.value = true;
    }
}

function onChange(): void {
    void accept(input.value?.files?.[0]);
    input.value!.value = '';
}

function onDrop(event: DragEvent): void {
    dragging.value = false;

    if (!busy.value) {
        target.value = 'photo';
        void accept(event.dataTransfer?.files[0]);
    }
}

async function save(): Promise<void> {
    const file = await cropper.value?.crop();

    cropping.value = false;

    if (!file) {
        problem.value = 'That picture could not be read. Try another one.';
    } else if (target.value === 'cover') {
        emit('cover', file);
    } else {
        chosen.value = undefined;
        emit('upload', file);
    }
}

async function choosePreset(index: number): Promise<void> {
    const preset = props.presets[index]!;
    const file = await presetFile(preset);

    if (!file) {
        problem.value = 'That picture could not be used. Try another one.';

        return;
    }

    problem.value = '';
    chosen.value = index;
    emit('preset', preset);
    emit('upload', file);
}

/** The menu closes first, so the question gets focus. */
function askRemove(): void {
    nextTick(() => (removing.value = true));
}

/** After removing, the button that asked is gone, so focus goes to the one that adds a new picture. */
const root = ref<HTMLElement>();
let removed = false;

function confirmRemove(): void {
    removing.value = false;
    chosen.value = undefined;
    removed = true;
    emit('remove');
}

function afterRemoveQuestion(event: Event): void {
    if (!removed) {
        return;
    }

    removed = false;
    event.preventDefault();
    // The parent clears src first, so the field shows its "add" button by now.
    nextTick(() => root.value?.querySelector<HTMLElement>('[data-pick]')?.focus());
}

const cropTitle = computed(() => `Position your ${target.value === 'cover' ? 'cover' : thing.value}`);
/** Covers are wide, so they always crop in the simple window. */
const studio = computed(() => props.cropStyle === 'studio' && target.value !== 'cover');
const smallButton = { size: 'sm', severity: 'neutral', scheme: 'outline' } as const;
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="labelShown ? label : undefined" :hint="hintBeside ? undefined : hintText" :error="message" :required="required">
        <div
            :id="control.id"
            ref="root"
            role="group"
            :aria-labelledby="control['aria-labelledby']"
            :aria-label="labelShown ? undefined : label"
            :aria-describedby="[control['aria-describedby'], hintBeside && hintText ? hintId : undefined].filter(Boolean).join(' ') || undefined"
            :data-invalid="message ? '' : undefined"
            :class="cn('x-avatar-field', variant === 'cover' || variant === 'drop-zone' ? 'w-full' : 'w-fit', props.class)"
            @dragover.prevent="dragging = !busy"
            @dragleave="dragging = false"
            @drop.prevent="onDrop"
        >
            <!-- Row: the photo with buttons beside it. -->
            <div v-if="variant === 'row'" class="flex items-center gap-4">
                <XAvatarFieldPicture :name="name" :src="src" :progress="progress" :saved="saved" :invalid="Boolean(message)" class="size-20 text-xl" />
                <div class="flex flex-wrap gap-2">
                    <XButton v-bind="smallButton" data-pick :loading="loading" :disabled="disabled || uploading" @click="pick('photo')">{{ src ? 'Change photo' : 'Upload photo' }}</XButton>
                    <XButton v-if="src" size="sm" severity="danger" scheme="ghost" :disabled="busy" @click="removing = true">Remove</XButton>
                </div>
            </div>

            <!-- Setting: the photo with a camera mark, the label and hint beside it, and the buttons at the end, for a settings page. -->
            <div v-else-if="variant === 'setting'" class="flex flex-wrap items-center gap-4.5">
                <XAvatarFieldPicture :name="name" :src="src" :progress="progress" :saved="saved" :invalid="Boolean(message)" decorative :class="cn('size-19 text-2xl', isLogo && 'rounded-[1.125rem]')">
                    <span v-if="!saved && progress == null" class="absolute -end-0.5 -bottom-0.5 flex size-7 items-center justify-center rounded-full bg-foreground text-background ring-3 ring-[color:var(--x-avatar-surface,var(--background))]" aria-hidden="true">
                        <XIcon name="camera" class="size-3.5" />
                    </span>
                </XAvatarFieldPicture>
                <div class="flex min-w-48 flex-1 flex-col gap-1">
                    <span class="font-semibold">{{ label }}</span>
                    <span v-if="hintText" :id="hintId" class="text-sm text-muted-foreground">{{ hintText }}</span>
                </div>
                <div class="flex gap-2">
                    <XButton severity="neutral" scheme="outline" data-pick :loading="loading" :disabled="disabled || uploading" :aria-label="src ? `Change ${thing}` : `Upload a ${thing}`" @click="pick('photo')">{{ src ? 'Change' : 'Upload' }}</XButton>
                    <XButton v-if="src" severity="neutral" scheme="ghost" :disabled="busy" :aria-label="`Remove ${thing}`" @click="removing = true">Remove</XButton>
                </div>
            </div>

            <!-- Centered: a large photo with a camera button, and the name under it. -->
            <div v-else-if="variant === 'centered'" class="flex flex-col items-center gap-3.5 text-center">
                <XAvatarFieldPicture :name="name" :src="src" :progress="progress" :saved="saved" :invalid="Boolean(message)" decorative class="size-26 text-[2rem]">
                    <XAvatarFieldCamera v-if="!saved" :has-photo="Boolean(src)" :disabled="busy" @change="pick('photo')" @remove="askRemove" />
                </XAvatarFieldPicture>
                <div>
                    <p class="font-semibold">{{ name }}</p>
                    <p v-if="hintText" :id="hintId" class="text-sm text-muted-foreground">{{ hintText }}</p>
                </div>
            </div>

            <!-- Drop zone: the whole box picks a photo, and takes one dropped on it. -->
            <div v-else-if="variant === 'drop-zone'" class="flex flex-col items-start gap-2">
                <button
                    type="button"
                    data-pick
                    :disabled="busy"
                    :class="
                        cn(
                            'flex w-full items-center gap-4 rounded-card border-[1.5px] border-dashed border-border-strong p-5 text-start transition-colors hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-50',
                            dragging && 'border-foreground bg-muted/60',
                            message && 'border-destructive',
                            focusClass,
                        )
                    "
                    @click="pick('photo')"
                >
                    <XAvatarFieldPicture :name="name" :src="src" :icon="xIcons.addImage" :progress="progress" :saved="saved" decorative class="size-16 text-xl" />
                    <span class="min-w-0 flex-1">
                        <span class="block font-semibold">{{ src ? 'Drop a new photo here' : 'Drop a photo here' }}</span>
                        <span class="text-sm text-muted-foreground">or click to choose one</span>
                    </span>
                </button>
                <XButton v-if="src" size="sm" severity="danger" scheme="ghost" :disabled="busy" @click="removing = true">Remove photo</XButton>
            </div>

            <!-- Logo: a rounded square, with an icon until there is one. -->
            <div v-else-if="variant === 'logo'" class="flex items-center gap-4">
                <XAvatarFieldPicture :name="name" :src="src" :icon="xIcons.company" :progress="progress" :saved="saved" :invalid="Boolean(message)" class="size-22 rounded-[1.125rem] text-2xl" />
                <div class="flex flex-col items-start gap-2.5">
                    <p v-if="hintText" :id="hintId" class="text-sm text-muted-foreground">{{ hintText }}</p>
                    <div class="flex flex-wrap gap-2">
                        <XButton v-bind="smallButton" data-pick :loading="loading" :disabled="disabled || uploading" @click="pick('photo')"><XIcon name="upload" class="size-4" />{{ src ? 'Change logo' : 'Upload logo' }}</XButton>
                        <XButton v-if="src" size="sm" severity="danger" scheme="ghost" :disabled="busy" @click="removing = true">Remove</XButton>
                    </div>
                </div>
            </div>

            <!-- Cover: a wide picture behind the photo, as on a profile page. -->
            <!-- The rings around the photo and its buttons take the card's colour, through --x-avatar-surface. -->
            <div v-else-if="variant === 'cover'" class="overflow-hidden rounded-card border border-border bg-card [--x-avatar-surface:var(--card)]">
                <div class="relative flex h-24 justify-end bg-muted p-2.5">
                    <img v-if="cover" :src="cover" alt="" class="absolute inset-0 size-full object-cover" />
                    <XButton v-bind="smallButton" :disabled="busy" class="relative bg-background" @click="pick('cover')">
                        <XIcon name="image" class="size-4" />{{ cover ? 'Change cover' : 'Add a cover' }}
                    </XButton>
                </div>
                <div class="-mt-8 flex items-end gap-7 px-4 pb-4.5">
                    <span class="relative flex rounded-full bg-card ring-4 ring-card">
                        <XAvatarFieldPicture :name="name" :src="src" :progress="progress" :saved="saved" :invalid="Boolean(message)" decorative class="size-20 text-xl">
                            <XAvatarFieldCamera v-if="!saved" :has-photo="Boolean(src)" :disabled="busy" @change="pick('photo')" @remove="askRemove" />
                        </XAvatarFieldPicture>
                    </span>
                    <div class="min-w-0 pb-1">
                        <p class="truncate font-semibold">{{ name }}</p>
                        <p v-if="hintText" :id="hintId" class="text-sm text-muted-foreground">{{ hintText }}</p>
                    </div>
                </div>
            </div>

            <!-- Presets: pictures to pick from, and a photo of their own. -->
            <div v-else class="flex flex-wrap gap-x-5 gap-y-4">
                <button
                    v-for="(preset, index) in presets"
                    :key="preset.src"
                    type="button"
                    :aria-label="preset.label"
                    :aria-pressed="chosen === index"
                    :disabled="busy"
                    :class="cn('size-14 shrink-0 rounded-full transition-transform hover:scale-105 disabled:opacity-50 motion-reduce:transition-none', chosen === index && 'ring-2 ring-foreground ring-offset-3 ring-offset-background', focusClass)"
                    @click="choosePreset(index)"
                >
                    <img :src="preset.src" alt="" class="size-full rounded-full object-cover" />
                </button>
                <button
                    type="button"
                    data-pick
                    :aria-label="src && chosen === undefined ? 'Change photo' : 'Add a photo'"
                    :aria-pressed="Boolean(src) && chosen === undefined"
                    :disabled="busy"
                    :class="
                        cn(
                            'flex size-14 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50',
                            src && chosen === undefined ? 'ring-2 ring-foreground ring-offset-3 ring-offset-background' : 'border-[1.5px] border-dashed border-border-strong',
                            focusClass,
                        )
                    "
                    @click="pick('photo')"
                >
                    <img v-if="src && chosen === undefined" :src="src" alt="" class="size-full rounded-full object-cover" />
                    <XIcon name="plus" v-else class="size-5" />
                </button>
                <XButton v-if="src" size="sm" severity="danger" scheme="ghost" :disabled="busy" class="basis-full justify-start px-0 sm:basis-auto sm:self-center sm:px-3" @click="removing = true">Remove</XButton>
            </div>
        </div>

        <input ref="input" type="file" hidden :accept="ACCEPT.join(',')" @change="onChange" />
        <span role="status" class="sr-only">{{ announcement }}</span>

        <XDialog v-model:open="cropping" :size="studio ? 'lg' : undefined" :title="cropTitle" description="Drag or zoom until it looks right." :class="studio && 'sm:max-w-[40rem]'">
            <XAvatarCropperStudio v-if="picked && studio" :key="picked.name + picked.lastModified" ref="cropper" :file="picked" :shape="isLogo ? 'square' : 'circle'" :file-name="thing === 'logo' ? 'logo' : 'avatar'" :min-pixels="minPixels" />
            <XAvatarCropper v-else-if="picked" :key="target" ref="cropper" :file="picked" :shape="target === 'cover' ? 'wide' : isLogo ? 'square' : 'circle'" :file-name="target === 'cover' ? 'cover' : thing === 'logo' ? 'logo' : 'avatar'" />
            <template #footer>
                <XButton v-if="studio" severity="neutral" scheme="ghost" class="sm:me-auto" @click="pick('photo')"><XIcon name="image" class="size-4" />Choose another</XButton>
                <XButton severity="neutral" scheme="outline" @click="cropping = false">Cancel</XButton>
                <XButton @click="save">Save {{ target === 'cover' ? 'cover' : thing }}</XButton>
            </template>
        </XDialog>
        <XDialog v-model:open="removing" size="sm" @close-auto-focus="afterRemoveQuestion" :title="`Remove this ${thing}?`" :description="variant === 'logo' ? 'The placeholder will show instead.' : isLogo ? 'The initials will show instead.' : 'Your initials will show instead.'">
            <template #footer>
                <XButton severity="neutral" scheme="outline" @click="removing = false">Cancel</XButton>
                <XButton severity="danger" @click="confirmRemove">Remove {{ thing }}</XButton>
            </template>
        </XDialog>
    </XField>
</template>
