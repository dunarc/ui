<script setup lang="ts">
import { ArrowLeft, Clock } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { stop } from '@/routes/impersonation';
import type { Impersonating } from '@/types/admin';

/*
 * Over every page while an admin is signed in as someone: who, why, the time left and the way back. When the time is
 * up the page loads again, and the server signs the admin back in.
 */
const props = defineProps<{ impersonating: Impersonating }>();

/** Seconds left, or null until the page is in the browser, so the server and the browser draw the same. */
const seconds = ref<number | null>(null);
const leaving = ref(false);
/** When it ends, by this browser's own clock. */
let endsAt = 0;
let timer: ReturnType<typeof setInterval> | undefined;

const left = computed(() =>
    seconds.value === null
        ? null
        : `${Math.floor(seconds.value / 60)}:${String(seconds.value % 60).padStart(2, '0')}`,
);

function tick(): void {
    seconds.value = Math.max(0, Math.round((endsAt - Date.now()) / 1000));

    if (seconds.value === 0) {
        clearInterval(timer);
        window.location.reload();
    }
}

/** Each page brings the server's count, and the countdown starts again from it. */
function start(): void {
    clearInterval(timer);
    endsAt = Date.now() + props.impersonating.secondsLeft * 1000;
    timer = setInterval(tick, 1000);
    tick();
}

onMounted(start);
watch(() => props.impersonating, start);
onBeforeUnmount(() => clearInterval(timer));

function back(): void {
    leaving.value = true;
    router.post(stop().url, {}, { onFinish: () => (leaving.value = false) });
}
</script>

<template>
    <div
        role="status"
        class="relative flex flex-wrap items-center gap-x-3.5 gap-y-2 overflow-hidden bg-[#18181B] px-5 py-2.5 text-[0.84375rem] text-[#F3F3F1]"
    >
        <div
            aria-hidden="true"
            class="absolute inset-0 bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--color-primary)_28%,transparent)_0_12px,transparent_12px_24px)] opacity-55"
        />
        <span class="relative flex" aria-hidden="true">
            <XAvatar
                :name="impersonating.admin.name"
                :src="impersonating.admin.avatar"
                size="xs"
                class="ring-2 ring-[#18181B]"
                decorative
            />
            <XAvatar
                :name="impersonating.name"
                :src="impersonating.avatar"
                size="xs"
                class="-ml-1.75 ring-2 ring-[#18181B]"
                decorative
            />
        </span>
        <span class="relative min-w-0 flex-1">
            <b class="font-semibold"
                >You are signed in as {{ impersonating.name }}.</b
            >
            <span class="ms-1.5 text-[#A1A19B]"
                >{{ impersonating.reason }} · payments and deleting are
                blocked</span
            >
        </span>
        <span
            v-if="left"
            class="relative inline-flex h-7 items-center gap-1.75 rounded-lg bg-white/10 px-2.5 font-mono text-[0.78125rem] tabular-nums"
        >
            <Clock class="size-3.5" aria-hidden="true" />
            {{ left }} left
        </span>
        <XButton
            size="sm"
            severity="neutral"
            class="relative bg-[#F3F3F1] text-[#18181B] hover:bg-white"
            :loading="leaving"
            @click="back"
        >
            <ArrowLeft class="size-3.5" aria-hidden="true" />
            Back to admin
        </XButton>
    </div>
</template>
