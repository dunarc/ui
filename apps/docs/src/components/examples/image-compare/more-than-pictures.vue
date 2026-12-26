<script setup lang="ts">
import { XImageCompare } from '@/components/x/image-compare';
</script>

<template>
    <div class="w-full max-w-lg">
        <XImageCompare :ratio="1.6" :labels="{ before: 'Light', after: 'Dark' }">
            <template #before>
                <div class="flex size-full flex-col items-center justify-end bg-neutral-100 pb-6 text-black">
                    <p class="text-lg font-semibold sm:text-2xl">Your shop, day and night</p>
                </div>
            </template>
            <template #after>
                <div class="flex size-full flex-col items-center justify-end bg-neutral-900 pb-6 text-white">
                    <p class="text-lg font-semibold sm:text-2xl">Your shop, day and night</p>
                </div>
            </template>
        </XImageCompare>
    </div>
</template>
