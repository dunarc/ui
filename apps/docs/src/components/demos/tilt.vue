<script setup lang="ts">
import { Wallet } from '@dunarc/icons';
import { XTilt } from '@/components/x/tilt';
</script>

<template>
    <XTilt class="flex aspect-[1.6] w-80 flex-col justify-between rounded-card bg-primary p-6 text-primary-foreground">
        <div class="flex items-center justify-between">
            <p class="font-semibold">Gift card</p>
            <Wallet class="size-6" />
        </div>
        <div>
            <p class="text-sm opacity-80">Balance</p>
            <p class="text-2xl font-semibold">₦50,000.00</p>
        </div>
    </XTilt>
</template>
