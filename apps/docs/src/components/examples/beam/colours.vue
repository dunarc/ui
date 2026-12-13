<script setup lang="ts">
import { CreditCard, Wallet } from '@dunarc/icons';
import { ref } from 'vue';
import { XBeam } from '@/components/x/beam';

const box = ref<HTMLElement>();
const card = ref<HTMLElement>();
const wallet = ref<HTMLElement>();

const node = 'z-1 flex size-12 items-center justify-center rounded-full border-2 border-border bg-card p-3';
</script>

<template>
    <div ref="box" class="relative flex w-full max-w-lg items-center justify-between overflow-hidden p-10">
        <span ref="card" :class="node"><CreditCard class="size-5" /></span>
        <span ref="wallet" :class="node"><Wallet class="size-5" /></span>
        <XBeam :container="box" :from="card" :to="wallet" color-from="var(--success-ink)" color-to="var(--chart-1)" path-color="var(--success-ink)" :path-opacity="0.15" :path-width="3" :duration="2.5" />
    </div>
</template>
