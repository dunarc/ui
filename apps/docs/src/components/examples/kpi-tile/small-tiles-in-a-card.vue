<script setup lang="ts">
import { XKpiTile } from '@/components/x/kpi-tile';
</script>

<template>
    <section class="flex w-full max-w-xs flex-col gap-3 rounded-card border border-card-border bg-card p-4">
        <h2 class="text-[0.8125rem] font-medium text-muted-foreground">This week</h2>
        <div class="grid grid-cols-2 gap-2.5">
            <XKpiTile variant="inset" value-first label="Comments" :value="14" />
            <XKpiTile variant="inset" value-first label="Changes" :value="23" />
            <XKpiTile variant="inset" value-first label="Files added" :value="9" />
            <XKpiTile variant="inset" value-first label="Projects done" :value="2" tone="success" />
        </div>
    </section>
</template>
