<script setup lang="ts">
import { ChartBar, Users, Wallet } from '@dunarc/icons';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XReveal } from '@/components/x/reveal';

const features = [
    { title: 'Invoices', text: 'Send, track and get paid.', icon: Wallet },
    { title: 'Customers', text: 'Everyone you sell to.', icon: Users },
    { title: 'Reports', text: 'See how the month went.', icon: ChartBar },
];
const round = ref(0);
</script>

<template>
    <div class="flex w-full max-w-2xl flex-col items-center gap-6">
        <div :key="round" class="grid w-full gap-4 sm:grid-cols-3">
            <XReveal v-for="(feature, index) in features" :key="feature.title" :delay="index * 0.12" class="rounded-card border border-border bg-card p-5">
                <component :is="feature.icon" class="mb-3 size-5 text-muted-foreground" />
                <p class="font-medium">{{ feature.title }}</p>
                <p class="text-sm text-muted-foreground">{{ feature.text }}</p>
            </XReveal>
        </div>
        <XButton severity="secondary" @click="round++">Play again</XButton>
    </div>
</template>
