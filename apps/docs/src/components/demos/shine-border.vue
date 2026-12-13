<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XShineBorder } from '@/components/x/shine-border';
</script>

<template>
    <XShineBorder class="flex w-72 flex-col gap-5 bg-card p-6">
        <div>
            <p class="text-sm font-medium text-primary-ink">Recommended</p>
            <p class="mt-1 text-xl font-semibold">Pro</p>
            <p class="text-sm text-muted-foreground">For growing teams</p>
        </div>
        <ul class="flex flex-col gap-2 text-sm">
            <li v-for="feature in ['Unlimited invoices', 'Five team members', 'Bank sync']" :key="feature" class="flex items-center gap-2"><Check class="size-4 text-success-ink" />{{ feature }}</li>
        </ul>
        <XButton block>Choose Pro</XButton>
    </XShineBorder>
</template>
