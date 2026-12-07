<script setup lang="ts">
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, watchEffect } from 'vue';
import { toast as sonner, Toaster } from 'vue-sonner';
import 'vue-sonner/style.css';
import { xConfig } from '@/components/x/config';
import { settings, toasts, useXToast, type XToast, type XToastPosition } from './state';
import XToastCard from './XToastCard.vue';

const props = withDefaults(
    defineProps<{
        position?: XToastPosition;
        /** Always shows the toasts as a list, without hovering. */
        expand?: boolean;
        /** Most toasts at once. A new one replaces the oldest. */
        visibleToasts?: number;
        /** Milliseconds. Errors, and toasts with a button, stay twice as long. */
        duration?: number;
        /** Adds a close button to every toast. Ones without a timer always have it. */
        closeButton?: boolean;
    }>(),
    { position: 'bottom-center', visibleToasts: 3, duration: 4000, ...xConfig.components.toast },
);

const { dismiss } = useXToast();
const card = markRaw(XToastCard);
const prefix = useId();

/** Toasts given to Sonner, and their names there. */
const shown = new Map<number, string>();
let count = 0;

// The page the toasts are moved into only exists in the browser.
const mounted = ref(false);
const isPhone = ref(false);
let phone: MediaQueryList | undefined;

/** Always at the top on phones, where the bottom has a panel's buttons. */
const place = (position: XToastPosition) => (isPhone.value ? (position.replace('bottom', 'top') as XToastPosition) : position);
const placed = computed(() => place(props.position));

watchEffect(() => Object.assign(settings, { visibleToasts: props.visibleToasts, duration: props.duration }));

function show(item: XToast): void {
    const name = `${prefix}-${++count}`;

    shown.set(item.id, name);
    sonner.custom(card, {
        id: name,
        // The card has its own timer, which is the fill you see.
        duration: Infinity,
        position: item.position && place(item.position),
        componentProps: { id: item.id, closeButton: props.closeButton, onResize: (height: number) => resize(item, height) },
        // Swiped away.
        onDismiss: () => {
            if (shown.get(item.id) === name) {
                shown.delete(item.id);
                dismiss(item.id);
            }
        },
    });
}

function hide(id: number): void {
    const name = shown.get(id)!;

    shown.delete(id);
    sonner.dismiss(name);
}

/** Sonner measures a toast once, and places older ones by it. So a changed toast with older ones behind it comes in again, at the front. */
function resize(item: XToast, height: number): void {
    const name = shown.get(item.id);
    const oldest = toasts.value.find((toast) => toast.position === item.position);

    if (name && oldest?.id === item.id) {
        sonner.custom(card, { id: name, style: { '--initial-height': `${height}px` } });
    } else if (name) {
        hide(item.id);
        show(item);
    }
}

function sync(): void {
    if (mounted.value) {
        [...shown.keys()].filter((id) => !toasts.value.some((toast) => toast.id === id)).forEach(hide);
        toasts.value.filter((toast) => !shown.has(toast.id)).forEach(show);
    }
}

const updatePhone = () => (isPhone.value = phone?.matches ?? false);

onMounted(async () => {
    phone = window.matchMedia?.('(max-width: 600px)');
    phone?.addEventListener('change', updatePhone);
    updatePhone();
    mounted.value = true;
    await nextTick();
    sync();
});

watch(toasts, sync, { flush: 'post' });

onBeforeUnmount(() => phone?.removeEventListener('change', updatePhone));
</script>

<template>
    <Teleport v-if="mounted" to="body">
        <Toaster class="x-toaster" :position="placed" :expand="expand" :visible-toasts="visibleToasts" :gap="12" :style="{ '--width': '24.375rem', fontFamily: 'inherit' }" :toast-options="{ unstyled: true, class: 'pointer-events-auto w-full rounded-lg' }" />
    </Teleport>
</template>
