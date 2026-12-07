<script setup lang="ts">
import { XGauge } from '@/components/x/gauge';

const bands = [
    { until: 70, tone: 'success' as const },
    { until: 90, tone: 'warning' as const },
    { until: 100, tone: 'danger' as const },
];
</script>

<template>
    <div class="grid w-full max-w-lg justify-items-center gap-8 sm:grid-cols-2">
        <XGauge :value="72" label="Storage used" :bands="bands" />
        <XGauge :value="640" :min="300" :max="850" label="Credit score" value-text="640, fair">
            <span class="text-3xl font-semibold">640</span>
        </XGauge>
    </div>
</template>
