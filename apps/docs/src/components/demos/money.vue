<script setup lang="ts">
import { XMoney } from '@/components/x/money';
</script>

<template>
    <dl class="grid grid-cols-[auto_auto] gap-x-10 gap-y-4 text-sm">
        <dt class="text-muted-foreground">Dollars</dt>
        <dd><XMoney :value="125000" /></dd>
        <dt class="text-muted-foreground">Naira</dt>
        <dd><XMoney :value="125000000" currency="NGN" /></dd>
        <dt class="text-muted-foreground">Compact</dt>
        <dd><XMoney compact :value="125000000" /></dd>
        <dt class="text-muted-foreground">No amount</dt>
        <dd><XMoney :value="null" /></dd>
    </dl>
</template>
