<script setup lang="ts">
import { XCode, XInlineCode } from '@/components/x/code-block';

const files = [
    {
        filename: 'total.ts',
        highlight: '2',
        code: `export const total = (items: Item[]) =>
    items.reduce((sum, item) => sum + item.price, 0);`,
    },
    { filename: 'Total.vue', code: '<XMoney :value="total(items)" />' },
];

const change = `  radius: 8,
- brand: '#000000',
+ brand: '#e5322d',`;
</script>

<template>
    <div class="flex w-full flex-col gap-5">
        <XCode :files="files" />
        <XCode terminal code="npx dunarc add drawer" />
        <XCode diff filename="theme.ts" :code="change" />
        <p class="text-sm">Run <XInlineCode>npx dunarc init</XInlineCode> once.</p>
    </div>
</template>
