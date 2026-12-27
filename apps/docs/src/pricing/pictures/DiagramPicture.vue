<script setup lang="ts">
import { Clock, CreditCard, Mail, Maximize, Minus, Plus, ShoppingBag } from '@dunarc/icons';

/** Places are in pixels on a scene of 676 by 252. */
const nodes = [
    { name: 'New order', text: 'From the shop', icon: ShoppingBag, tone: 'bg-info-ink/15 text-info-ink', left: 0, top: 98, width: 160, start: true },
    { name: 'Is it paid?', text: 'Check payment', icon: CreditCard, tone: 'bg-(--glow)/15 text-destructive-ink', left: 232, top: 98, width: 160, chosen: true },
    { name: 'Send receipt', text: 'By email', icon: Mail, tone: 'bg-success-ink/15 text-success-ink', left: 506, top: 20, width: 170, end: true },
    { name: 'Send reminder', text: 'After 2 days', icon: Clock, tone: 'bg-warning-ink/15 text-warning-ink', left: 506, top: 176, width: 170, end: true },
];
const wires = ['M160 126H232', 'M392 126C449 126 449 48 506 48', 'M392 126C449 126 449 204 506 204'];
const answers = [
    { name: 'Yes', top: 74 },
    { name: 'No', top: 156 },
];
</script>

<template>
    <div class="absolute inset-0 -z-10 bg-[radial-gradient(var(--border-strong)_1px,transparent_1px)] bg-size-[22px_22px] opacity-50" />
    <!-- Wider than a phone, so it runs off the edge there, as a canvas does. -->
    <div class="absolute top-6 left-1/2 h-63 w-169 -translate-x-1/2 @max-2xl:left-4 @max-2xl:translate-x-0 @max-2xl:origin-left @max-2xl:scale-80">
        <svg class="absolute inset-0 size-full" viewBox="0 0 676 252" fill="none">
            <template v-for="wire in wires" :key="wire">
                <path :d="wire" class="stroke-border-strong" stroke-width="2" />
                <path :d="wire" class="pulse stroke-(--glow)" stroke-width="2" stroke-linecap="round" pathLength="100" />
            </template>
        </svg>
        <span v-for="answer in answers" :key="answer.name" class="absolute left-112.25 -translate-1/2 rounded-full border border-border bg-card px-2 py-px text-[0.6875rem] font-medium" :style="{ top: `${answer.top + 12}px` }">{{ answer.name }}</span>
        <div v-for="node in nodes" :key="node.name" :class="['absolute flex h-14 items-center gap-2.5 rounded-lg border bg-card px-2.5', node.chosen ? 'border-(--glow)' : 'border-border-strong']" :style="{ left: `${node.left}px`, top: `${node.top}px`, width: `${node.width}px` }">
            <span :class="['grid size-9 shrink-0 place-items-center rounded-md', node.tone]"><component :is="node.icon" class="size-4.5" /></span>
            <span class="whitespace-nowrap"><span class="block font-semibold">{{ node.name }}</span><span class="block text-[0.6875rem] text-muted-foreground">{{ node.text }}</span></span>
            <!-- The points a wire goes in and out of. -->
            <span v-if="!node.start" class="absolute top-1/2 -left-1.25 size-2.5 -translate-y-1/2 rounded-full border-2 border-border-strong bg-card" />
            <span v-if="!node.end" class="absolute top-1/2 -right-1.25 size-2.5 -translate-y-1/2 rounded-full border-2 border-border-strong bg-card" />
        </div>
    </div>
    <div class="absolute bottom-4 left-4 flex rounded-md border border-border bg-card p-1 text-muted-foreground"><span v-for="(icon, index) in [Minus, Plus, Maximize]" :key="index" class="grid size-6.5 place-items-center"><component :is="icon" class="size-3.5" /></span></div>
</template>

<style scoped>
.pulse {
    stroke-dasharray: 14 86;
    animation: pulse 2.6s linear infinite;
}

@keyframes pulse {
    from {
        stroke-dashoffset: 100;
    }
}

@media (prefers-reduced-motion: reduce) {
    .pulse {
        display: none;
    }
}
</style>
