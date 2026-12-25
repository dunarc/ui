<script setup lang="ts">
import { CalendarClock } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { resume } from '@/routes/billing/subscription';
import { longDay } from './billing';

/*
 * A cancelled plan that still runs to the end of its period, with Resume to turn it back on.
 */
defineProps<{ plan: string; endsAt: string }>();

const saving = ref(false);

function turnBackOn(): void {
    router.post(
        resume().url,
        {},
        {
            preserveScroll: true,
            onStart: () => (saving.value = true),
            onFinish: () => (saving.value = false),
        },
    );
}
</script>

<template>
    <div
        role="status"
        class="flex flex-wrap items-center gap-3 rounded-card border border-warning-ink/20 bg-warning-ink/10 p-3.5"
    >
        <CalendarClock
            class="size-5 shrink-0 text-warning-ink"
            aria-hidden="true"
        />
        <span class="flex min-w-48 flex-1 flex-col gap-0.5">
            <span class="text-sm font-medium"
                >{{ plan }} ends on {{ longDay(endsAt) }}</span
            >
            <span class="text-xs text-muted-foreground"
                >Changed your mind? You can turn it back on until then.</span
            >
        </span>
        <XButton size="sm" :loading="saving" @click="turnBackOn">
            Resume {{ plan }}
        </XButton>
    </div>
</template>
