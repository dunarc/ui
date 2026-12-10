<script setup lang="ts">
import { Users, Wallet } from '@dunarc/icons';
import { XKpiTile } from '@/components/x/kpi-tile';
</script>

<template>
    <div class="grid w-full max-w-xl gap-4 sm:grid-cols-2">
        <XKpiTile variant="hero" label="Revenue" value="$12,480" :icon="Wallet" :trend="{ direction: 'up', label: '12% from last month' }" />
        <XKpiTile label="Customers" :value="128" :icon="Users" :trend="{ direction: 'up', label: '9 more' }" />
        <XKpiTile label="Refunds" :value="3" :trend="{ direction: 'up', label: '2 more', good: false }" hint="this week" />
        <XKpiTile label="Average payment time" value="9 days" :trend="{ direction: 'flat', label: 'No change' }" />
    </div>
</template>
