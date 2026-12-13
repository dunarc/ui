<script setup lang="ts">
import { Plus } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XNavMenu } from '@/components/x/nav-menu';
import { inbox } from './menus';
</script>

<template>
    <XNavMenu :items="inbox" current="/mail/inbox" label="Mail" class="w-64">
        <template #action="{ item }">
            <XButton v-if="item.label === 'Drafts'" severity="neutral" scheme="ghost" size="sm" icon aria-label="New draft">
                <Plus class="size-4" :stroke-width="1.5" />
            </XButton>
        </template>
    </XNavMenu>
</template>
