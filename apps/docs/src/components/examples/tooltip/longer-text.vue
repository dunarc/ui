<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { vTooltip } from '@/components/x/tooltip';
</script>

<template>
    <XButton
        v-tooltip="{
            text: 'Emails every customer with an invoice more than 30 days late.',
            class: 'max-w-52',
        }"
        severity="secondary"
    >
        Send reminders
    </XButton>
</template>
