<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { XButton } from '@/components/x/button';
import { XGlare } from '@/components/x/glare';
</script>

<template>
    <XGlare :duration="600" class="flex w-72 flex-col gap-5 border border-border bg-card p-6">
        <div>
            <p class="text-sm font-medium text-muted-foreground">Pro</p>
            <p class="mt-1 text-3xl font-semibold">$49<span class="text-base font-normal text-muted-foreground">/month</span></p>
        </div>
        <ul class="flex flex-col gap-2 text-sm">
            <li v-for="feature in ['Unlimited projects', 'Priority support', 'Team roles']" :key="feature" class="flex items-center gap-2">
                <Check class="size-4 text-primary-ink" />
                {{ feature }}
            </li>
        </ul>
        <XButton block>Get started</XButton>
    </XGlare>
</template>
