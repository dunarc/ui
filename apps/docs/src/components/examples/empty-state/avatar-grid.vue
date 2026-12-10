<script setup lang="ts">
import { Plus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XEmptyState } from '@/components/x/empty-state';

const apps = ['Mail', 'Calendar', 'Ledger', 'Payroll', 'Chat', 'Forms', 'Drive', 'Maps', 'Tasks', 'Stock', 'Bank', 'Shop'].map((name) => ({ name }));
</script>

<template>
    <XEmptyState
        :avatars="apps"
        avatar-layout="grid"
        title="No apps connected"
        description="Connect the tools you already use."
    >
        <template #action>
            <XButton><Plus class="size-4" :stroke-width="1.5" />Connect an app</XButton>
        </template>
    </XEmptyState>
</template>
