<script setup lang="ts">
import { TriangleAlert } from '@dunarc/icons';
import { computed } from 'vue';
import { XButton } from '@/components/x/button';
import { XLink } from '@/components/x/link';
import { show as settingsPage } from '@/routes/settings';
import type { FailedPayment } from '@/types';
import { day } from './billing';

/*
 * Over every page while a payment has failed, for owners and admins. It goes once the payment goes through.
 */
const props = defineProps<{ failed: FailedPayment }>();

const next = computed(() =>
    props.failed.nextAttemptAt
        ? `We try again on ${day(props.failed.nextAttemptAt)}. Update the card to keep ${props.failed.plan}.`
        : `That was the last try. Pay now to keep ${props.failed.plan}.`,
);
</script>

<template>
    <div
        role="alert"
        class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-destructive-ink/20 bg-destructive-ink/10 px-4 py-2.5 text-sm md:px-6"
    >
        <TriangleAlert
            class="size-4.5 shrink-0 text-destructive-ink"
            aria-hidden="true"
        />
        <span class="min-w-0 flex-1">
            <b class="font-semibold"
                >The payment for {{ failed.plan }} did not go through.</b
            >
            {{ next }}
        </span>
        <XButton as-child size="sm" severity="danger">
            <XLink :href="settingsPage({ section: 'billing' }).url"
                >Update card</XLink
            >
        </XButton>
    </div>
</template>
