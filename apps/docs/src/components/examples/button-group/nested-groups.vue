<script setup lang="ts">
import { ArrowLeft, MoreHorizontal } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XButtonGroup } from '@/components/x/button-group';
</script>

<template>
    <XButtonGroup aria-label="Message">
        <XButtonGroup>
            <XButton icon severity="secondary" aria-label="Back">
                <ArrowLeft class="size-4" :stroke-width="1.5" />
            </XButton>
        </XButtonGroup>
        <XButtonGroup>
            <XButton severity="secondary">Archive</XButton>
            <XButton severity="secondary">Report</XButton>
        </XButtonGroup>
        <XButtonGroup>
            <XButton severity="secondary">Snooze</XButton>
            <XButton icon severity="secondary" aria-label="More">
                <MoreHorizontal class="size-4" :stroke-width="1.5" />
            </XButton>
        </XButtonGroup>
    </XButtonGroup>
</template>
