<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, ref, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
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

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];

const props = withDefaults(
    defineProps<{
        name: string;
        /** The current photo. */
        src?: string | null;
        /** `row`, `centered`, `drop-zone`, `logo`, `cover` or `presets`. */
        variant?: 'row' | 'centered' | 'drop-zone' | 'logo' | 'cover' | 'presets';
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
    { variant: 'row', maxSize: 5, label: 'Photo', presets: () => xAvatarPresets },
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

const isLogo = computed(() => props.variant === 'logo');
const thing = computed(() => (isLogo.value ? 'logo' : 'photo'));
const message = computed(() => problem.value || props.error);
const uploading = computed(() => props.progress !== undefined && props.progress !== null);
const busy = computed(() => props.disabled || props.loading || uploading.value);

/** Centered, cover and logo show their hint beside the picture instead of under it. */
const hintBeside = computed(() => ['centered', 'cover', 'logo'].includes(props.variant));
const defaultHint = computed(() => {
    if (props.variant === 'centered') {
        return `JPG, PNG or WebP, up to ${props.maxSize} MB`;
    }

    return isLogo.value ? 'Square, at least 256 pixels wide' : undefined;
});
const status = computed(() => (uploading.value ? `Uploading ${Math.round(props.progress!)}%` : props.saved ? 'Saved' : ''));
const hintText = computed(() => status.value || props.hint || defaultHint.value);
/** Said once when an upload starts and once when it is saved, not at every percent. */
const announcement = computed(() => (uploading.value ? `Uploading the ${thing.value}` : props.saved ? `The ${thing.value} is saved` : ''));
/** Centered and cover write the name beside the photo, so the label is only read, not shown. */
const labelShown = computed(() => !['centered', 'cover'].includes(props.variant));

function pick(kind: 'photo' | 'cover'): void {
    target.value = kind;
    input.value?.click();
}

function accept(file: File | undefined): void {
    if (!file) {
        return;
    }

    if (!ACCEPT.includes(file.type)) {
        problem.value = `Choose a JPG, PNG or WebP ${target.value === 'cover' ? 'picture' : thing.value}.`;
    } else if (file.size > props.maxSize * 1024 * 1024) {
        problem.value = `Choose a ${target.value === 'cover' ? 'picture' : thing.value} smaller than ${props.maxSize} MB.`;
    } else {
        problem.value = '';
        picked.value = file;
        cropping.value = true;
    }
}

function onChange(): void {
    accept(input.value?.files?.[0]);
    input.value!.value = '';
}

function onDrop(event: DragEvent): void {
    dragging.value = false;

    if (!busy.value) {
        target.value = 'photo';
        accept(event.dataTransfer?.files[0]);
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

        <XDialog v-model:open="cropping" :title="cropTitle" description="Drag or zoom until it looks right.">
            <XAvatarCropper v-if="picked" :key="target" ref="cropper" :file="picked" :shape="target === 'cover' ? 'wide' : isLogo ? 'square' : 'circle'" :file-name="target === 'cover' ? 'cover' : thing === 'logo' ? 'logo' : 'avatar'" />
            <template #footer>
                <XButton severity="neutral" scheme="outline" @click="cropping = false">Cancel</XButton>
                <XButton @click="save">Save {{ target === 'cover' ? 'cover' : thing }}</XButton>
            </template>
        </XDialog>
        <XDialog v-model:open="removing" size="sm" @close-auto-focus="afterRemoveQuestion" :title="`Remove this ${thing}?`" :description="isLogo ? 'The placeholder will show instead.' : 'Your initials will show instead.'">
            <template #footer>
                <XButton severity="neutral" scheme="outline" @click="removing = false">Cancel</XButton>
                <XButton severity="danger" @click="confirmRemove">Remove {{ thing }}</XButton>
            </template>
        </XDialog>
    </XField>
</template>
