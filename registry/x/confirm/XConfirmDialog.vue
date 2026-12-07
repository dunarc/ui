<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { xConfig } from '@/components/x/config';
import { XDialog } from '@/components/x/dialog';
import { XInput } from '@/components/x/input';
import { XTextarea } from '@/components/x/textarea';
import type { XConfirmAnswer, XConfirmOptions } from './state';

const open = defineModel<boolean>('open', { default: false });

const props = withDefaults(defineProps<XConfirmOptions & { loading?: boolean }>(), {
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    severity: 'danger',
    reasonLabel: 'Reason',
    ...xConfig.components.confirm,
});

const emit = defineEmits<{ confirm: [answer: XConfirmAnswer] }>();

const phrase = ref('');
const reason = ref('');
const checkbox = ref(false);

const ready = computed(() => (!props.confirmPhrase || phrase.value.trim() === props.confirmPhrase) && (!props.reasonRequired || reason.value.trim() !== ''));

function submit(): void {
    if (ready.value && !props.loading) {
        emit('confirm', { reason: reason.value.trim(), checkbox: checkbox.value });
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
    <XDialog v-model:open="open" :title="title" :description="description" size="sm" :persistent="loading">
        <template v-if="confirmPhrase || reasonRequired || checkboxLabel" #default>
            <form class="flex flex-col gap-4" @submit.prevent="submit">
                <XTextarea v-if="reasonRequired" v-model="reason" :label="reasonLabel" :placeholder="reasonPlaceholder" :rows="3" required />
                <XInput v-if="confirmPhrase" v-model="phrase" :label="`Type “${confirmPhrase}” to confirm`" autocomplete="off" />
                <XCheckbox v-if="checkboxLabel" v-model="checkbox" :label="checkboxLabel" />
            </form>
        </template>
        <template #footer>
            <XButton severity="secondary" :disabled="loading" @click="open = false">{{ cancelLabel }}</XButton>
            <XButton :severity="severity" :loading="loading" :disabled="!ready" @click="submit">{{ confirmLabel }}</XButton>
        </template>
    </XDialog>
</template>
