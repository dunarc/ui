<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XDatePicker } from '@/components/x/date-picker';
</script>

<!-- The demo stops the submit, so the page stays put. -->
<template>
    <div class="w-full max-w-xs" @submit.prevent>
        <form method="post" action="/reports" class="flex flex-col gap-4">
            <XDatePicker name="period" mode="range" label="Period" />
            <XButton type="submit">Run report</XButton>
        </form>
    </div>
</template>
