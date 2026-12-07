<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XDialog } from '@/components/x/dialog';
import { XField } from '@/components/x/field';
import { cn } from '@/components/x/lib/utils';

// Loaded when a photo is picked, so the cropper does not slow the page down.
const XAvatarCropper = defineAsyncComponent(() => import('./XAvatarCropper.vue'));

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];

const props = withDefaults(
    defineProps<{
        name: string;
        /** The current photo. */
        src?: string | null;
        /** Largest photo, in megabytes. */
        maxSize?: number;
        /** An upload or removal is running. */
        loading?: boolean;
        id?: string;
        label?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { maxSize: 5, label: 'Photo' },
);

const emit = defineEmits<{
    /** The cropped square image, at most 1024px wide. */
    upload: [file: File];
    /** The person confirmed removing the photo. */
    remove: [];
}>();

const input = ref<HTMLInputElement>();
const cropper = ref<{ crop: () => Promise<File | undefined> }>();
const picked = ref<File>();
const cropping = ref(false);
const removing = ref(false);
const problem = ref('');

const message = computed(() => problem.value || props.error);

function onChange(): void {
    const file = input.value?.files?.[0];

    if (!file) {
        return;
    }

    if (!ACCEPT.includes(file.type)) {
        problem.value = 'Choose a JPG, PNG or WebP photo.';
    } else if (file.size > props.maxSize * 1024 * 1024) {
        problem.value = `Choose a photo smaller than ${props.maxSize} MB.`;
    } else {
        problem.value = '';
        picked.value = file;
        cropping.value = true;
    }

    input.value!.value = '';
}

async function save(): Promise<void> {
    const file = await cropper.value?.crop();

    cropping.value = false;

    if (file) {
        emit('upload', file);
    } else {
        problem.value = 'That photo could not be read. Try another one.';
    }
}

function confirmRemove(): void {
    removing.value = false;
    emit('remove');
}
</script>

<template>
    <XField v-slot="{ control }" group :id="id" :label="label" :hint="hint" :error="message" :required="required">
        <div
            :id="control.id"
            role="group"
            :aria-labelledby="control['aria-labelledby']"
            :aria-describedby="control['aria-describedby']"
            :data-invalid="message ? '' : undefined"
            :class="cn('x-avatar-field flex items-center gap-4', props.class)"
        >
            <XAvatar size="xl" :name="name" :src="src" />
            <div class="flex flex-wrap gap-2">
                <input ref="input" type="file" hidden :accept="ACCEPT.join(',')" @change="onChange" />
                <XButton size="sm" severity="neutral" scheme="outline" :loading="loading" :disabled="disabled" @click="input?.click()">
                    {{ src ? 'Change photo' : 'Upload photo' }}
                </XButton>
                <XButton v-if="src" size="sm" severity="danger" scheme="ghost" :disabled="disabled || loading" @click="removing = true">Remove</XButton>
            </div>
        </div>
        <XDialog v-model:open="cropping" title="Position your photo" description="Drag or zoom until it looks right.">
            <XAvatarCropper v-if="picked" ref="cropper" :file="picked" />
            <template #footer>
                <XButton severity="neutral" scheme="outline" @click="cropping = false">Cancel</XButton>
                <XButton @click="save">Save photo</XButton>
            </template>
        </XDialog>
        <XDialog v-model:open="removing" size="sm" title="Remove this photo?" description="Your initials will show instead.">
            <template #footer>
                <XButton severity="neutral" scheme="outline" @click="removing = false">Cancel</XButton>
                <XButton severity="danger" @click="confirmRemove">Remove photo</XButton>
            </template>
        </XDialog>
    </XField>
</template>
