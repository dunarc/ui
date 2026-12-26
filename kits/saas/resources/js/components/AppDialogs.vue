<script setup lang="ts">
import { router, usePage } from '@inertiajs/vue3';
import { defineAsyncComponent, watch } from 'vue';
// @kit billing
// @kit !billing:stripe
import PaymentOverlay from '@/components/billing/PaymentOverlay.vue';
// @end
// @end
import NewProjectDialog from '@/components/projects/NewProjectDialog.vue';
// @kit teams
import CreateTeamDialog from '@/components/teams/CreateTeamDialog.vue';
// @end
import { XCommandPalette } from '@/components/x/command';
import { XConfirmPopupHost } from '@/components/x/confirm-popup';
import { XNotificationAlerts } from '@/components/x/notifications';
import { useXToast, XToaster } from '@/components/x/toast';
import { useAppCommands } from '@/composables/useAppCommands';
import { useAppShortcuts } from '@/composables/useAppShortcuts';
import type { Flash } from '@/types';

/* What opens over any page: ⌘K, settings, New project and messages. The layout shows it once. */
const searching = defineModel<boolean>('searching', { required: true });

const page = usePage();
const toast = useXToast();
const { commands, run } = useAppCommands();

useAppShortcuts();

// Fetched the first time settings open, so other pages load without it.
const SettingsDialog = defineAsyncComponent(
    () => import('@/components/settings/SettingsDialog.vue'),
);

/** "Brand refresh was deleted", with Undo for a few seconds. */
function undoToast(undo: NonNullable<Flash['undo']>): void {
    toast.success(undo.message, {
        countdown: true,
        action: {
            label: 'Undo',
            onClick: () =>
                router.visit(undo.url, {
                    method: undo.method,
                    data: undo.data ?? {},
                    preserveScroll: true,
                }),
        },
    });
}

// A message sent with a redirect shows once, as a toast.
watch(
    () => page.props.flash,
    (flash) => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);
        if (flash.warning) toast.warning(flash.warning);
        if (flash.info) toast.info(flash.info);
        if (flash.undo) undoToast(flash.undo);
    },
    { immediate: true },
);
</script>

<template>
    <XCommandPalette
        v-model:open="searching"
        :items="commands"
        placeholder="Search or jump to…"
        @select="run"
    />
    <SettingsDialog
        v-if="page.props.settings"
        :settings="page.props.settings"
    />
    <NewProjectDialog />
    <!-- @kit teams -->
    <CreateTeamDialog />
    <!-- @end -->
    <!-- @kit billing -->
    <!-- @kit !billing:stripe -->
    <PaymentOverlay />
    <!-- @end -->
    <!-- @end -->
    <XConfirmPopupHost />
    <XNotificationAlerts />
    <XToaster />
</template>
