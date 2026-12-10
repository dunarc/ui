<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import type { ComponentPublicInstance } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { xConfig } from '@/components/x/config';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { tintClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import { XTextarea } from '@/components/x/textarea';
import type { XConfirmAnswer, XConfirmOptions, XConfirmPosition } from './state';
import XIcon from '@/components/x/lib/XIcon.vue';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(defineProps<XConfirmOptions & { loading?: boolean }>(), {
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    severity: 'danger',
    position: 'center',
    defaultFocus: 'cancel',
    reasonLabel: 'Reason',
    ...xConfig.components.confirm,
});

const emit = defineEmits<{ confirm: [answer: XConfirmAnswer] }>();

defineSlots<{ /** More about the question, above the buttons. */ default?: () => unknown }>();

const top = 'top-4 translate-y-0';
const bottom = 'top-auto bottom-4 translate-y-0';
const left = 'left-4 translate-x-0';
const right = 'right-4 left-auto translate-x-0';
const positionClass: Record<XConfirmPosition, string> = {
    center: '',
    top,
    bottom,
    left,
    right,
    'top-left': cn(top, left),
    'top-right': cn(top, right),
    'bottom-left': cn(bottom, left),
    'bottom-right': cn(bottom, right),
};

const confirmButton = useTemplateRef<ComponentPublicInstance>('confirmButton');

const phrase = ref('');
const reason = ref('');
const checkbox = ref(false);

const hasFields = computed(() => Boolean(props.confirmPhrase || props.reasonRequired || props.checkboxLabel));
const ready = computed(() => (!props.confirmPhrase || phrase.value.trim() === props.confirmPhrase) && (!props.reasonRequired || reason.value.trim() !== ''));

function submit(): void {
    if (ready.value && !props.loading) {
        emit('confirm', { reason: reason.value.trim(), checkbox: checkbox.value });
    }
}

function onOpenFocus(event: Event): void {
    if (props.defaultFocus === 'confirm' && !hasFields.value) {
        event.preventDefault();
        confirmButton.value?.$el.focus();
    }
}

watch(
    open,
    (isOpen) => {
        // Not on closing, so nothing changes while it fades out.
        if (isOpen) {
            phrase.value = '';
            reason.value = '';
            checkbox.value = props.checkboxDefault ?? false;
        }
    },
    { immediate: true },
);
</script>

<template>
    <XDialog v-model:open="open" role="alertdialog" :title="title" :description="description" size="sm" :persistent="persistent || loading" :class="positionClass[position]" @open-auto-focus="onOpenFocus">
        <template v-if="icon" #icon>
            <span :class="cn('mb-2.5 flex size-10 items-center justify-center rounded-pill border', tintClass[severity])"><XIcon tone :icon="icon" class="size-5" aria-hidden="true" /></span>
        </template>
        <template v-if="hasFields || $slots.default" #default>
            <form class="flex flex-col gap-4" @submit.prevent="submit">
                <slot />
                <XTextarea v-if="reasonRequired" v-model="reason" :label="reasonLabel" :placeholder="reasonPlaceholder" :rows="3" required />
                <XInput v-if="confirmPhrase" v-model="phrase" :label="`Type “${confirmPhrase}” to confirm`" autocomplete="off" />
                <XCheckbox v-if="checkboxLabel" v-model="checkbox" :label="checkboxLabel" />
            </form>
        </template>
        <template #footer>
            <XButton severity="secondary" :disabled="loading" @click="open = false">{{ cancelLabel }}</XButton>
            <XButton ref="confirmButton" :severity="severity" :loading="loading" :disabled="!ready" @click="submit">{{ confirmLabel }}</XButton>
        </template>
    </XDialog>
</template>
