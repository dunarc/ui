<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XNumberTicker } from '@/components/x/number-ticker';

const sales = ref(1284);
const rate = ref(0.734);

function addSales(): void {
    sales.value += Math.round(20 + Math.random() * 180);
    rate.value = Math.min(1, Math.max(0, rate.value + (Math.random() - 0.4) * 0.1));
}
</script>

<template>
    <div class="flex flex-col items-center gap-8">
        <dl class="grid grid-cols-2 gap-x-12 gap-y-2 text-center">
            <dt class="text-sm text-muted-foreground">Sales</dt>
            <dt class="text-sm text-muted-foreground">Paid on time</dt>
            <dd class="text-4xl font-semibold"><XNumberTicker :value="sales" /></dd>
            <dd class="text-4xl font-semibold"><XNumberTicker :value="rate" :format="{ style: 'percent', maximumFractionDigits: 1 }" /></dd>
        </dl>
        <XButton severity="secondary" @click="addSales">New day</XButton>
    </div>
</template>
