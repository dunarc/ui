<script setup lang="ts">
import { Laptop, Trash } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { useXConfirmPopup } from '@/components/x/confirm-popup';
import { destroy } from '@/routes/demo';

/* Stays at the top of the overview while demo data is in, so it is never forgotten before the app goes live. */
const props = defineProps<{ count: number }>();

const popup = useXConfirmPopup();

async function remove(event: MouseEvent): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: 'Remove demo data?',
        description: `The ${props.count} sample projects and everything on them go. Projects you made yourself stay.`,
        confirmLabel: 'Remove demo data',
        severity: 'danger',
        align: 'end',
    });

    if (confirmed) {
        router.delete(destroy().url, { preserveScroll: true });
    }
}
</script>

<template>
    <div
        class="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-lg border border-card-border bg-card py-3 pr-3 pl-4"
    >
        <XBadge tone="info">
            <Laptop class="size-3.5" />
            Demo data
        </XBadge>
        <p class="min-w-60 flex-1 text-sm text-muted-foreground">
            {{ count }} sample projects are in your account. Remove them before
            you start using it for real.
        </p>
        <XButton severity="danger" scheme="outline" size="sm" @click="remove">
            <Trash class="size-4" />
            Remove demo data
        </XButton>
    </div>
</template>
